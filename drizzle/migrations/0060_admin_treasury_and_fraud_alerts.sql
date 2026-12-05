-- Treasury summary and fraud anomaly alerts, super admin only.

CREATE OR REPLACE FUNCTION public.admin_treasury_summary()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'not found' USING ERRCODE = '42501';
  END IF;

  WITH tx AS (
    SELECT t.type, t.amount, t.fee, t.status, t.created_at
    FROM public.wallet_transactions t
    WHERE t.created_at > now() - interval '7 days'
  ),
  s AS (
    SELECT
      coalesce(sum(amount) FILTER (WHERE type = 'deposit' AND status = 'completed' AND created_at > now() - interval '24 hours'), 0) AS deposits_24h,
      coalesce(sum(amount) FILTER (WHERE type = 'deposit' AND status = 'completed'), 0) AS deposits_7d,
      coalesce(sum(amount) FILTER (WHERE type = 'withdrawal' AND status = 'completed' AND created_at > now() - interval '24 hours'), 0) AS withdrawals_24h,
      coalesce(sum(amount) FILTER (WHERE type = 'withdrawal' AND status = 'completed'), 0) AS withdrawals_7d,
      coalesce(sum(fee) FILTER (WHERE status = 'completed' AND created_at > now() - interval '24 hours'), 0) AS fees_24h,
      coalesce(sum(fee) FILTER (WHERE status = 'completed'), 0) AS fees_7d,
      coalesce(sum(amount) FILTER (WHERE type = 'transfer_out' AND status = 'completed' AND created_at > now() - interval '24 hours'), 0) AS transfer_volume_24h,
      count(*) FILTER (WHERE type = 'transfer_out' AND status = 'completed' AND created_at > now() - interval '24 hours') AS transfer_count_24h,
      count(*) FILTER (WHERE status = 'pending') AS pending_tx
    FROM tx
  ),
  alert_rows AS (
    SELECT jsonb_build_object(
      'code', code, 'severity', sev, 'user_id', uid, 'who', who,
      'detail', det, 'amount', amt, 'count', cnt, 'at', at
    ) AS a, rk, at
    FROM (
      SELECT 'rapid_transfers'::text AS code, 'high'::text AS sev, 3 AS rk, x.user_id AS uid,
             coalesce(p.username, 'unknown')::text AS who,
             (x.n || ' transfers within ' || round(extract(epoch from (x.t_last - x.t_first)) / 60) || ' min')::text AS det,
             x.total AS amt, x.n AS cnt, x.t_last AS at
      FROM (
        SELECT w.user_id, count(*) AS n, min(t.created_at) AS t_first, max(t.created_at) AS t_last, sum(t.amount) AS total
        FROM public.wallet_transactions t
        JOIN public.wallets w ON w.id = t.wallet_id
        WHERE t.type = 'transfer_out' AND t.status = 'completed' AND t.created_at > now() - interval '24 hours'
        GROUP BY w.user_id
        HAVING count(*) >= 3 AND max(t.created_at) - min(t.created_at) < interval '10 minutes' AND sum(t.amount) >= 1000
      ) x
      LEFT JOIN public.profiles p ON p.id = x.user_id

      UNION ALL

      SELECT 'many_counterparties', 'high', 3, x.user_id, coalesce(p.username, 'unknown')::text,
             (x.n || ' different recipients in 2 hours')::text, x.total, x.n, x.t_last
      FROM (
        SELECT w.user_id, count(DISTINCT t.counterparty_wallet_id) AS n, sum(t.amount) AS total, max(t.created_at) AS t_last
        FROM public.wallet_transactions t
        JOIN public.wallets w ON w.id = t.wallet_id
        WHERE t.type = 'transfer_out' AND t.status = 'completed' AND t.counterparty_wallet_id IS NOT NULL
          AND t.created_at > now() - interval '2 hours'
        GROUP BY w.user_id
        HAVING count(DISTINCT t.counterparty_wallet_id) >= 5
      ) x
      LEFT JOIN public.profiles p ON p.id = x.user_id

      UNION ALL

      SELECT 'cashout_pattern', 'high', 3, x.user_id, coalesce(p.username, 'unknown')::text,
             ('money left the wallet ' || x.mins || ' min after it arrived')::text, x.amt, 2::bigint, x.t_last
      FROM (
        SELECT d.user_id,
               min(extract(epoch from (o.created_at - d.created_at)) / 60)::int AS mins,
               sum(o.amount) AS amt, max(o.created_at) AS t_last
        FROM (
          SELECT w.user_id, t.amount, t.created_at
          FROM public.wallet_transactions t JOIN public.wallets w ON w.id = t.wallet_id
          WHERE t.type = 'deposit' AND t.status = 'completed' AND t.created_at > now() - interval '24 hours'
        ) d
        JOIN (
          SELECT w.user_id, t.amount, t.created_at
          FROM public.wallet_transactions t JOIN public.wallets w ON w.id = t.wallet_id
          WHERE t.type IN ('withdrawal','transfer_out') AND t.status = 'completed' AND t.created_at > now() - interval '24 hours'
        ) o ON o.user_id = d.user_id
           AND o.created_at > d.created_at
           AND o.created_at < d.created_at + interval '30 minutes'
        GROUP BY d.user_id
      ) x
      LEFT JOIN public.profiles p ON p.id = x.user_id

      UNION ALL

      SELECT 'negative_balance', 'high', 3, w.user_id, coalesce(p.username, 'unknown')::text,
             ('wallet balance is ' || w.balance::text)::text, abs(w.balance), 1::bigint, now()
      FROM public.wallets w
      LEFT JOIN public.profiles p ON p.id = w.user_id
      WHERE w.balance < 0

      UNION ALL

      SELECT 'large_movement', 'medium', 2, w.user_id, coalesce(p.username, 'unknown')::text,
             (t.type::text || ' of ' || t.amount::text)::text, t.amount, 1::bigint, t.created_at
      FROM public.wallet_transactions t
      LEFT JOIN public.wallets w ON w.id = t.wallet_id
      LEFT JOIN public.profiles p ON p.id = w.user_id
      WHERE t.status = 'completed' AND t.amount >= 50000 AND t.created_at > now() - interval '24 hours'

      UNION ALL

      SELECT 'withdrawal_backlog', 'medium', 2, NULL::uuid, 'system',
             (count(*) || ' withdrawal requests waiting over 24 hours')::text,
             coalesce(sum(amount), 0), count(*), min(created_at)
      FROM public.mm_withdrawals
      WHERE status NOT IN ('sent','rejected','refunded','cancelled') AND created_at < now() - interval '24 hours'
      HAVING count(*) > 0

      UNION ALL

      SELECT 'deposit_backlog', 'medium', 2, NULL::uuid, 'system',
             (count(*) || ' deposit requests waiting over 24 hours')::text,
             coalesce(sum(amount), 0), count(*), min(created_at)
      FROM public.mm_deposits
      WHERE status = 'pending' AND created_at < now() - interval '24 hours'
      HAVING count(*) > 0
    ) u
  )
  SELECT jsonb_build_object(
    'generated_at', now(),
    'summary', to_jsonb(s),
    'wallets', (SELECT jsonb_build_object('total', coalesce(sum(balance), 0), 'count', count(*)) FROM public.wallets),
    'stars', (SELECT jsonb_build_object(
                'revenue_24h', coalesce(sum(price) FILTER (WHERE purchased_at > now() - interval '24 hours'), 0),
                'revenue_7d', coalesce(sum(price), 0))
              FROM public.stars_purchases),
    'queue', (SELECT jsonb_build_object(
                'deposits_pending', coalesce((SELECT count(*) FROM public.mm_deposits WHERE status = 'pending'), 0),
                'deposits_pending_amount', coalesce((SELECT sum(amount) FROM public.mm_deposits WHERE status = 'pending'), 0),
                'withdrawals_pending', coalesce((SELECT count(*) FROM public.mm_withdrawals WHERE status NOT IN ('sent','rejected','refunded','cancelled')), 0),
                'withdrawals_pending_amount', coalesce((SELECT sum(amount) FROM public.mm_withdrawals WHERE status NOT IN ('sent','rejected','refunded','cancelled')), 0),
                'withdrawals_over_24h', coalesce((SELECT count(*) FROM public.mm_withdrawals WHERE status NOT IN ('sent','rejected','refunded','cancelled') AND created_at < now() - interval '24 hours'), 0),
                'deposits_over_24h', coalesce((SELECT count(*) FROM public.mm_deposits WHERE status = 'pending' AND created_at < now() - interval '24 hours'), 0))),
    'ledger', (SELECT jsonb_build_object('drift_wallets', count(*), 'drift_total', coalesce(sum(abs(d)), 0)) FROM (
                SELECT w.balance - t.s AS d
                FROM public.wallets w
                JOIN (SELECT wallet_id,
                             sum(CASE WHEN type IN ('deposit','transfer_in','refund','bonus') THEN amount ELSE -amount END) AS s
                      FROM public.wallet_transactions WHERE status = 'completed' GROUP BY wallet_id) t
                  ON t.wallet_id = w.id
                WHERE abs(w.balance - t.s) > 0.01
              ) x),
    'alerts', (SELECT coalesce(jsonb_agg(a ORDER BY rk DESC, at DESC), '[]'::jsonb) FROM alert_rows)
  ) INTO v_result FROM s;

  RETURN v_result;
END $$;

REVOKE ALL ON FUNCTION public.admin_treasury_summary() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_treasury_summary() TO authenticated;