CREATE OR REPLACE FUNCTION public.app_operation_error(p_feature text, p_user uuid)
RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_features jsonb; v_maintenance jsonb;
BEGIN
 IF p_user IS NULL THEN RETURN 'Please sign in again.'; END IF;
 IF p_feature NOT IN ('etok_upload','wallet_transfers','calls','ai_chat') THEN RETURN 'Service unavailable.'; END IF;
 IF EXISTS(SELECT 1 FROM public.account_suspensions WHERE user_id=p_user AND (until IS NULL OR until>now())) THEN RETURN 'Your account is suspended.'; END IF;
 SELECT value INTO v_maintenance FROM public.app_settings WHERE key='maintenance';
 IF coalesce((v_maintenance->>'enabled')::boolean,false) AND NOT public.has_role(p_user,'super_admin') THEN RETURN 'Echat is under maintenance. Please try again later.'; END IF;
 SELECT value INTO v_features FROM public.app_settings WHERE key='features';
 IF coalesce((v_features->>p_feature)::boolean,true)=false THEN RETURN CASE p_feature WHEN 'etok_upload' THEN 'Video uploads are temporarily unavailable.' WHEN 'wallet_transfers' THEN 'Wallet transfers are temporarily unavailable. No money was moved.' WHEN 'calls' THEN 'Voice and video calls are temporarily unavailable.' ELSE 'Echat AI is temporarily unavailable.' END; END IF;
 RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.app_operation_error(text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.app_operation_error(text,uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.check_app_feature(p_feature text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_error text;
BEGIN
 v_error:=public.app_operation_error(p_feature,auth.uid());
 RETURN jsonb_build_object('allowed',v_error IS NULL,'error',v_error);
END $$;
REVOKE ALL ON FUNCTION public.check_app_feature(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.check_app_feature(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.app_feature_allowed(p_feature text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT public.app_operation_error(p_feature,auth.uid()) IS NULL $$;
REVOKE ALL ON FUNCTION public.app_feature_allowed(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.app_feature_allowed(text) TO authenticated;
CREATE POLICY "Admin controls video uploads" ON storage.objects AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (bucket_id<>'etok-videos' OR public.app_feature_allowed('etok_upload'));

CREATE OR REPLACE FUNCTION public.guard_admin_feature_operation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_feature text; v_user uuid; v_error text;
BEGIN
 IF TG_TABLE_NAME='etok_videos' THEN v_feature:='etok_upload'; v_user:=NEW.author_id;
 ELSIF TG_TABLE_NAME='call_logs' THEN
  IF TG_OP='UPDATE' AND (NOT NEW.receiver_accepted OR OLD.receiver_accepted) THEN RETURN NEW; END IF;
  v_feature:='calls'; v_user:=CASE WHEN TG_OP='INSERT' THEN NEW.caller_id ELSE NEW.receiver_id END;
 ELSIF TG_TABLE_NAME='wallet_transactions' THEN
  IF NEW.type<>'transfer_out' THEN RETURN NEW; END IF;
  v_feature:='wallet_transfers'; SELECT user_id INTO v_user FROM public.wallets WHERE id=NEW.wallet_id;
 ELSIF TG_TABLE_NAME='ai_usage_daily' THEN v_feature:='ai_chat'; v_user:=NEW.user_id;
 END IF;
 v_error:=public.app_operation_error(v_feature,v_user);
 IF v_error IS NOT NULL THEN RAISE EXCEPTION '%',v_error USING ERRCODE='42501'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_admin_feature_operation() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER admin_etok_feature_guard BEFORE INSERT ON public.etok_videos FOR EACH ROW EXECUTE FUNCTION public.guard_admin_feature_operation();
CREATE TRIGGER admin_calls_feature_guard BEFORE INSERT OR UPDATE OF receiver_accepted ON public.call_logs FOR EACH ROW EXECUTE FUNCTION public.guard_admin_feature_operation();
CREATE TRIGGER admin_transfer_feature_guard BEFORE INSERT ON public.wallet_transactions FOR EACH ROW EXECUTE FUNCTION public.guard_admin_feature_operation();
CREATE TRIGGER admin_ai_feature_guard BEFORE INSERT OR UPDATE ON public.ai_usage_daily FOR EACH ROW EXECUTE FUNCTION public.guard_admin_feature_operation();

CREATE OR REPLACE FUNCTION public.admin_list_settings()
RETURNS SETOF public.app_settings LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT public.is_super_admin() THEN RAISE EXCEPTION 'not found' USING ERRCODE='42501'; END IF;
 RETURN QUERY SELECT * FROM public.app_settings WHERE key IN ('maintenance','features','announcement') ORDER BY key;
END $$;
REVOKE ALL ON FUNCTION public.admin_list_settings() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_list_settings() TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_setting(p_key text,p_value jsonb,p_reason text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_old jsonb; v_new jsonb; v_expiry timestamptz;
BEGIN
 IF NOT public.is_super_admin() THEN RAISE EXCEPTION 'not found' USING ERRCODE='42501'; END IF;
 IF p_key NOT IN ('maintenance','features','announcement') THEN RAISE EXCEPTION 'unknown setting'; END IF;
 IF p_value IS NULL OR jsonb_typeof(p_value)<>'object' THEN RAISE EXCEPTION 'invalid value'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext('admin_setting:'||p_key));
 SELECT value INTO v_old FROM public.app_settings WHERE key=p_key FOR UPDATE;
 IF p_key='maintenance' THEN
  v_new:=jsonb_build_object('enabled',coalesce((p_value->>'enabled')::boolean,false),'message',left(coalesce(nullif(trim(p_value->>'message'),''),'Echat is under maintenance. We will be back shortly.'),300));
 ELSIF p_key='features' THEN
  IF EXISTS(SELECT 1 FROM jsonb_each(p_value) x WHERE x.key NOT IN ('etok_upload','wallet_transfers','calls','ai_chat') OR jsonb_typeof(x.value)<>'boolean') THEN RAISE EXCEPTION 'invalid feature'; END IF;
  v_new:=coalesce(v_old,'{"etok_upload":true,"wallet_transfers":true,"calls":true,"ai_chat":true}'::jsonb)||p_value;
 ELSE
  v_expiry:=nullif(p_value->>'expires_at','')::timestamptz;
  IF coalesce((p_value->>'enabled')::boolean,false) AND (length(trim(coalesce(p_value->>'title',''))) NOT BETWEEN 1 AND 80 OR length(trim(coalesce(p_value->>'message',''))) NOT BETWEEN 1 AND 300 OR v_expiry<=now()) THEN RAISE EXCEPTION 'Enter a title, message and a future expiry (or no expiry).'; END IF;
  v_new:=jsonb_build_object('enabled',coalesce((p_value->>'enabled')::boolean,false),'title',left(trim(coalesce(p_value->>'title','')),80),'message',left(trim(coalesce(p_value->>'message','')),300),'expires_at',v_expiry);
 END IF;
 INSERT INTO public.app_settings(key,value,updated_by) VALUES(p_key,v_new,auth.uid()) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_by=excluded.updated_by,updated_at=now();
 PERFORM public.admin_log('setting.'||p_key,p_key,jsonb_build_object('from',v_old,'to',v_new,'reason',left(coalesce(p_reason,''),300)));
 RETURN v_new;
END $$;
REVOKE ALL ON FUNCTION public.admin_set_setting(text,jsonb,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_set_setting(text,jsonb,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_verification(p_user uuid,p_badge text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_old text;
BEGIN
 IF NOT public.is_super_admin() THEN RAISE EXCEPTION 'not found' USING ERRCODE='42501'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=p_user) THEN RAISE EXCEPTION 'User not found'; END IF;
 SELECT badge::text INTO v_old FROM public.user_verifications WHERE user_id=p_user FOR UPDATE;
 IF p_badge IS NULL OR p_badge='' THEN DELETE FROM public.user_verifications WHERE user_id=p_user;
 ELSE
 INSERT INTO public.user_verifications(user_id,badge,verified_by) VALUES(p_user,p_badge::public.verification_badge,'admin') ON CONFLICT(user_id) DO UPDATE SET badge=excluded.badge,verified_by='admin',updated_at=now();
 END IF;
 PERFORM public.admin_log('user.verification',p_user::text,jsonb_build_object('from',v_old,'to',nullif(p_badge,'')));
END $$;
REVOKE ALL ON FUNCTION public.admin_set_verification(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_set_verification(uuid,text) TO authenticated;