// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
let db: PGlite;
const viewer = '00000000-0000-4000-8000-000000000001';
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    CREATE SCHEMA auth; CREATE SCHEMA storage;
    GRANT USAGE ON SCHEMA auth, storage TO authenticated;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('test.uid',true),'')::uuid $$;
    CREATE FUNCTION public.has_role(u uuid,r text) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT u=auth.uid() AND coalesce(current_setting('test.admin',true),'false')='true' AND r='super_admin' $$;
    CREATE FUNCTION public.is_super_admin() RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT public.has_role(auth.uid(),'super_admin') $$;
    CREATE TABLE storage.objects(bucket_id text); GRANT INSERT ON storage.objects TO authenticated; ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
    CREATE POLICY original_upload ON storage.objects FOR INSERT TO authenticated WITH CHECK(true);
    CREATE TABLE public.etok_videos(author_id uuid);
    CREATE TABLE public.call_logs(caller_id uuid,receiver_id uuid,receiver_accepted boolean DEFAULT false);
    CREATE TABLE public.wallets(id uuid,user_id uuid,balance numeric);
    CREATE TABLE public.wallet_transactions(wallet_id uuid,type text,amount numeric);
    CREATE TABLE public.ai_usage_daily(user_id uuid,count integer);
    CREATE TABLE public.profiles(id uuid PRIMARY KEY);
    CREATE TYPE public.verification_badge AS ENUM('official','press','business','government','premium');
    CREATE TABLE public.user_verifications(user_id uuid UNIQUE,badge public.verification_badge,verified_by text,updated_at timestamptz DEFAULT now());
    GRANT INSERT ON public.etok_videos,public.call_logs,public.wallet_transactions,public.ai_usage_daily TO authenticated;
    INSERT INTO public.profiles VALUES('${viewer}'); INSERT INTO public.wallets VALUES('${viewer}','${viewer}',120);`);
  await db.exec(readFileSync('drizzle/migrations/0058_admin_command_center.sql','utf8'));
  await db.exec(readFileSync('drizzle/migrations/0059_enforce_admin_feature_controls.sql','utf8'));
}, 30000);
beforeEach(async () => {
  await db.exec(`RESET ROLE; SELECT set_config('test.uid','${viewer}',false),set_config('test.admin','false',false);
    UPDATE public.app_settings SET value='{"etok_upload":true,"wallet_transfers":true,"calls":true,"ai_chat":true}' WHERE key='features';
    UPDATE public.app_settings SET value='{"enabled":false}' WHERE key='maintenance';
    DELETE FROM public.account_suspensions; DELETE FROM public.admin_audit_log; DELETE FROM public.etok_videos; DELETE FROM public.call_logs; DELETE FROM public.wallet_transactions; DELETE FROM public.ai_usage_daily;`);
});
afterAll(async () => db.close());
const allowed = async (key: string) => (await db.query<{ value: { allowed: boolean } }>('SELECT public.check_app_feature($1) AS value',[key])).rows[0]?.value.allowed;
describe('server-authorized admin controls', () => {
  it('denies normal users and anonymous callers permission to change or read admin controls', async () => {
    await db.exec('SET ROLE authenticated');
    await expect(db.query("SELECT public.admin_set_setting('features','{}','test')")).rejects.toThrow('not found');
    await expect(db.query('SELECT public.admin_list_settings()')).rejects.toThrow('not found');
    await expect(db.query('SELECT public.app_operation_error($1,$2)', ['calls',viewer])).rejects.toThrow('permission denied');
    await db.exec('SET ROLE anon');
    await expect(db.query('SELECT public.check_app_feature($1)',['calls'])).rejects.toThrow('permission denied');
  });
  const inserts = {
    etok_upload: `INSERT INTO public.etok_videos VALUES('${viewer}')`,
    wallet_transfers: `INSERT INTO public.wallet_transactions VALUES('${viewer}','transfer_out',10)`,
    calls: `INSERT INTO public.call_logs(caller_id,receiver_id) VALUES('${viewer}','00000000-0000-4000-8000-000000000002')`,
    ai_chat: `INSERT INTO public.ai_usage_daily VALUES('${viewer}',1)`,
  };
  for (const [key,sql] of Object.entries(inserts)) {
    it(`rejects a direct ${key} write when disabled and permits it again after enabling`, async () => {
      await db.query("UPDATE public.app_settings SET value=jsonb_set(value,ARRAY[$1],'false') WHERE key='features'",[key]);
      await db.exec('SET ROLE authenticated');
      expect(await allowed(key)).toBe(false);
      await expect(db.exec(sql)).rejects.toThrow('temporarily unavailable');
      await db.exec('RESET ROLE');
      await db.query("UPDATE public.app_settings SET value=jsonb_set(value,ARRAY[$1],'true') WHERE key='features'",[key]);
      await db.exec('SET ROLE authenticated');
      expect(await allowed(key)).toBe(true);
      await db.exec(sql);
    });
  }
  it('rejects storage uploads before bytes can be stored when eTok is disabled', async () => {
    await db.exec("UPDATE public.app_settings SET value=value||'{\"etok_upload\":false}' WHERE key='features'; SET ROLE authenticated");
    await expect(db.exec("INSERT INTO storage.objects VALUES('etok-videos')")).rejects.toThrow('row-level security');
    await db.exec("INSERT INTO storage.objects VALUES('chat-attachments')");
    await db.exec("RESET ROLE; UPDATE public.app_settings SET value=value||'{\"etok_upload\":true}' WHERE key='features'; SET ROLE authenticated");
    await db.exec("INSERT INTO storage.objects VALUES('etok-videos')");
  });
  it('blocks new call acceptance after the calls switch is disabled', async () => {
    await db.exec(inserts.calls);
    await db.exec("UPDATE public.app_settings SET value=value||'{\"calls\":false}' WHERE key='features'");
    await expect(db.exec('UPDATE public.call_logs SET receiver_accepted=true')).rejects.toThrow('temporarily unavailable');
  });
  it('maintenance exempts only super-admins; a feature switch still applies to them', async () => {
    await db.exec("UPDATE public.app_settings SET value='{\"enabled\":true}' WHERE key='maintenance'; SET ROLE authenticated");
    expect(await allowed('calls')).toBe(false);
    await db.exec("SELECT set_config('test.admin','true',false)");
    expect(await allowed('calls')).toBe(true);
    await db.exec("RESET ROLE; UPDATE public.app_settings SET value=value||'{\"calls\":false}' WHERE key='features'; SET ROLE authenticated");
    expect(await allowed('calls')).toBe(false);
  });
  it('suspension blocks an operation even when the feature is enabled', async () => {
    await db.exec(`INSERT INTO public.account_suspensions(user_id,reason,created_by) VALUES('${viewer}','test','${viewer}'); SET ROLE authenticated`);
    expect(await allowed('wallet_transfers')).toBe(false);
  });
  it('merges individual switches without resetting another disabled feature and audits the update', async () => {
    await db.exec("SELECT set_config('test.admin','true',false); SET ROLE authenticated");
    await db.query("SELECT public.admin_set_setting('features','{\"calls\":false}','test')");
    await db.query("SELECT public.admin_set_setting('features','{\"ai_chat\":false}','test')");
    expect(await allowed('calls')).toBe(false); expect(await allowed('ai_chat')).toBe(false); expect(await allowed('etok_upload')).toBe(true);
    expect((await db.query('SELECT public.admin_list_audit(100)')).rows).toHaveLength(2);
  });
  it('stores and removes the global announcement with an audit record; rejects expired notices', async () => {
    await db.exec("SELECT set_config('test.admin','true',false); SET ROLE authenticated");
    const notice = { enabled:true,title:'Service update',message:'Planned update',expires_at:null };
    await db.query("SELECT public.admin_set_setting('announcement',$1,'test')",[JSON.stringify(notice)]);
    await expect(db.query("SELECT public.admin_set_setting('announcement',$1,'test')",[JSON.stringify({...notice,expires_at:'2000-01-01T00:00:00Z'})])).rejects.toThrow('future expiry');
    await db.query("SELECT public.admin_set_setting('announcement',$1,'test')",[JSON.stringify({...notice,enabled:false})]);
    const rows=(await db.query<{value:{enabled:boolean}}>("SELECT value FROM public.admin_list_settings() WHERE key='announcement'")).rows;
    expect(rows[0]?.value.enabled).toBe(false);
    expect((await db.query('SELECT public.admin_list_audit(100)')).rows).toHaveLength(2);
  });
  it('audits existing badge assignment and removal, while denying ordinary users', async () => {
    await db.exec('SET ROLE authenticated');
    await expect(db.query('SELECT public.admin_set_verification($1,$2)',[viewer,'official'])).rejects.toThrow('not found');
    await db.exec("SELECT set_config('test.admin','true',false)");
    await db.query('SELECT public.admin_set_verification($1,$2)',[viewer,'official']);
    await db.query('SELECT public.admin_set_verification($1,$2)',[viewer,null]);
    expect((await db.query('SELECT public.admin_list_audit(100)')).rows).toHaveLength(2);
    await db.exec('RESET ROLE');
    expect((await db.query('SELECT * FROM public.user_verifications')).rows).toHaveLength(0);
  });
});