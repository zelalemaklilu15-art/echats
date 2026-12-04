import { beforeEach, describe, expect, it, vi } from 'vitest';
const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));
import { assertAppFeature, announcementVisible, routeFeature } from '@/lib/appControls';

beforeEach(() => rpc.mockReset());
describe('live admin controls', () => {
  for (const feature of ['etok_upload', 'wallet_transfers', 'calls', 'ai_chat'] as const) {
    it(`rechecks ${feature} instead of retaining an earlier approval`, async () => {
      rpc.mockResolvedValueOnce({ data: { allowed: true }, error: null }).mockResolvedValueOnce({ data: { allowed: false, error: 'Disabled by admin' }, error: null });
      await expect(assertAppFeature(feature)).resolves.toBeUndefined();
      await expect(assertAppFeature(feature)).rejects.toThrow('Disabled by admin');
      expect(rpc).toHaveBeenCalledTimes(2);
      expect(rpc).toHaveBeenLastCalledWith('check_app_feature', { p_feature: feature });
    });
  }
  it('does not authorize operations when the availability request fails', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'offline' } });
    await expect(assertAppFeature('wallet_transfers')).rejects.toThrow('Could not check');
  });
  it('expires an announcement at its exact expiry and does not show removed notices', () => {
    const notice = { enabled: true, title: 'Service update', message: 'Scheduled update', expires_at: '2026-12-05T12:00:00Z' };
    expect(announcementVisible(notice, Date.parse('2026-12-05T11:59:59Z'))).toBe(true);
    expect(announcementVisible(notice, Date.parse('2026-12-05T12:00:00Z'))).toBe(false);
    expect(announcementVisible({ ...notice, enabled: false }, 0)).toBe(false);
  });
  it('blocks operation screens but leaves history, feed and wallet reads accessible', () => {
    expect(routeFeature('/etok/camera')).toBe('etok_upload');
    expect(routeFeature('/pay/request/example')).toBe('wallet_transfers');
    expect(routeFeature('/ai-assistant')).toBe('ai_chat');
    expect(routeFeature('/group-call/example')).toBe('calls');
    for (const path of ['/etok', '/wallet', '/transaction-history', '/call-history']) expect(routeFeature(path)).toBeUndefined();
  });
});