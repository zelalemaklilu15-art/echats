import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import logoImage from "@/assets/echat-logo.png";

type Status = { maintenance?: { enabled: boolean; message: string }; suspended?: { reason: string; until: string | null } | null; admin: boolean };
const rpc = (fn: string) => (supabase.rpc as any).call(supabase, fn) as Promise<{ data: any; error: any }>;
const OPEN = ["/zola0890/admin", "/auth", "/privacy", "/terms", "/about"];

/** Server-driven maintenance mode and account suspension. Super admins bypass maintenance. */
export default function AppStatusGate({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [s, setS] = useState<Status>({ admin: false });

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data } = await supabase.from("app_settings").select("value").eq("key", "maintenance").maybeSingle();
      let me: any = { admin: false, suspended: false };
      if (user) me = (await rpc("my_account_status")).data ?? me;
      if (alive) setS({ maintenance: (data?.value as any) ?? undefined, admin: !!me.admin, suspended: me.suspended ? { reason: me.reason, until: me.until } : null });
    };
    load();
    const t = setInterval(load, 60_000);
    return () => { alive = false; clearInterval(t); };
  }, [user?.id]);

  if (OPEN.some((p) => pathname.startsWith(p))) return <>{children}</>;
  const screen = (title: string, text: string, action?: ReactNode) => (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background p-6 text-center">
      <img src={logoImage} alt="Echat" className="h-16 w-16 rounded-2xl" />
      <h1 className="text-xl font-semibold text-foreground">{title}</h1>
      <p className="max-w-sm text-sm text-muted-foreground">{text}</p>
      {action}
    </div>
  );
  if (user && s.suspended) return screen("Account suspended", `${s.suspended.reason}${s.suspended.until ? ` · Until ${new Date(s.suspended.until).toLocaleString()}` : ""}`,
    <Button onClick={() => supabase.auth.signOut().then(() => location.assign("/"))}>Sign out</Button>);
  if (s.maintenance?.enabled && !s.admin) return screen("Under maintenance", s.maintenance.message);
  return <>{children}</>;
}
