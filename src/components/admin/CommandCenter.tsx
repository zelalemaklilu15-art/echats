import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";

const rpc = (fn: string, args?: object) => (supabase.rpc as any).call(supabase, fn, args) as Promise<{ data: any; error: any }>;
const FEATURES = [["etok_upload", "eTok uploads"], ["wallet_transfers", "Wallet transfers"], ["calls", "Voice & video calls"], ["ai_chat", "Echat AI"]] as const;

export default function CommandCenter() {
  const [maint, setMaint] = useState({ enabled: false, message: "" });
  const [features, setFeatures] = useState<Record<string, boolean>>({});
  const [audit, setAudit] = useState<any[]>([]);
  const [susp, setSusp] = useState<any[]>([]);
  const [form, setForm] = useState({ user: "", reason: "", hours: "" });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.from("app_settings").select("key,value");
    for (const r of data ?? []) {
      if (r.key === "maintenance") setMaint(r.value as any);
      if (r.key === "features") setFeatures(r.value as any);
    }
    setAudit((await rpc("admin_list_audit", { p_limit: 100 })).data ?? []);
    setSusp((await rpc("admin_list_suspensions")).data ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const save = async (key: string, value: object, label: string) => {
    setBusy(true);
    const { error } = await rpc("admin_set_setting", { p_key: key, p_value: value, p_reason: label });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Saved"); load();
  };
  const suspend = async () => {
    setBusy(true);
    const { error } = await rpc("admin_suspend_user", { p_user: form.user.trim(), p_reason: form.reason, p_hours: form.hours ? Number(form.hours) : null });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Account suspended"); setForm({ user: "", reason: "", hours: "" }); load();
  };
  const lift = async (id: string) => {
    const { error } = await rpc("admin_unsuspend_user", { p_user: id, p_reason: "Lifted by admin" });
    if (error) return toast.error(error.message);
    toast.success("Suspension lifted"); load();
  };

  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Maintenance mode</h3>
          <Switch aria-label="Maintenance mode" checked={maint.enabled} disabled={busy} onCheckedChange={(v) => save("maintenance", { ...maint, enabled: v }, v ? "Maintenance on" : "Maintenance off")} />
        </div>
        <Textarea value={maint.message} maxLength={300} onChange={(e) => setMaint({ ...maint, message: e.target.value })} placeholder="Message users will see" />
        <Button size="sm" disabled={busy} onClick={() => save("maintenance", maint, "Message updated")}>Save message</Button>
        <p className="text-xs text-muted-foreground">Super admins keep full access while maintenance is on.</p>
      </Card>
      <Card className="p-4 space-y-3">
        <h3 className="font-semibold">Feature switches</h3>
        {FEATURES.map(([k, label]) => (
          <div key={k} className="flex items-center justify-between">
            <span className="text-sm">{label}</span>
            <Switch aria-label={label} checked={features[k] !== false} disabled={busy} onCheckedChange={(v) => save("features", { ...features, [k]: v }, `${label} ${v ? "on" : "off"}`)} />
          </div>
        ))}
      </Card>
      <Card className="p-4 space-y-3">
        <h3 className="font-semibold">Suspend account</h3>
        <Input placeholder="User ID" value={form.user} onChange={(e) => setForm({ ...form, user: e.target.value })} />
        <Input placeholder="Reason (shown to the user)" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        <Input type="number" min={0} placeholder="Hours (empty = permanent)" value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} />
        <Button variant="destructive" size="sm" disabled={busy || !form.user || !form.reason} onClick={suspend}>Suspend</Button>
        <div className="space-y-2">
          {susp.map((s) => (
            <div key={s.user_id} className="flex items-center justify-between gap-2 text-xs border-t border-border pt-2">
              <div className="min-w-0"><p className="truncate font-mono">{s.user_id}</p><p className="text-muted-foreground">{s.reason} · {s.until ? new Date(s.until).toLocaleString() : "Permanent"}</p></div>
              <Button size="sm" variant="outline" onClick={() => lift(s.user_id)}>Lift</Button>
            </div>
          ))}
        </div>
      </Card>
      <Card className="p-4 space-y-2">
        <div className="flex items-center justify-between"><h3 className="font-semibold">Admin action log</h3><Button size="icon" variant="ghost" aria-label="Refresh log" onClick={load}><RefreshCw className="h-4 w-4" /></Button></div>
        <div className="max-h-96 overflow-y-auto space-y-2">
          {audit.length === 0 && <p className="text-sm text-muted-foreground">No actions yet.</p>}
          {audit.map((a) => (
            <div key={a.id} className="text-xs border-t border-border pt-2">
              <div className="flex items-center gap-2"><Badge variant="secondary">{a.action}</Badge><span className="text-muted-foreground">{new Date(a.created_at).toLocaleString()}</span></div>
              {a.details?.reason && <p className="mt-1">{a.details.reason}</p>}
              {a.target && <p className="truncate font-mono text-muted-foreground">{a.target}</p>}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
