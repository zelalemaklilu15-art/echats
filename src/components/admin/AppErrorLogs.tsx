import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, RefreshCw, Loader2 } from 'lucide-react';

type Log = { id: string; stage: string; code: string; page: string; browser: string; platform: string; asset: string; release: string; source: string; online: boolean; occurrences: number; first_seen: string; last_seen: string };
type Result = { items: Log[]; total: number; events_24h: number };
export default function AppErrorLogs() {
  const [data, setData] = useState<Result | null>(null);
  const [filter, setFilter] = useState('all');
  const [offset, setOffset] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const generation = useRef(0);
  useEffect(() => {
    const current = ++generation.current;
    setLoading(true); setError(false); setData(null);
    void Promise.resolve(supabase.rpc('admin_list_app_errors', { p_offset: offset, p_code: filter === 'all' ? undefined : filter })).then(({ data: result, error: failure }) => {
      if (generation.current !== current) return;
      setLoading(false);
      if (failure) { setError(true); return; }
      setData(result as unknown as Result);
    }).catch(() => {
      if (generation.current !== current) return;
      setLoading(false); setError(true);
    });
    return () => { generation.current++; };
  }, [offset, filter, refresh]);
  return <section className="mt-4 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-lg font-semibold">App Logs</h2><p className="text-sm text-muted-foreground">{data ? `${data.events_24h.toLocaleString()} reports in 24 hours` : 'Last 30 days'}</p></div>
      <div className="flex items-center gap-2">
        <Select value={filter} onValueChange={(value) => { setFilter(value); setOffset(0); }}><SelectTrigger className="w-44" aria-label="Error type"><SelectValue /></SelectTrigger><SelectContent>
          <SelectItem value="all">All errors</SelectItem><SelectItem value="module_load_failed">Module loading</SelectItem><SelectItem value="network_failed">Network</SelectItem><SelectItem value="TypeError">Type errors</SelectItem><SelectItem value="resource_failed">Resources</SelectItem>
        </SelectContent></Select>
        <Button variant="outline" size="icon" aria-label="Refresh app logs" disabled={loading} onClick={() => setRefresh((n) => n + 1)}><RefreshCw className="h-4 w-4" /></Button>
      </div>
    </div>
    {loading && <div className="flex justify-center py-12" role="status" aria-label="Loading app logs"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>}
    {error && <p className="py-8 text-sm text-destructive" role="alert">Could not load app logs. Try again.</p>}
    {data?.items.length === 0 && <p className="py-12 text-center text-muted-foreground">No errors reported</p>}
    <div className="divide-y divide-border">
      {data?.items.map((log) => <article key={log.id} className="py-4 space-y-2 min-w-0">
        <div className="flex flex-wrap items-center gap-2"><h3 className="font-medium break-all">{log.code}</h3><Badge variant="secondary">{log.stage}</Badge><span className="ml-auto text-sm tabular-nums">×{log.occurrences}</span></div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground"><span>{log.page}</span><span>{log.browser} · {log.platform}</span><span>{log.online ? 'Online' : 'Offline'}</span></div>
        <p className="text-xs text-muted-foreground">{new Date(log.first_seen).toLocaleString()} — {new Date(log.last_seen).toLocaleString()}</p>
        {(log.asset || log.release || log.source) && <details className="text-xs"><summary className="cursor-pointer text-primary">Technical details</summary><dl className="mt-2 space-y-1 text-muted-foreground break-all"><div><dt className="inline font-medium">Asset: </dt><dd className="inline">{log.asset || '—'}</dd></div><div><dt className="inline font-medium">Source: </dt><dd className="inline">{log.source || '—'}</dd></div><div><dt className="inline font-medium">Release: </dt><dd className="inline">{log.release || '—'}</dd></div></dl></details>}
      </article>)}
    </div>
    {data && data.total > 0 && <div className="flex items-center justify-end gap-3"><span className="text-sm text-muted-foreground">{offset + 1}–{Math.min(offset + 50, data.total)} / {data.total}</span><Button variant="outline" size="icon" aria-label="Previous logs" disabled={offset === 0 || loading} onClick={() => setOffset((n) => Math.max(0, n - 50))}><ChevronLeft className="h-4 w-4" /></Button><Button variant="outline" size="icon" aria-label="Next logs" disabled={offset + 50 >= data.total || loading} onClick={() => setOffset((n) => n + 50)}><ChevronRight className="h-4 w-4" /></Button></div>}
  </section>;
}