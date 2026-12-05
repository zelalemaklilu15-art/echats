import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import NotFound from "@/pages/NotFound";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, RefreshCw, Shield } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import MobileMoneyAdmin from "@/components/admin/MobileMoneyAdmin";
import AppErrorLogs from '@/components/admin/AppErrorLogs';
import CommandCenter from '@/components/admin/CommandCenter';
import TreasuryAdmin from '@/components/admin/TreasuryAdmin';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

const SENDERS = ["support", "info", "contact", "admin", "partnerships", "sales"] as const;

type Overview = Record<string, number>;
type Row = Record<string, any>;
const rpc = (fn: string, args?: object): Promise<{ data: any; error: any }> =>
  (supabase.rpc as any).call(supabase, fn, args) as Promise<{ data: any; error: any }>;

const fmt = (d?: string) => (d ? new Date(d).toLocaleString() : "—");
const money = (n?: number | null) => (n == null ? "—" : Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 }));

export default function SuperAdmin() {
  const { user } = useAuth();
  const [state, setState] = useState<"checking" | "denied" | "ok" | "login">("checking");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [users, setUsers] = useState<Row[]>([]);
  const [txs, setTxs] = useState<Row[]>([]);
  const [reports, setReports] = useState<Row[]>([]);
  const [search, setSearch] = useState("");
  const [tickets, setTickets] = useState<Row[]>([]);
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<Row | null>(null);
  const [adj, setAdj] = useState({ amount: "", reason: "", dir: "credit" as "credit" | "debit" });
  const [busy, setBusy] = useState(false);
  const [bc, setBc] = useState({ title: "", body: "" });
  const [broadcasts, setBroadcasts] = useState<Row[]>([]);
  const [thread, setThread] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Row[]>([]);
  const [videos, setVideos] = useState<Row[]>([]);
  const [comm, setComm] = useState<{ channels: Row[]; groups: Row[] }>({ channels: [], groups: [] });
  const removeItem = (kind: "video" | "channel" | "group", id: string, label: string) => {
    setAsk({ title: `Delete ${kind}`, text: `Permanently delete "${label || id}"? This cannot be undone.`, run: async () => {
      const fn = kind === "video" ? "admin_delete_etok_video" : kind === "channel" ? "admin_delete_channel" : "admin_delete_group";
      const { error } = await rpc(fn, { p_id: id });
      if (error) { toast.error(error.message); return; }
      toast.success(`${kind[0].toUpperCase() + kind.slice(1)} deleted`); load();
    } });
  };
  const [mail, setMail] = useState({ from: "support" as (typeof SENDERS)[number], to: "", subject: "", message: "" });

  const [polishing, setPolishing] = useState<string | null>(null);
  const [tones, setTones] = useState<Record<string, "friendly" | "firm">>({});
  const [undo, setUndo] = useState<Record<string, string>>({});
  const polish = async (t: Row, preset: "none" | "ban" | "receipt" | "resolved" | "info") => {
    const draft = (replies[t.id] ?? "").trim() || ({ ban: "Account suspended", receipt: "Please send receipt", info: "Please send more details", resolved: "Issue resolved" } as Record<string, string>)[preset];
    if (!draft) return;
    const history = [...(t.message ? [{ from: "customer", text: String(t.message) }] : []), ...msgs.filter((m) => m.ticket_id === t.id).map((m) => ({ from: m.sender_type === "user" ? "customer" : "team", text: String(m.body ?? "").slice(0, 4000) }))].slice(-20);
    setPolishing(t.id);
    const { data, error } = await supabase.functions.invoke("support-polish", { body: { draft, preset, tone: tones[t.id] ?? "friendly", history } });
    setPolishing(null);
    if (error || !data?.text) { toast.error("AI polish failed — your text is kept"); return; }
    setUndo((p) => ({ ...p, [t.id]: replies[t.id] ?? "" }));
    setReplies((p) => ({ ...p, [t.id]: data.text }));
    toast.success("Review the reply, edit if needed, then send");
  };
  const [sec, setSec] = useState<any>(null);
  const [uFilter, setUFilter] = useState<"all" | "online" | "banned" | "suspended">("all");
  const loadSec = async (id: string) => { const { data } = await rpc("admin_user_security", { p_user: id }); setSec(data ?? null); };
  const setBadge = async (badge: string) => {
    if (!detail) return;
    const { error } = await rpc("admin_set_verification", { p_user: detail.id, p_badge: badge || null });
    if (error) { toast.error("Could not update badge"); return; }
    toast.success(badge ? "Badge given" : "Badge removed"); loadSec(detail.id);
  };
  const doReset = async () => {
    if (!detail) return;
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("admin-user-action", { body: { action: "password_reset", user_id: detail.id } });
    setBusy(false);
    if (error || data?.error) { toast.error(data?.error || "Reset failed"); return; }
    toast.success("Password reset email sent");
  };
  const openUser = async (id: string) => {
    const { data, error } = await rpc("admin_user_detail", { p_user: id });
    if (error) { toast.error("Could not load user"); return; }
    setSec(null); loadSec(id);
    setDetail(data); setAdj({ amount: "", reason: "", dir: "credit" });
  };
  const [ask, setAsk] = useState<{ title: string; text: string; run: () => void } | null>(null);
  const userAction = (action: "ban" | "unban") => {
    if (!detail) return;
    setAsk({ title: action === "ban" ? "Ban user" : "Unban user", text: `${action === "ban" ? "Ban" : "Unban"} ${detail.email}?`, run: () => doUserAction(action) });
  };
  const doUserAction = async (action: "ban" | "unban") => {
    if (!detail) return;
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("admin-user-action", { body: { action, user_id: detail.id } });
    setBusy(false);
    if (error || data?.error) { toast.error(data?.error || "Action failed"); return; }
    toast.success(action === "ban" ? "User banned" : "User unbanned"); openUser(detail.id); load();
  };
  const walletStatus = async (st: "active" | "suspended") => {
    if (!detail) return;
    const { data, error } = await supabase.functions.invoke("admin-user-action", { body: { action: st === "active" ? "wallet_active" : "wallet_suspended", user_id: detail.id } });
    if (error || data?.error) { toast.error(data?.error || "Action failed"); return; }
    toast.success(`Wallet ${st}`); openUser(detail.id); load();
  };
  const adjust = async () => {
    if (!detail) return;
    const amount = Number(adj.amount);
    if (!(amount > 0) || adj.reason.trim().length < 3) { toast.error("Enter amount and reason"); return; }
    setAsk({ title: "Confirm wallet adjustment", text: `${adj.dir === "credit" ? "Add" : "Remove"} ${money(amount)} ${adj.dir === "credit" ? "to" : "from"} ${detail.email}?`, run: () => doAdjust(amount) });
  };
  const doAdjust = async (amount: number) => {
    if (!detail) return;
    setBusy(true);
    const { error } = await rpc("admin_wallet_adjust", { p_user: detail.id, p_amount: amount, p_direction: adj.dir, p_reason: adj.reason, p_key: crypto.randomUUID() });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Wallet updated"); openUser(detail.id); load();
  };
  const sendBroadcast = async () => {
    setBusy(true);
    const { error } = await rpc("admin_send_broadcast", { p_title: bc.title, p_body: bc.body });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Announcement sent"); setBc({ title: "", body: "" }); load();
  };
  const sendMail = async () => {
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("admin-send-email", { body: mail });
    setBusy(false);
    if (error || data?.error) { toast.error(typeof data?.error === "string" ? data.error : "Send failed"); return; }
    toast.success("Email sent"); setMail((m) => ({ ...m, to: "", subject: "", message: "" }));
  };

  useEffect(() => {
    let alive = true;
    setState("checking");
    if (!user) { setState("login"); return; }
    rpc("is_super_admin").then(({ data, error }) => {
      if (alive) setState(!error && data === true ? "ok" : "denied");
    });
    return () => { alive = false; };
  }, [user?.id]);

  useEffect(() => {
    const t = setInterval(async () => {
      const [m, s] = await Promise.all([rpc("admin_list_ticket_messages", { p_limit: 1000 }), rpc("admin_list_tickets", { p_limit: 200 })]);
      if (!m.error) setMsgs((m.data ?? []).slice().reverse());
      if (!s.error) setTickets(s.data ?? []);
    }, 15000);
    return () => clearInterval(t);
  }, []);
  const load = useCallback(async () => {
    setLoading(true);
    const [o, u, t, r, s, b] = await Promise.all([
      rpc("admin_overview"),
      rpc("admin_list_users", { p_search: search || null, p_limit: 100 }),
      rpc("admin_recent_transactions", { p_limit: 100 }),
      rpc("admin_list_reports", { p_limit: 100 }),
      rpc("admin_list_tickets", { p_limit: 200 }),
      rpc("admin_list_broadcasts", { p_limit: 50 }),
    ]);
    const [v, c] = await Promise.all([rpc("admin_list_etok_videos", { p_limit: 200 }), rpc("admin_list_communities")]);
    rpc("admin_list_ticket_messages", { p_limit: 1000 }).then((m) => setMsgs((m.data ?? []).slice().reverse()));
    setVideos(v.data ?? []); setComm({ channels: c.data?.channels ?? [], groups: c.data?.groups ?? [] });
    setBroadcasts(b.data ?? []);
    if (o.error) { setState("denied"); setLoading(false); return; }
    setOverview(o.data); setUsers(u.data ?? []); setTxs(t.data ?? []); setReports(r.data ?? []); setTickets(s.data ?? []);
    setLoading(false);
  }, [search]);

  useEffect(() => { if (state === "ok") load(); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  if (state === "checking") return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  if (state === "denied") return <NotFound />;
  if (state === "login") return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <form className="w-full max-w-sm space-y-3" onSubmit={async (e) => {
        e.preventDefault(); setErr("");
        const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
        if (error) setErr("Sign-in failed");
      }}>
        <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input type="password" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} required />
        {err && <p className="text-sm text-destructive">{err}</p>}
        <Button type="submit" className="w-full">Sign in</Button>
      </form>
    </div>
  );

  const stats: [string, string][] = overview ? [
    ["Total users", String(overview.users)], ["New (7 days)", String(overview.users_7d)], ["Online now", String(overview.online)],
    ["Wallets", String(overview.wallets)], ["Wallet balances", money(overview.wallet_total)], ["Transactions (24h)", String(overview.tx_24h)],
    ["Messages (24h)", String(overview.messages_24h)], ["Groups", String(overview.groups)], ["Channels", String(overview.channels)],
    ["eTok videos", String(overview.videos)], ["Reports", String(overview.reports)],
  ] : [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur px-4 py-3 flex items-center gap-2">
        <Shield className="h-5 w-5 text-primary" />
        <h1 className="font-semibold">Echat Super Admin</h1>
        <Button size="sm" variant="ghost" className="ml-auto" onClick={load} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </header>
      <main className="p-4 max-w-6xl mx-auto">
        <Tabs defaultValue="overview">
          <TabsList className="w-full overflow-x-auto justify-start">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="control">Control</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="wallet">Wallet</TabsTrigger>
            <TabsTrigger value="treasury">Treasury</TabsTrigger>
            <TabsTrigger value="mobilemoney">Mobile Money</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="app-logs">App Logs</TabsTrigger>
            <TabsTrigger value="etok">eTok</TabsTrigger>
            <TabsTrigger value="communities">Channels & Groups</TabsTrigger>
            <TabsTrigger value="compose">Compose</TabsTrigger>
            <TabsTrigger value="broadcast">Announce</TabsTrigger>
            <TabsTrigger value="support">Support{tickets.filter((x) => x.status === "open").length ? ` (${tickets.filter((x) => x.status === "open").length})` : ""}</TabsTrigger>
          </TabsList>

          <TabsContent value="control"><CommandCenter key={user?.id} /></TabsContent>
          <TabsContent value="app-logs"><AppErrorLogs key={user?.id} /></TabsContent>
          <TabsContent value="compose" className="mt-4">
            <Card className="p-4 space-y-3 max-w-2xl">
              <div className="flex flex-wrap gap-2">
                {SENDERS.map((f) => (
                  <Button key={f} size="sm" variant={mail.from === f ? "default" : "outline"} onClick={() => setMail((m) => ({ ...m, from: f }))}>{f}@echats.site</Button>
                ))}
              </div>
              <Input type="email" placeholder="To (email address)" value={mail.to} onChange={(e) => setMail((m) => ({ ...m, to: e.target.value }))} />
              <Input placeholder="Subject" value={mail.subject} onChange={(e) => setMail((m) => ({ ...m, subject: e.target.value }))} />
              <Textarea rows={10} placeholder="Message" value={mail.message} onChange={(e) => setMail((m) => ({ ...m, message: e.target.value }))} />
              <p className="text-xs text-muted-foreground">Replies go to {mail.from}@echats.site and arrive in your Gmail.</p>
              <Button disabled={busy || !mail.to.trim() || !mail.subject.trim() || !mail.message.trim()} onClick={sendMail}>
                {busy && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Send email
              </Button>
            </Card>
          </TabsContent>

          <TabsContent value="support" className="mt-4">
            {tickets.length === 0 && <p className="text-sm text-muted-foreground">No support requests.</p>}
            {(() => {
              const groups = new Map<string, Row[]>();
              tickets.forEach((t) => { const k = t.user_email || "unknown"; groups.set(k, [...(groups.get(k) ?? []), t]); });
              msgs.filter((m) => !m.ticket_id && m.sender_type === "user" && !groups.has(m.sender_email)).forEach((m) => groups.set(m.sender_email, [{ id: `email-${m.sender_email}`, user_email: m.sender_email, subject: m.subject || "Email", status: "email", category: m.mailbox, created_at: m.created_at, message: "", orphan: true }]));
              const list = [...groups.entries()];
              return (
                <div className="grid md:grid-cols-[280px_1fr] gap-3">
                  <div className={`space-y-2 ${thread ? "hidden md:block" : ""}`}>
                    {list.map(([em, ts]) => {
                      const open = ts.filter((x) => x.status === "open").length;
                      return (
                        <Card key={em} onClick={() => setThread(em)} className={`p-3 text-sm cursor-pointer transition-colors hover:border-primary/50 ${thread === em ? "border-primary" : ""}`}>
                          <div className="flex items-center gap-2">
                            <span className="font-medium truncate">{ts[0].user_name || em}</span>
                            {open > 0 && <Badge variant="destructive" className="ml-auto">{open}</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{em}</p>
                          <p className="text-xs text-muted-foreground mt-1">{ts.length} request{ts.length > 1 ? "s" : ""} · {fmt(ts[0].created_at)}</p>
                        </Card>
                      );
                    })}
                  </div>
                  <div className={`space-y-3 ${thread ? "" : "hidden md:block"}`}>
                    {!thread && <p className="text-sm text-muted-foreground">Select a user to see the conversation.</p>}
                    {thread && <Button size="sm" variant="ghost" className="md:hidden" onClick={() => setThread(null)}>← Back</Button>}
            {tickets.filter((x) => x.user_email === thread).slice().reverse().map((t) => (
              <Card key={t.id} className="p-4 text-sm space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold">{t.subject}</span>
                  <Badge variant={t.status === "open" ? "destructive" : "secondary"}>{t.status}</Badge>
                  <Badge variant="outline">{t.category}</Badge>
                  <span className="ml-auto text-xs text-muted-foreground">{fmt(t.created_at)}</span>
                </div>
                <p className="text-muted-foreground break-all">{t.user_name || "—"} · {t.user_email}</p>
                {t.message && <p className="whitespace-pre-wrap">{t.message}</p>}
                {(() => {
                  const tm = t.orphan ? msgs.filter((m) => !m.ticket_id && (m.sender_email === t.user_email || m.sender_type !== "user")) : msgs.filter((m) => m.ticket_id === t.id);
                  const bubbles = [...tm];
                  if (t.admin_reply && !tm.some((m) => m.sender_type !== "user")) bubbles.unshift({ id: "legacy", sender_type: "admin", sender_email: "support@echats.site", mailbox: "support", body: t.admin_reply, created_at: t.replied_at });
                  return <div className="space-y-2">{bubbles.map((m) => (
                    <div key={m.id} className={`flex ${m.sender_type === "user" ? "justify-start" : "justify-end"}`}>
                      <div className={`max-w-[85%] rounded-2xl px-3 py-2 ${m.sender_type === "user" ? "bg-muted" : "bg-primary/15 border border-primary/30"}`}>
                        <p className="text-[11px] text-muted-foreground mb-0.5">{m.sender_type === "user" ? `Customer email` : m.sender_type === "ai" ? `Auto reply · ${m.mailbox}@` : `Admin · ${m.mailbox}@`} · {fmt(m.created_at)}</p>
                        <p className="whitespace-pre-wrap">{m.body}</p>
                      </div>
                    </div>))}</div>;
                })()}
                {!t.orphan && <>
                <Textarea rows={3} placeholder="Write a short note (any language) — then tap AI polish" value={replies[t.id] ?? ""} onChange={(e) => setReplies((p) => ({ ...p, [t.id]: e.target.value }))} />
                <div className="flex flex-wrap gap-2 items-center">
                  {([["ban", "Ban notice"], ["receipt", "Ask receipt"], ["info", "Ask details"], ["resolved", "Resolved"]] as const).map(([k, label]) => (
                    <Button key={k} size="sm" variant="outline" disabled={polishing === t.id} onClick={() => polish(t, k)}>{label}</Button>
                  ))}
                  <select className="h-8 rounded-md border border-input bg-background px-2 text-xs" value={tones[t.id] ?? "friendly"} onChange={(e) => setTones((p) => ({ ...p, [t.id]: e.target.value as "friendly" | "firm" }))}>
                    <option value="friendly">Friendly</option><option value="firm">Firm / policy</option>
                  </select>
                  <Button size="sm" variant="secondary" disabled={polishing === t.id || !(replies[t.id] ?? "").trim()} onClick={() => polish(t, "none")}>
                    {polishing === t.id && <Loader2 className="h-4 w-4 animate-spin mr-1" />}✨ AI polish
                  </Button>
                  {undo[t.id] !== undefined && <Button size="sm" variant="ghost" onClick={() => { setReplies((p) => ({ ...p, [t.id]: undo[t.id] })); setUndo((p) => { const n = { ...p }; delete n[t.id]; return n; }); }}>Undo</Button>}
                </div>
                <div className="flex gap-2">
                  {(["replied", "resolved"] as const).map((st) => (
                    <Button key={st} size="sm" variant={st === "replied" ? "default" : "outline"} disabled={!(replies[t.id] ?? "").trim()} onClick={async () => {
                      const { error } = await rpc("admin_reply_ticket", { p_id: t.id, p_reply: replies[t.id], p_status: st });
                      if (error) { toast.error("Reply failed"); return; }
                      await rpc("admin_add_ticket_message", { p_ticket: t.id, p_email: "support@echats.site", p_mailbox: "support", p_body: replies[t.id] });
                      supabase.functions.invoke("support-email", { body: { event: "replied", ticket_id: t.id } }).catch(() => {});
                      setReplies((p) => ({ ...p, [t.id]: "" })); load();
                    }}>{st === "replied" ? "Send reply" : "Reply & close"}</Button>
                  ))}
                </div></>}
              </Card>
            ))}
                  </div>
                </div>
              );
            })()}
          </TabsContent>

          <TabsContent value="broadcast" className="mt-4 space-y-3">
            <Card className="p-4 space-y-3 max-w-2xl">
              <p className="text-sm text-muted-foreground">Sends a phone notification to every user with notifications enabled.</p>
              <Input maxLength={80} placeholder="Title" value={bc.title} onChange={(e) => setBc((m) => ({ ...m, title: e.target.value }))} />
              <Textarea maxLength={300} rows={4} placeholder="Message (max 300)" value={bc.body} onChange={(e) => setBc((m) => ({ ...m, body: e.target.value }))} />
              <Button disabled={busy || !bc.title.trim() || !bc.body.trim()} onClick={() => setAsk({ title: "Send announcement", text: `Send "${bc.title}" to all users?`, run: sendBroadcast })}>
                {busy && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Send to all users
              </Button>
            </Card>
            {broadcasts.map((x) => (
              <Card key={x.id} className="p-3 text-sm max-w-2xl"><div className="flex gap-2"><span className="font-medium">{x.title}</span><span className="ml-auto text-xs text-muted-foreground">{fmt(x.created_at)}</span></div><p className="text-muted-foreground whitespace-pre-wrap">{x.body}</p></Card>
            ))}
          </TabsContent>

          <TabsContent value="overview" className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
            {stats.map(([k, v]) => (
              <Card key={k} className="p-4"><p className="text-xs text-muted-foreground">{k}</p><p className="text-2xl font-bold mt-1">{v}</p></Card>
            ))}
          </TabsContent>

          <TabsContent value="users" className="mt-4 space-y-3">
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); load(); }}>
              <Input placeholder="Search name, username, email, phone" value={search} onChange={(e) => setSearch(e.target.value)} />
              <Button type="submit">Search</Button>
            </form>
            <div className="flex gap-2 flex-wrap">
              {(["all", "online", "banned", "suspended"] as const).map((f) => (
                <Button key={f} size="sm" variant={uFilter === f ? "default" : "outline"} onClick={() => setUFilter(f)}>
                  {f === "all" ? "All" : f === "online" ? "Online" : f === "banned" ? "Banned" : "Wallet suspended"}
                </Button>
              ))}
            </div>
            {users.filter((u) => uFilter === "all" || (uFilter === "online" && u.is_online) || (uFilter === "banned" && u.is_banned) || (uFilter === "suspended" && u.wallet_status === "suspended")).map((u) => (
              <Card key={u.id} className="p-3 text-sm cursor-pointer hover:border-primary/50 transition-colors" onClick={() => openUser(u.id)}>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium">{u.name || u.username || "—"}</span>
                  {u.username && <span className="text-muted-foreground">@{u.username}</span>}
                  {u.is_online && <Badge>online</Badge>}
                  {u.is_banned && <Badge variant="destructive">banned</Badge>}
                  {u.wallet_status && u.wallet_status !== "active" && <Badge variant="secondary">wallet {u.wallet_status}</Badge>}
                </div>
                <p className="text-muted-foreground break-all">{u.email} {u.phone ? `· ${u.phone}` : ""}</p>
                <p className="text-xs text-muted-foreground">Joined {fmt(u.created_at)} · Last sign-in {fmt(u.last_sign_in_at)} · Balance {money(u.wallet_balance)}</p>
              </Card>
            ))}
            {!users.length && <p className="text-muted-foreground text-sm">No users found.</p>}
          </TabsContent>

          <TabsContent value="wallet" className="mt-4 space-y-2">
            {txs.map((t) => (
              <Card key={t.id} className="p-3 text-sm flex justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">{t.type} <Badge variant="secondary" className="ml-1">{t.status}</Badge></p>
                  <p className="text-muted-foreground truncate">{t.user_email} {t.counterparty_name ? `→ ${t.counterparty_name}` : ""}</p>
                  <p className="text-xs text-muted-foreground">{fmt(t.created_at)}</p>
                </div>
                <div className="text-right font-semibold whitespace-nowrap">{money(t.amount)}{Number(t.fee) > 0 && <p className="text-xs text-muted-foreground">fee {money(t.fee)}</p>}</div>
              </Card>
            ))}
            {!txs.length && <p className="text-muted-foreground text-sm">No transactions yet.</p>}
          </TabsContent>

          <TabsContent value="mobilemoney" className="mt-4"><MobileMoneyAdmin /></TabsContent>

          <TabsContent value="treasury" className="mt-4"><TreasuryAdmin key={user?.id} /></TabsContent>

          <TabsContent value="reports" className="mt-4 space-y-2">
            {reports.map((r) => (
              <Card key={r.id} className="p-3 text-sm">
                <p className="font-medium">{r.content_type}: {r.reason}</p>
                <p className="text-muted-foreground break-all">By {r.reporter_email} · {r.content_id}</p>
                <p className="text-xs text-muted-foreground">{fmt(r.reported_at)}</p>
                {(() => { const v = videos.find((x) => x.id === r.content_id); return v ? <Button size="sm" variant="destructive" className="mt-2" onClick={() => removeItem("video", v.id, v.description)}>Delete reported video</Button> : null; })()}
              </Card>
            ))}
            {!reports.length && <p className="text-muted-foreground text-sm">No reports.</p>}
          </TabsContent>
          <TabsContent value="etok" className="mt-4 grid gap-3 sm:grid-cols-2">
            {videos.map((v) => (
              <Card key={v.id} className="p-3 text-sm space-y-2">
                <video src={v.video_url} poster={v.thumbnail_url ?? undefined} controls preload="none" className="w-full max-h-72 rounded-md bg-muted" />
                <p className="font-medium line-clamp-2">{v.description || "(no caption)"}</p>
                <p className="text-muted-foreground break-all">{v.author_email}</p>
                <p className="text-xs text-muted-foreground">{fmt(v.created_at)} · {v.views} views · {v.likes} likes · {v.comments} comments · {v.privacy}</p>
                <Button size="sm" variant="destructive" onClick={() => removeItem("video", v.id, v.description)}>Delete video</Button>
              </Card>
            ))}
            {!videos.length && <p className="text-muted-foreground text-sm">No videos.</p>}
          </TabsContent>

          <TabsContent value="communities" className="mt-4 space-y-4">
            <p className="font-semibold">Channels ({comm.channels.length})</p>
            {comm.channels.map((c) => (
              <Card key={c.id} className="p-3 text-sm flex justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">{c.name} <Badge variant="secondary" className="ml-1">{c.is_public ? "public" : "private"}</Badge></p>
                  <p className="text-muted-foreground truncate">{c.owner_email} · {c.subscriber_count} subscribers · {c.posts} posts</p>
                  <p className="text-xs text-muted-foreground">{fmt(c.created_at)}</p>
                </div>
                <Button size="sm" variant="destructive" onClick={() => removeItem("channel", c.id, c.name)}>Delete</Button>
              </Card>
            ))}
            <p className="font-semibold pt-2">Groups ({comm.groups.length})</p>
            {comm.groups.map((g) => (
              <Card key={g.id} className="p-3 text-sm flex justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">{g.name}</p>
                  <p className="text-muted-foreground truncate">{g.owner_email} · {g.members} members · {g.messages} messages</p>
                  <p className="text-xs text-muted-foreground">{fmt(g.created_at)}</p>
                </div>
                <Button size="sm" variant="destructive" onClick={() => removeItem("group", g.id, g.name)}>Delete</Button>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </main>
      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          {detail && (<>
            <DialogHeader><DialogTitle>{detail.name || detail.username || detail.email}</DialogTitle></DialogHeader>
            <div className="text-sm space-y-1">
              <p className="break-all">{detail.email}{detail.username ? ` · @${detail.username}` : ""}</p>
              {detail.phone && <p>{detail.phone}</p>}
              <p className="text-xs text-muted-foreground">Joined {fmt(detail.created_at)} · Last sign-in {fmt(detail.last_sign_in_at)}</p>
              <div className="flex gap-2 pt-1">
                {detail.is_banned ? <Badge variant="destructive">banned</Badge> : <Badge variant="secondary">active</Badge>}
                {detail.is_online && <Badge>online</Badge>}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant={detail.is_banned ? "outline" : "destructive"} disabled={busy} onClick={() => userAction(detail.is_banned ? "unban" : "ban")}>{detail.is_banned ? "Unban user" : "Ban user"}</Button>
              <Button size="sm" variant="outline" onClick={() => { setMail((m) => ({ ...m, to: detail.email })); setDetail(null); toast("Open the Compose tab to write your email"); }}>Email user</Button>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => setAsk({ title: "Reset password", text: `Send a password reset link to ${detail.email}?`, run: doReset })}>Send password reset</Button>
            </div>
            <Card className="p-3 space-y-2 text-sm">
              <p className="font-semibold">Security</p>
              {sec ? <>
                <div className="flex gap-2 flex-wrap">
                  <Badge variant={sec.email_confirmed ? "secondary" : "destructive"}>{sec.email_confirmed ? "email confirmed" : "email not confirmed"}</Badge>
                  <Badge variant="secondary">2-step {sec.two_fa ? "on" : "off"}</Badge>
                  <Badge variant="secondary">{sec.devices} device(s)</Badge>
                  {(sec.roles ?? []).map((r: string) => <Badge key={r}>{r}</Badge>)}
                </div>
                <div className="flex items-center gap-2">
                  <span>Verified badge</span>
                  <select className="ml-auto rounded-md border border-input bg-background px-2 py-1" value={sec.badge ?? ""} onChange={(e) => setBadge(e.target.value)}>
                    <option value="">None</option>
                    {["official", "press", "business", "government", "premium"].map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
              </> : <p className="text-muted-foreground">Loading…</p>}
            </Card>
            <Card className="p-3 space-y-2">
              <div className="flex items-center gap-2">
                <p className="font-semibold">Wallet</p>
                {detail.wallet ? <>
                  <span className="ml-auto text-lg font-bold">{money(detail.wallet.balance)} {detail.wallet.currency}</span>
                </> : <span className="ml-auto text-xs text-muted-foreground">No wallet yet</span>}
              </div>
              {detail.wallet && <div className="flex gap-2 items-center">
                <Badge variant={detail.wallet.status === "active" ? "secondary" : "destructive"}>{detail.wallet.status}</Badge>
                <Button size="sm" variant="outline" className="ml-auto" onClick={() => walletStatus(detail.wallet.status === "suspended" ? "active" : "suspended")}>{detail.wallet.status === "suspended" ? "Activate wallet" : "Suspend wallet"}</Button>
              </div>}
              <div className="flex gap-2">
                {(["credit", "debit"] as const).map((d) => <Button key={d} size="sm" variant={adj.dir === d ? "default" : "outline"} onClick={() => setAdj((a) => ({ ...a, dir: d }))}>{d === "credit" ? "Add money" : "Remove money"}</Button>)}
              </div>
              <Input type="number" min="0" step="0.01" placeholder="Amount" value={adj.amount} onChange={(e) => setAdj((a) => ({ ...a, amount: e.target.value }))} />
              <Input placeholder="Reason (shown in the user's history)" value={adj.reason} onChange={(e) => setAdj((a) => ({ ...a, reason: e.target.value }))} />
              <Button size="sm" disabled={busy} onClick={adjust}>Apply adjustment</Button>
            </Card>
            <div className="space-y-1">
              <p className="font-semibold text-sm">Recent transactions</p>
              {(detail.transactions ?? []).map((t: Row) => (
                <div key={t.id} className="flex justify-between text-xs border-b border-border py-1 gap-2">
                  <span className="truncate">{t.type} · {t.description || "—"} · {fmt(t.created_at)}</span>
                  <span className="font-medium whitespace-nowrap">{money(t.amount)}</span>
                </div>
              ))}
              {!(detail.transactions ?? []).length && <p className="text-xs text-muted-foreground">None</p>}
            </div>
            {(detail.tickets ?? []).length > 0 && <div className="space-y-1">
              <p className="font-semibold text-sm">Support tickets</p>
              {detail.tickets.map((t: Row) => <p key={t.id} className="text-xs">{t.subject} · {t.status} · {fmt(t.created_at)}</p>)}
            </div>}
          </>)}
        </DialogContent>
      </Dialog>
      <AlertDialog open={!!ask} onOpenChange={(o) => !o && setAsk(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{ask?.title}</AlertDialogTitle>
            <AlertDialogDescription>{ask?.text}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { const r = ask?.run; setAsk(null); r?.(); }}>Confirm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
