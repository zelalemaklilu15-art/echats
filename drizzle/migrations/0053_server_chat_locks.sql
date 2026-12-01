CREATE TABLE public.chat_locks (
  user_id uuid NOT NULL,
  chat_id text NOT NULL,
  pin_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, chat_id)
);
GRANT ALL ON public.chat_locks TO service_role;
ALTER TABLE public.chat_locks ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.list_my_chat_locks()
RETURNS SETOF text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT chat_id FROM public.chat_locks WHERE user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.set_chat_lock(p_chat_id text, p_pin text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF p_chat_id IS NULL OR length(p_chat_id) = 0 OR length(p_chat_id) > 200 THEN RAISE EXCEPTION 'invalid chat'; END IF;
  IF p_pin IS NULL OR p_pin !~ '^[0-9]{4}$' THEN RAISE EXCEPTION 'invalid pin'; END IF;
  IF EXISTS (SELECT 1 FROM public.chat_locks WHERE user_id = auth.uid() AND chat_id = p_chat_id) THEN
    RAISE EXCEPTION 'already locked';
  END IF;
  INSERT INTO public.chat_locks(user_id, chat_id, pin_hash)
  VALUES (auth.uid(), p_chat_id, crypt(p_pin, gen_salt('bf', 10)));
END $$;

CREATE OR REPLACE FUNCTION public.verify_chat_lock(p_chat_id text, p_pin text)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE h text;
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  SELECT pin_hash INTO h FROM public.chat_locks WHERE user_id = auth.uid() AND chat_id = p_chat_id;
  IF h IS NULL THEN RETURN true; END IF;
  RETURN p_pin IS NOT NULL AND h = crypt(p_pin, h);
END $$;

CREATE OR REPLACE FUNCTION public.remove_chat_lock(p_chat_id text, p_pin text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE h text;
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  SELECT pin_hash INTO h FROM public.chat_locks WHERE user_id = auth.uid() AND chat_id = p_chat_id;
  IF h IS NULL THEN RETURN true; END IF;
  IF p_pin IS NULL OR h <> crypt(p_pin, h) THEN RETURN false; END IF;
  DELETE FROM public.chat_locks WHERE user_id = auth.uid() AND chat_id = p_chat_id;
  RETURN true;
END $$;

REVOKE EXECUTE ON FUNCTION public.list_my_chat_locks() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.set_chat_lock(text, text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.verify_chat_lock(text, text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.remove_chat_lock(text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.list_my_chat_locks() TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_chat_lock(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_chat_lock(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.remove_chat_lock(text, text) TO authenticated;