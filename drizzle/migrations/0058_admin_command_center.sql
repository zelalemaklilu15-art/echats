CREATE TABLE public.app_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);
GRANT SELECT ON public.app_settings TO anon, authenticated;
GRANT ALL ON public.app_settings TO service_role;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read app settings" ON public.app_settings FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.app_settings (key, value) VALUES
  ('maintenance', '{"enabled": false, "message": "Echat is under maintenance. We will be back shortly."}'),
  ('features', '{"etok_upload": true, "wallet_transfers": true, "calls": true, "ai_chat": true}');

CREATE TABLE public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL,
  action text NOT NULL,
  target text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX admin_audit_log_created_idx ON public.admin_audit_log (created_at DESC);
GRANT ALL ON public.admin_audit_log TO service_role;
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.account_suspensions (
  user_id uuid PRIMARY KEY,
  reason text NOT NULL,
  until timestamptz,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.account_suspensions TO authenticated;
GRANT ALL ON public.account_suspensions TO service_role;
ALTER TABLE public.account_suspensions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own suspension" ON public.account_suspensions FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.admin_log(p_action text, p_target text, p_details jsonb)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.admin_audit_log (admin_id, action, target, details) VALUES (auth.uid(), p_action, p_target, coalesce(p_details, '{}'::jsonb));
$$;
REVOKE EXECUTE ON FUNCTION public.admin_log(text, text, jsonb) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_setting(p_key text, p_value jsonb, p_reason text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_old jsonb; v_new jsonb;
BEGIN
  IF NOT public.is_super_admin() THEN RAISE EXCEPTION 'not found'; END IF;
  IF p_key NOT IN ('maintenance', 'features') THEN RAISE EXCEPTION 'unknown setting'; END IF;
  IF jsonb_typeof(p_value) <> 'object' THEN RAISE EXCEPTION 'invalid value'; END IF;
  SELECT value INTO v_old FROM public.app_settings WHERE key = p_key FOR UPDATE;
  IF p_key = 'maintenance' THEN
    v_new := jsonb_build_object('enabled', coalesce((p_value->>'enabled')::boolean, false),
      'message', left(coalesce(nullif(trim(p_value->>'message'), ''), 'Echat is under maintenance. We will be back shortly.'), 300));
  ELSE
    v_new := jsonb_build_object(
      'etok_upload', coalesce((p_value->>'etok_upload')::boolean, true),
      'wallet_transfers', coalesce((p_value->>'wallet_transfers')::boolean, true),
      'calls', coalesce((p_value->>'calls')::boolean, true),
      'ai_chat', coalesce((p_value->>'ai_chat')::boolean, true));
  END IF;
  UPDATE public.app_settings SET value = v_new, updated_at = now(), updated_by = auth.uid() WHERE key = p_key;
  PERFORM public.admin_log('setting.' || p_key, p_key, jsonb_build_object('from', v_old, 'to', v_new, 'reason', left(coalesce(p_reason, ''), 300)));
  RETURN v_new;
END $$;

CREATE OR REPLACE FUNCTION public.admin_suspend_user(p_user uuid, p_reason text, p_hours integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_super_admin() THEN RAISE EXCEPTION 'not found'; END IF;
  IF p_user = auth.uid() THEN RAISE EXCEPTION 'You cannot suspend yourself'; END IF;
  IF coalesce(trim(p_reason), '') = '' THEN RAISE EXCEPTION 'A reason is required'; END IF;
  INSERT INTO public.account_suspensions (user_id, reason, until, created_by)
  VALUES (p_user, left(trim(p_reason), 300), CASE WHEN p_hours IS NULL OR p_hours <= 0 THEN NULL ELSE now() + make_interval(hours => p_hours) END, auth.uid())
  ON CONFLICT (user_id) DO UPDATE SET reason = excluded.reason, until = excluded.until, created_by = excluded.created_by, created_at = now();
  PERFORM public.admin_log('user.suspend', p_user::text, jsonb_build_object('reason', left(trim(p_reason), 300), 'hours', p_hours));
END $$;

CREATE OR REPLACE FUNCTION public.admin_unsuspend_user(p_user uuid, p_reason text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_super_admin() THEN RAISE EXCEPTION 'not found'; END IF;
  DELETE FROM public.account_suspensions WHERE user_id = p_user;
  PERFORM public.admin_log('user.unsuspend', p_user::text, jsonb_build_object('reason', left(coalesce(p_reason, ''), 300)));
END $$;

CREATE OR REPLACE FUNCTION public.admin_list_suspensions()
RETURNS SETOF public.account_suspensions LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_super_admin() THEN RAISE EXCEPTION 'not found'; END IF;
  RETURN QUERY SELECT * FROM public.account_suspensions WHERE until IS NULL OR until > now() ORDER BY created_at DESC LIMIT 200;
END $$;

CREATE OR REPLACE FUNCTION public.admin_list_audit(p_limit integer)
RETURNS SETOF public.admin_audit_log LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_super_admin() THEN RAISE EXCEPTION 'not found'; END IF;
  RETURN QUERY SELECT * FROM public.admin_audit_log ORDER BY created_at DESC LIMIT least(greatest(coalesce(p_limit, 100), 1), 500);
END $$;

CREATE OR REPLACE FUNCTION public.my_account_status()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce((SELECT jsonb_build_object('suspended', true, 'reason', reason, 'until', until)
    FROM public.account_suspensions WHERE user_id = auth.uid() AND (until IS NULL OR until > now())),
    jsonb_build_object('suspended', false)) || jsonb_build_object('admin', public.is_super_admin());
$$;

REVOKE EXECUTE ON FUNCTION public.admin_set_setting(text, jsonb, text), public.admin_suspend_user(uuid, text, integer), public.admin_unsuspend_user(uuid, text), public.admin_list_suspensions(), public.admin_list_audit(integer), public.my_account_status() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_setting(text, jsonb, text), public.admin_suspend_user(uuid, text, integer), public.admin_unsuspend_user(uuid, text), public.admin_list_suspensions(), public.admin_list_audit(integer), public.my_account_status() TO authenticated;