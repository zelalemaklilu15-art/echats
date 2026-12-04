import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import logoImage from "@/assets/echat-logo.png";
import { Megaphone, X } from 'lucide-react';
import { announcementVisible, routeFeature, type Announcement } from '@/lib/appControls';

type Status = { viewer: string | null; ready: boolean; maintenance?: { enabled: boolean; message: string }; announcement?: Announcement; features?: Record<string, boolean>; suspended?: { reason: string; until: string | null } | null; admin: boolean };
const rpc = (fn: string) => (supabase.rpc as any).call(supabase, fn) as Promise<{ data: any; error: any }>;
const OPEN = ["/zola0890/admin", "/auth", "/privacy", "/terms", "/about"];

/** Server-driven maintenance mode and account suspension. Super admins bypass maintenance. */
export default function AppStatusGate({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [s, setS] = useState<Status>({ viewer: null, ready: false, admin: false });
  const [dismissed, setDismissed] = useState('');
  const bannerRef = useRef<HTMLDivElement>(null);
  const open = OPEN.some(p => pathname === p || pathname.startsWith(`${p}/`));
  const bannerKey = JSON.stringify(s.announcement);
  const showBanner = !open && s.viewer === (user?.id ?? null) && announcementVisible(s.announcement) && dismissed !== bannerKey;

  useEffect(() => {
    const element = bannerRef.current;
    if (!showBanner || !element) return;
    const measure = () => document.documentElement.style.setProperty('--app-announcement-height', `${element.getBoundingClientRect().height}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => { observer.disconnect(); document.documentElement.style.removeProperty('--app-announcement-height'); };
  }, [showBanner, bannerKey]);

  useEffect(() => {
    let alive = true;
    let loading = false;
    const load = async () => {
      if (loading) return;
      loading = true;
      try {
        const [settings, account] = await Promise.all([
          supabase.from('app_settings').select('key,value').in('key', ['maintenance', 'features', 'announcement']),
          user ? rpc('my_account_status') : Promise.resolve({ data: { admin: false, suspended: false }, error: null }),
        ]);
        if (!alive || settings.error || account.error) return;
        const values = Object.fromEntries((settings.data ?? []).map(row => [row.key, row.value]));
        const me = account.data;
        setS({ viewer: user?.id ?? null, ready: true, maintenance: values.maintenance as Status['maintenance'], announcement: values.announcement as Announcement | undefined, features: values.features as Record<string, boolean>, admin: !!me.admin, suspended: me.suspended ? { reason: me.reason, until: me.until } : null });
      } finally { loading = false; }
    };
    void load();
    const t = setInterval(load, 15_000);
    window.addEventListener('focus', load);
    window.addEventListener('app-controls-changed', load);
    return () => { alive = false; clearInterval(t); window.removeEventListener('focus', load); window.removeEventListener('app-controls-changed', load); };
  }, [user?.id]);

  if (open) return <>{children}</>;
  const screen = (title: string, text: string, action?: ReactNode) => (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background p-6 text-center">
      <img src={logoImage} alt="Echat" className="h-16 w-16 rounded-2xl" />
      <h1 className="text-xl font-semibold text-foreground">{title}</h1>
      <p className="max-w-sm text-sm text-muted-foreground">{text}</p>
      {action}
    </div>
  );
  const feature = routeFeature(pathname);
  const current = s.viewer === (user?.id ?? null) && s.ready;
  if (!current && feature) return screen('Checking availability', 'Please wait…', <Button variant="outline" onClick={() => navigate('/chats')}>Back to chats</Button>);
  if (current && user && s.suspended) return screen("Account suspended", `${s.suspended.reason}${s.suspended.until ? ` · Until ${new Date(s.suspended.until).toLocaleString()}` : ""}`,
    <Button onClick={() => supabase.auth.signOut().then(() => location.assign("/"))}>Sign out</Button>);
  if (current && s.maintenance?.enabled && !s.admin) return screen("Under maintenance", s.maintenance.message);
  if (current && feature && s.features?.[feature] === false) return screen('Temporarily unavailable', 'Please try again later.', <Button variant="outline" onClick={() => navigate('/chats')}>Back to chats</Button>);
  return <>
    {showBanner && <div ref={bannerRef} role="status" className="app-announcement fixed inset-x-0 top-0 z-[60] flex items-start gap-3 border-b border-primary/30 bg-card px-4 py-3 text-card-foreground safe-x">
      <Megaphone className="mt-1 h-4 w-4 shrink-0 text-primary" />
      <div className="min-w-0 flex-1 break-words"><p className="text-sm font-semibold">{s.announcement?.title}</p><p className="text-xs text-muted-foreground whitespace-pre-wrap">{s.announcement?.message}</p></div>
      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" aria-label="Dismiss announcement" onClick={() => setDismissed(bannerKey)}><X className="h-4 w-4" /></Button>
    </div>}
    <div className="app-controlled-content">{children}</div>
  </>;
}
