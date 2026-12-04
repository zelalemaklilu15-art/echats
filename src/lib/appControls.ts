import { supabase } from '@/integrations/supabase/client';

export type AppFeature = 'etok_upload' | 'wallet_transfers' | 'calls' | 'ai_chat';
export type Announcement = { enabled: boolean; title: string; message: string; expires_at: string | null };

// No persisted or cached authorization: every operation checks the current server state.
export async function assertAppFeature(feature: AppFeature): Promise<void> {
  const { data, error } = await supabase.rpc('check_app_feature', { p_feature: feature });
  if (error) throw new Error('Could not check service availability. Please try again.');
  if (!data || typeof data !== 'object' || Array.isArray(data) || data.allowed !== true) {
    const message = data && typeof data === 'object' && !Array.isArray(data) && typeof data.error === 'string' ? data.error : 'Service temporarily unavailable.';
    throw new Error(message);
  }
}

export function announcementVisible(value: Announcement | undefined, now = Date.now()): boolean {
  if (!value?.enabled || !value.title.trim() || !value.message.trim()) return false;
  return !value.expires_at || Date.parse(value.expires_at) > now;
}

export function routeFeature(path: string): AppFeature | undefined {
  if (path === '/etok/camera') return 'etok_upload';
  if (path === '/send-money' || path.startsWith('/pay/')) return 'wallet_transfers';
  if (path === '/ai-assistant') return 'ai_chat';
  if (path.startsWith('/group-call/') || path.startsWith('/voice-chat/')) return 'calls';
}