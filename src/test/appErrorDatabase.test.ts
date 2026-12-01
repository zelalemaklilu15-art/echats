// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { beforeAll, beforeEach, afterAll, describe, expect, it } from 'vitest';
let db: PGlite;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    CREATE FUNCTION public.is_super_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT coalesce(current_setting('test.super_admin',true),'false')='true' $$;`);
  await db.exec(readFileSync('drizzle/migrations/0056_private_app_error_telemetry.sql', 'utf8'));
  await db.exec(readFileSync('drizzle/migrations/0057_safe_error_source_locations.sql', 'utf8'));
}, 30000);
beforeEach(async () => { await db.exec("RESET ROLE; SELECT set_config('test.super_admin','false',false); DELETE FROM public.app_error_logs;"); });
afterAll(async () => { await db.close(); });
const report = async (event: object) => (await db.query<{ result: boolean }>('SELECT public.report_app_error($1::jsonb) AS result', [JSON.stringify(event)])).rows[0]?.result;

describe('private app log authorization and ingestion', () => {
  it('allows startup reporting without a login but never anonymous reads', async () => {
    await db.exec('SET ROLE anon');
    expect(await report({ code: 'TypeError', stage: 'boot', page: '/etok' })).toBe(true);
    await expect(db.query('SELECT * FROM public.app_error_logs')).rejects.toThrow('permission denied');
    await expect(db.query('SELECT public.admin_list_app_errors()')).rejects.toThrow('permission denied');
  });
  it('denies ordinary signed-in users and allows only the super-admin RPC', async () => {
    await report({ code: 'TypeError', page: '/etok' });
    await db.exec('SET ROLE authenticated');
    await expect(db.query('SELECT * FROM public.app_error_logs')).rejects.toThrow('permission denied');
    await expect(db.query('SELECT public.admin_list_app_errors()')).rejects.toThrow('Not authorized');
    await db.exec("SELECT set_config('test.super_admin','true',false)");
    const { rows } = await db.query<{ result: { items: unknown[] } }>('SELECT public.admin_list_app_errors() AS result');
    expect(rows[0]?.result.items).toHaveLength(1);
  });
  it('discards arbitrary error content and private URLs even in forged reports', async () => {
    await report({ message: 'private email alice@example.com', code: 'secret PIN', page: '/chat/user-id?token=secret', browser: 'private name', asset: 'https://private/token', release: 'secret' });
    const { rows } = await db.query<{ code: string; page: string; browser: string; asset: string; release: string }>('SELECT code,page,browser,asset,release FROM public.app_error_logs');
    expect(rows).toEqual([{ code: 'unknown_error', page: '/chat', browser: 'Other', asset: '', release: '' }]);
  });
  it('counts repeats and caps ingestion at 120 reports per minute', async () => {
    expect(await report({ code: 'TypeError' })).toBe(true);
    expect(await report({ code: 'TypeError' })).toBe(true);
    expect((await db.query<{ occurrences: number }>('SELECT occurrences FROM public.app_error_logs')).rows[0]?.occurrences).toBe(2);
    await db.exec('UPDATE public.app_error_logs SET occurrences=120');
    expect(await report({ code: 'ReferenceError' })).toBe(false);
    expect((await db.query('SELECT * FROM public.app_error_logs')).rows).toHaveLength(1);
  });
  it('removes logs older than 30 days on the next report', async () => {
    await report({ code: 'TypeError' });
    await db.exec("UPDATE public.app_error_logs SET bucket=now()-interval '31 days'");
    await report({ code: 'ReferenceError' });
    expect((await db.query<{ code: string }>('SELECT code FROM public.app_error_logs')).rows).toEqual([{ code: 'ReferenceError' }]);
  });
  it('validates source locations server-side and preserves only compiled file/line/column', async () => {
    await report({ source: 'private.email@example.com:1234' });
    await report({ source: 'Etok-AbCd1234.js:12:98' });
    const { rows } = await db.query<{ source: string }>('SELECT source FROM public.app_error_logs ORDER BY source');
    expect(rows).toEqual([{ source: '' }, { source: 'Etok-AbCd1234.js:12:98' }]);
  });
});