// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

let db: PGlite;
const owner = '00000000-0000-4000-8000-000000000001';
const wallet = '00000000-0000-4000-8000-000000000009';

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('test.uid',true),'')::uuid $$;
    CREATE FUNCTION public.is_super_admin() RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT coalesce(current_setting('test.admin',true),'false')='true' AND auth.uid()='${owner}' $$;
    CREATE TABLE public.profiles(id uuid PRIMARY KEY, username text);
    CREATE TABLE public.wallets(id uuid, user_id uuid, balance numeric);
    CREATE TABLE public.wallet_transactions(wallet_id uuid, type text, amount numeric, fee numeric, status text, created_at timestamptz, counterparty_wallet_id uuid);
    CREATE TABLE public.stars_purchases(price numeric, purchased_at timestamptz);
    CREATE TABLE public.mm_deposits(status text, amount numeric, created_at timestamptz);
    CREATE TABLE public.mm_withdrawals(status text, amount numeric, created_at timestamptz);
    INSERT INTO public.profiles VALUES ('${owner}','owner');`);
  await db.exec(readFileSync('drizzle/migrations/0060_admin_treasury_and_fraud_alerts.sql', 'utf8'));
}, 30000);

beforeEach(async () => {
  await db.exec(`RESET ROLE; SELECT set_config('test.uid','${owner}',false), set_config('test.admin','false',false);
    DELETE FROM public.wallet_transactions; DELETE FROM public.wallets; DELETE FROM public.stars_purchases;
    DELETE FROM public.mm_deposits; DELETE FROM public.mm_withdrawals;`);
});

afterAll(async () => db.close());

const summary = async (admin: boolean) => {
  await db.exec(`SELECT set_config('test.admin','${admin}',false); SET ROLE authenticated`);
  const rows = (await db.query<{ v: any }>('SELECT public.admin_treasury_summary() AS v')).rows;
  await db.exec('RESET ROLE');
  return rows[0].v;
};
const codes = (t: any) => t.alerts.map((a: any) => a.code) as string[];

describe('super admin treasury', () => {
  it('refuses anonymous callers and signed-in users who are not super admins', async () => {
    await db.exec('SET ROLE anon');
    await expect(db.query('SELECT public.admin_treasury_summary()')).rejects.toThrow('permission denied');
    await db.exec('RESET ROLE');
    await expect(summary(false)).rejects.toThrow('not found');
  });

  it('reports money in, money out, fees, transfers, Stars revenue and held money', async () => {
    await db.exec(`INSERT INTO public.wallets VALUES ('${wallet}','${owner}',640);
      INSERT INTO public.wallet_transactions VALUES
        ('${wallet}','deposit',500,0,'completed',now() - interval '1 hour',null),
        ('${wallet}','withdrawal',200,10,'completed',now() - interval '2 hours',null),
        ('${wallet}','transfer_out',60,0,'completed',now() - interval '3 hours',null),
        ('${wallet}','deposit',900,0,'pending',now() - interval '4 hours',null);
      INSERT INTO public.stars_purchases VALUES (30, now() - interval '5 minutes');`);
    const t = await summary(true);
    expect(t.summary.deposits_24h).toBe(500);
    expect(t.summary.withdrawals_24h).toBe(200);
    expect(t.summary.fees_24h).toBe(10);
    expect(t.summary.transfer_volume_24h).toBe(60);
    expect(t.summary.transfer_count_24h).toBe(1);
    expect(t.stars.revenue_24h).toBe(30);
    expect(t.wallets.total).toBe(640);
    expect(t.ledger.drift_wallets).toBe(1);
  });

  it('warns when three or more transfers leave one wallet within ten minutes', async () => {
    await db.exec(`INSERT INTO public.wallets VALUES ('${wallet}','${owner}',0);
      INSERT INTO public.wallet_transactions VALUES
        ('${wallet}','transfer_out',400,0,'completed',now(),null),
        ('${wallet}','transfer_out',400,0,'completed',now() - interval '2 minutes',null),
        ('${wallet}','transfer_out',400,0,'completed',now() - interval '4 minutes',null);`);
    const fast = await summary(true);
    expect(codes(fast)).toContain('rapid_transfers');
    expect(fast.alerts.find((a: any) => a.code === 'rapid_transfers').amount).toBe(1200);

    await db.exec(`DELETE FROM public.wallet_transactions;
      INSERT INTO public.wallet_transactions VALUES
        ('${wallet}','transfer_out',400,0,'completed',now(),null),
        ('${wallet}','transfer_out',400,0,'completed',now() - interval '20 minutes',null),
        ('${wallet}','transfer_out',400,0,'completed',now() - interval '40 minutes',null);`);
    expect(codes(await summary(true))).not.toContain('rapid_transfers');
  });

  it('flags a negative balance and a balance that no longer matches its history', async () => {
    await db.exec(`INSERT INTO public.wallets VALUES ('${wallet}','${owner}',-5);
      INSERT INTO public.wallet_transactions VALUES ('${wallet}','deposit',100,0,'completed',now(),null);`);
    const t = await summary(true);
    expect(codes(t)).toContain('negative_balance');
    expect(t.ledger.drift_wallets).toBe(1);
    expect(t.ledger.drift_total).toBe(105);
  });

  it('counts withdrawal requests stuck for more than a day', async () => {
    await db.exec(`INSERT INTO public.mm_withdrawals VALUES ('pending',250,now() - interval '2 days'),('sent',90,now() - interval '3 days');
      INSERT INTO public.mm_deposits VALUES ('pending',40,now() - interval '30 hours');`);
    const t = await summary(true);
    expect(t.queue.withdrawals_pending).toBe(1);
    expect(t.queue.withdrawals_over_24h).toBe(1);
    expect(t.queue.deposits_over_24h).toBe(1);
    expect(codes(t)).toContain('withdrawal_backlog');
    expect(codes(t)).toContain('deposit_backlog');
  });
});