import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle2, Loader2, RefreshCw } from "lucide-react";

type Alert = { code: string; severity: string; user_id: string | null; who: string; detail: string; amount: number; count: number; at: string };
type Treasury = {
  generated_at: string;
  summary: { deposits_24h: number; deposits_7d: number; withdrawals_24h: number; withdrawals_7d: number; fees_24h: number; fees_7d: number; transfer_volume_24h: number; transfer_count_24h: number; pending_tx: number };
  wallets: { total: number; count: number };
  stars: { revenue_24h: number; revenue_7d: number };
  queue: { deposits_pending: number; deposits_pending_amount: number; withdrawals_pending: number; withdrawals_pending_amount: number; withdrawals_over_24h: number; deposits_over_24h: number };
  ledger: { drift_wallets: number; drift_total: number };
  alerts: Alert[];
};

const money = (n?: number | null) => (n == null ? "—" : `${Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 })} ETB`);
const fmt = (d?: string) => (d ? new Date(d).toLocaleString() : "—");
const label = (c: string) => c.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());

export default function TreasuryAdmin() {
  const [data, setData] = useState<Treasury | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const generation = useRef(0);

  const load = useCallback(async () => {
    const current = ++generation.current;
    setLoading(true); setFailed(false);
    const { data: rows, error } = await (supabase.rpc as any).call(supabase, "admin_treasury_summary");
    if (generation.current !== current) return;
    setLoading(false);
    if (error) { setFailed(true); return; }
    setData(rows as unknown as Treasury);
  }, []);

  useEffect(() => {
    void load();
    return () => { generation.current++; };
  }, [load]);

  const stats: { title: string; main: string; sub: string }[] = data ? [
    { title: "Money in (24h)", main: money(data.summary.deposits_24h), sub: `${money(data.summary.deposits_7d)} in 7 days` },
    { title: "Money out (24h)", main: money(data.summary.withdrawals_24h), sub: `${money(data.summary.withdrawals_7d)} in 7 days` },
    { title: "Fees earned (24h)", main: money(data.summary.fees_24h), sub: `${money(data.summary.fees_7d)} in 7 days` },
    { title: "Stars revenue (24h)", main: money(data.stars.revenue_24h), sub: `${money(data.stars.revenue_7d)} in 7 days` },
    { title: "Transfers (24h)", main: money(data.summary.transfer_volume_24h), sub: `${data.summary.transfer_count_24h} transfers` },
    { title: "Held for users", main: money(data.wallets.total), sub: `${data.wallets.count} wallets` },
  ] : [];

  return (
    <section className="mt-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Treasury</h2>
          <p className="text-sm text-muted-foreground">{data ? `Updated ${fmt(data.generated_at)}` : "Money in, money out and fraud warnings"}</p>
        </div>
        <Button variant="outline" size="icon" aria-label="Refresh treasury" disabled={loading} onClick={() => void load()}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        </Button>
      </div>

      {failed && <Card className="p-3 text-sm text-muted-foreground">Could not load the treasury. Tap refresh to try again.</Card>}

      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {stats.map((s) => (
              <Card key={s.title} className="p-3">
                <p className="text-xs text-muted-foreground">{s.title}</p>
                <p className="text-lg font-semibold">{s.main}</p>
                <p className="text-xs text-muted-foreground">{s.sub}</p>
              </Card>
            ))}
          </div>

          <Card className="p-3 space-y-2">
            <p className="text-sm font-medium">Waiting for you</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div><p className="text-xs text-muted-foreground">Deposits</p><p className="font-semibold">{data.queue.deposits_pending} · {money(data.queue.deposits_pending_amount)}</p></div>
              <div><p className="text-xs text-muted-foreground">Withdrawals</p><p className="font-semibold">{data.queue.withdrawals_pending} · {money(data.queue.withdrawals_pending_amount)}</p></div>
              <div><p className="text-xs text-muted-foreground">Withdrawals over 24h</p><p className="font-semibold">{data.queue.withdrawals_over_24h}</p></div>
              <div><p className="text-xs text-muted-foreground">Deposits over 24h</p><p className="font-semibold">{data.queue.deposits_over_24h}</p></div>
            </div>
            <p className="text-xs text-muted-foreground">Approve or reject these in the Mobile Money tab.</p>
          </Card>

          <Card className="p-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Ledger check</p>
              <p className="text-xs text-muted-foreground">
                {data.ledger.drift_wallets === 0
                  ? "Every balance matches its transaction history."
                  : `${data.ledger.drift_wallets} wallets do not match their history · ${money(data.ledger.drift_total)}`}
              </p>
            </div>
            {data.ledger.drift_wallets === 0
              ? <CheckCircle2 className="h-5 w-5 text-primary shrink-0" aria-hidden />
              : <AlertTriangle className="h-5 w-5 text-primary shrink-0" aria-hidden />}
          </Card>

          <Card className="p-3 space-y-2">
            <p className="text-sm font-medium">Fraud warnings ({data.alerts.length})</p>
            {!data.alerts.length && <p className="text-xs text-muted-foreground">Nothing unusual in the last day.</p>}
            {data.alerts.map((a, i) => (
              <div key={`${a.code}-${i}`} className="flex items-start justify-between gap-3 border-t border-border pt-2 first:border-0 first:pt-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{label(a.code)} · {a.who}</p>
                  <p className="text-xs text-muted-foreground">{a.detail}</p>
                  <p className="text-xs text-muted-foreground">{fmt(a.at)}{a.user_id ? ` · ${a.user_id}` : ""}</p>
                </div>
                <div className="text-right shrink-0">
                  <Badge variant={a.severity === "high" ? "destructive" : "secondary"}>{a.severity}</Badge>
                  <p className="text-xs font-semibold mt-1">{money(a.amount)}</p>
                </div>
              </div>
            ))}
          </Card>
        </>
      )}
    </section>
  );
}