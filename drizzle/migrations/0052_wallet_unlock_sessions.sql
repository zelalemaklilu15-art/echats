CREATE TABLE public.wallet_unlock_sessions (
  user_id uuid NOT NULL,
  session_id text NOT NULL,
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (user_id, session_id)
);
GRANT ALL ON public.wallet_unlock_sessions TO service_role;
ALTER TABLE public.wallet_unlock_sessions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.wallet_verify_own_pin(p_pin text, p_device text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE err text; sid text;
BEGIN
 IF auth.uid() IS NULL THEN RETURN jsonb_build_object('ok',false,'error','Unauthorized'); END IF;
 IF coalesce(length(p_device),0)<6 OR length(p_device)>200 THEN RETURN jsonb_build_object('ok',false,'error','STEP_UP_REQUIRED'); END IF;
 IF public.check_wallet_device(p_device)<>'trusted' THEN RETURN jsonb_build_object('ok',false,'error','STEP_UP_REQUIRED'); END IF;
 err:=public.wallet_pin_error(auth.uid(),p_pin);
 IF err IS NULL THEN
   sid := coalesce(auth.jwt()->>'session_id','');
   IF sid <> '' THEN
     DELETE FROM public.wallet_unlock_sessions WHERE user_id=auth.uid() AND expires_at < now();
     INSERT INTO public.wallet_unlock_sessions(user_id, session_id, expires_at)
     VALUES (auth.uid(), sid, now() + interval '15 minutes')
     ON CONFLICT (user_id, session_id) DO UPDATE SET expires_at = excluded.expires_at;
   END IF;
 END IF;
 RETURN jsonb_build_object('ok',err IS NULL,'error',err);
END $function$;

CREATE OR REPLACE FUNCTION public.wallet_session_unlocked()
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT EXISTS (SELECT 1 FROM public.wallet_unlock_sessions
    WHERE user_id = auth.uid() AND session_id = coalesce(auth.jwt()->>'session_id','') AND expires_at > now());
$$;
REVOKE EXECUTE ON FUNCTION public.wallet_session_unlocked() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.wallet_session_unlocked() TO authenticated, service_role;