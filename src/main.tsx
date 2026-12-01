import './index.css'
import { initializeAppErrors, reportAppError, recoverModuleError } from './lib/appErrorTelemetry';

initializeAppErrors();

const showBootError = (error: unknown) => {
  console.error("[Boot] Application failed before React mounted:", error);
  reportAppError(error, 'boot');
  if (recoverModuleError(error)) return;
  const root = document.getElementById("root");
  if (!root) return;
  root.innerHTML = "";

  const main = document.createElement("main");
  main.className = "min-h-screen bg-background text-foreground flex items-center justify-center p-6";

  const section = document.createElement("section");
  section.className = "w-full max-w-xl border border-border bg-card p-6 shadow-lg";

  const title = document.createElement("h1");
  title.className = "text-2xl font-bold";
  title.textContent = "Echat";

  const copy = document.createElement("p");
  copy.className = "mt-3 text-sm text-muted-foreground";
  copy.textContent = navigator.onLine ? "We couldn’t open Echat. Please try again." : "You’re offline. Check your connection and try again.";

  const button = document.createElement("button");
  button.type = "button";
  button.className = "mt-4 inline-flex h-10 items-center justify-center bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  button.textContent = "Try again";
  button.addEventListener("click", () => window.location.reload());

  section.append(title, copy, button);
  main.append(section);
  root.append(main);
};

window.addEventListener("error", (event) => {
  if (!(event instanceof ErrorEvent)) return;
  const message = String(event?.message || "");
  console.error("[WindowError]", event.error ?? message);
  reportAppError(event.error ?? message, 'runtime');
  if (recoverModuleError(event.error ?? message)) return;
  const root = document.getElementById("root");
  if (root && root.innerHTML.trim().length === 0) showBootError(event.error ?? message);
});

window.addEventListener("unhandledrejection", (event) => {
  console.error("[UnhandledRejection]", event.reason);
  reportAppError(event.reason, 'promise');
  if (recoverModuleError(event.reason)) return;
  const root = document.getElementById("root");
  if (root && root.innerHTML.trim().length === 0) showBootError(event.reason);
});

window.addEventListener('error', (event) => {
  if (!(event.target instanceof HTMLScriptElement || event.target instanceof HTMLLinkElement)) return;
  reportAppError('Resource failed to load', 'resource');
}, true);

const unregisterAppServiceWorkers = async () => {
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.filter((r) => r.active?.scriptURL.endsWith('/sw.js') || r.installing?.scriptURL.endsWith('/sw.js') || r.waiting?.scriptURL.endsWith('/sw.js')).map((r) => r.unregister().catch(() => {})));
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith('echat-')).map((k) => caches.delete(k).catch(() => {})));
    }
  } catch { /* noop */ }
};

// Service worker: remove the old app-shell worker everywhere. It previously
// cached stale builds and could show a black screen before React even started.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      await unregisterAppServiceWorkers();
    } catch { /* noop */ }
  });
}

import('./bootstrap').catch(showBootError);
