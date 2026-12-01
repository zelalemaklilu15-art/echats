// Keep this module free of React/auth/client imports: it must work before bootstrap loads.
export type ErrorStage = 'boot' | 'runtime' | 'promise' | 'react' | 'resource';
export type SafeAppError = {
  stage: ErrorStage; code: string; page: string; browser: string; platform: string;
  asset: string; release: string; source: string; online: boolean;
};
const queueKey = '__echat_safe_errors_v1';
const assetPattern = /^[A-Za-z][A-Za-z0-9_-]{0,70}-[A-Za-z0-9_-]{8}\.js$/;
const sourcePattern = /^[A-Za-z][A-Za-z0-9_-]{0,70}-[A-Za-z0-9_-]{8}\.js:[0-9]{1,7}:[0-9]{1,7}$/;
const pages = new Set(['etok','chats','chat','group','channel','wallet','pay','stories','settings','profile','auth','login','register','index','discover','calls','more','join','u']);
export const safeErrorPage = (path: string) => {
  const segment = path.split(/[?#]/)[0].split('/')[1];
  return pages.has(segment) ? `/${segment}` : '/';
};
export const isModuleLoadError = (error: unknown) => /Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(error instanceof Error ? error.message : typeof error === 'string' ? error : '');
export function describeAppError(error: unknown, stage: ErrorStage, path: string, ua: string, release: string, online: boolean): SafeAppError {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  const code = isModuleLoadError(error) ? 'module_load_failed' : stage === 'resource' ? 'resource_failed' : /Failed to fetch|NetworkError|Load failed/i.test(message) ? 'network_failed' : error instanceof Error && ['TypeError','ReferenceError','SyntaxError','RangeError','Error'].includes(error.name) ? error.name : 'unknown_error';
  const asset = message.match(/\/assets\/([A-Za-z0-9_-]+\.js)(?:[?#\s]|$)/)?.[1] ?? '';
  const source = error instanceof Error ? error.stack?.match(/\/assets\/([A-Za-z0-9_-]+\.js:[0-9]{1,7}:[0-9]{1,7})(?:\s|\)|$)/)?.[1] ?? '' : '';
  return {
    stage, code, page: safeErrorPage(path),
    browser: /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Other',
    platform: /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Macintosh/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Other',
    asset: assetPattern.test(asset) ? asset : '',
    release: /^index-[A-Za-z0-9_-]{8}\.js$/.test(release) ? release : '', source: sourcePattern.test(source) ? source : '', online,
  };
}

const releaseName = () => {
  const src = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src ?? '';
  return src.split('/').pop() ?? '';
};
let queue: SafeAppError[] = [];
let sending = false;
let windowStart = 0;
let sentInWindow = 0;
const recent = new Map<string, number>();
const saveQueue = () => { try { sessionStorage.setItem(queueKey, JSON.stringify(queue.slice(-20))); } catch { /* storage unavailable */ } };

export async function flushAppErrors() {
  if (sending || !navigator.onLine || queue.length === 0) return;
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return;
  sending = true;
  try {
    while (queue.length > 0 && navigator.onLine) {
      const response = await fetch(`${url}/rest/v1/rpc/report_app_error`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: key },
        body: JSON.stringify({ p_event: queue[0] }), keepalive: true,
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) break;
      queue.shift(); saveQueue();
    }
  } catch { /* Never report telemetry failures through telemetry. Retry on next boot/online. */ }
  finally { sending = false; }
}

export function reportAppError(error: unknown, stage: ErrorStage) {
  const now = Date.now();
  if (now - windowStart >= 60000) { windowStart = now; sentInWindow = 0; recent.clear(); }
  if (sentInWindow >= 5) return;
  const event = describeAppError(error, stage, location.pathname, navigator.userAgent, releaseName(), navigator.onLine);
  const fingerprint = JSON.stringify({ ...event, stage: '' });
  if (now - (recent.get(fingerprint) ?? 0) < 1000) return;
  recent.set(fingerprint, now); sentInWindow++;
  queue.push(event); queue = queue.slice(-20); saveQueue();
  void flushAppErrors();
}

export function initializeAppErrors() {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(queueKey) ?? '[]');
    if (Array.isArray(stored)) {
      // Reconstruct only allowlisted fields; never forward arbitrary storage text.
      queue = stored.slice(-20).filter((e) => e && typeof e === 'object').map((e) => {
        const safe = describeAppError('', ['boot','runtime','promise','react','resource'].includes(e.stage) ? e.stage : 'runtime', String(e.page ?? '/'), '', String(e.release ?? ''), e.online !== false);
        safe.code = ['module_load_failed','network_failed','TypeError','ReferenceError','SyntaxError','RangeError','Error','resource_failed','unknown_error'].includes(e.code) ? e.code : 'unknown_error';
        safe.browser = ['Chrome','Safari','Firefox','Edge','Other'].includes(e.browser) ? e.browser : 'Other';
        safe.platform = ['Android','iOS','Windows','macOS','Linux','Other'].includes(e.platform) ? e.platform : 'Other';
        safe.asset = typeof e.asset === 'string' && assetPattern.test(e.asset) ? e.asset : '';
        safe.source = typeof e.source === 'string' && sourcePattern.test(e.source) ? e.source : '';
        return safe;
      });
    }
  } catch { queue = []; }
  window.addEventListener('online', () => void flushAppErrors());
  void flushAppErrors();
}

export function claimModuleRecovery(error: unknown, storage: Pick<Storage, 'getItem' | 'setItem'>, release: string, online: boolean) {
  if (!online || !isModuleLoadError(error)) return false;
  try {
    const key = `__echat_module_recovery:${release || 'app'}`;
    if (storage.getItem(key)) return false;
    storage.setItem(key, '1');
    return true;
  } catch { return false; }
}

export function recoverModuleError(error: unknown) {
  try {
    if (!claimModuleRecovery(error, sessionStorage, releaseName(), navigator.onLine)) return false;
  } catch { return false; }
  // Give the report a short head start, but never block recovery on network delivery.
  void Promise.race([flushAppErrors(), new Promise<void>((resolve) => setTimeout(resolve, 800))]).finally(() => location.reload());
  return true;
}