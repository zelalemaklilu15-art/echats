CREATE TABLE public.app_error_logs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 bucket timestamptz NOT NULL,
 fingerprint text NOT NULL,
 stage text NOT NULL,
 code text NOT NULL,
 page text NOT NULL,
 browser text NOT NULL,
 platform text NOT NULL,
 asset text NOT NULL DEFAULT '',
 release text NOT NULL DEFAULT '',
 online boolean NOT NULL DEFAULT true,
 occurrences integer NOT NULL DEFAULT 1,
 first_seen timestamptz NOT NULL DEFAULT now(),
 last_seen timestamptz NOT NULL DEFAULT now(),
 UNIQUE(bucket, fingerprint)
);
GRANT ALL ON public.app_error_logs TO service_role;
REVOKE ALL ON public.app_error_logs FROM anon, authenticated;
ALTER TABLE public.app_error_logs ENABLE ROW LEVEL SECURITY;
CREATE INDEX app_error_logs_last_seen_idx ON public.app_error_logs(last_seen DESC);
CREATE OR REPLACE FUNCTION public.report_app_error(p_event jsonb)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
 v_stage text; v_code text; v_page text; v_browser text; v_platform text;
 v_asset text; v_release text; v_online boolean; v_bucket timestamptz := date_trunc('minute', now());
 v_fingerprint text;
BEGIN
 IF p_event IS NULL OR octet_length(p_event::text) > 2048 THEN RETURN false; END IF;
 v_stage := CASE WHEN p_event->>'stage' IN ('boot','runtime','promise','react','resource') THEN p_event->>'stage' ELSE 'runtime' END;
 v_code := CASE WHEN p_event->>'code' IN ('module_load_failed','network_failed','TypeError','ReferenceError','SyntaxError','RangeError','Error','resource_failed','unknown_error') THEN p_event->>'code' ELSE 'unknown_error' END;
 v_page := split_part(coalesce(p_event->>'page','/'), '/', 2);
 v_page := CASE WHEN v_page IN ('etok','chats','chat','group','channel','wallet','pay','stories','settings','profile','auth','login','register','index','discover','calls','more','join','u') THEN '/' || v_page ELSE '/' END;
 v_browser := CASE WHEN p_event->>'browser' IN ('Chrome','Safari','Firefox','Edge','Other') THEN p_event->>'browser' ELSE 'Other' END;
 v_platform := CASE WHEN p_event->>'platform' IN ('Android','iOS','Windows','macOS','Linux','Other') THEN p_event->>'platform' ELSE 'Other' END;
 v_asset := CASE WHEN coalesce(p_event->>'asset','') ~ '^[A-Za-z][A-Za-z0-9_-]{0,70}-[A-Za-z0-9_-]{8}\.js$' THEN p_event->>'asset' ELSE '' END;
 v_release := CASE WHEN coalesce(p_event->>'release','') ~ '^index-[A-Za-z0-9_-]{8}\.js$' THEN p_event->>'release' ELSE '' END;
 v_online := coalesce(p_event->>'online','true') <> 'false';
 v_fingerprint := md5(concat_ws('|',v_stage,v_code,v_page,v_browser,v_platform,v_asset,v_release,v_online));
 -- Serialize the global cap so forged anonymous reports cannot create unbounded storage.
 PERFORM pg_advisory_xact_lock(72810419);
 DELETE FROM public.app_error_logs WHERE bucket < now() - interval '30 days';
 IF (SELECT coalesce(sum(occurrences),0) FROM public.app_error_logs WHERE bucket = v_bucket) >= 120 THEN RETURN false; END IF;
 INSERT INTO public.app_error_logs(bucket,fingerprint,stage,code,page,browser,platform,asset,release,online)
 VALUES(v_bucket,v_fingerprint,v_stage,v_code,v_page,v_browser,v_platform,v_asset,v_release,v_online)
 ON CONFLICT(bucket,fingerprint) DO UPDATE SET occurrences = app_error_logs.occurrences + 1, last_seen = now();
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.report_app_error(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.report_app_error(jsonb) TO anon, authenticated;
CREATE OR REPLACE FUNCTION public.admin_list_app_errors(p_offset integer DEFAULT 0, p_code text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_result jsonb;
BEGIN
 IF NOT public.is_super_admin() THEN RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501'; END IF;
 SELECT jsonb_build_object(
 'total', (SELECT count(*) FROM public.app_error_logs WHERE bucket >= now() - interval '30 days' AND (p_code IS NULL OR code = p_code)),
 'events_24h', (SELECT coalesce(sum(occurrences),0) FROM public.app_error_logs WHERE bucket >= now() - interval '24 hours'),
 'items', coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM (
 SELECT id,stage,code,page,browser,platform,asset,release,online,occurrences,first_seen,last_seen
 FROM public.app_error_logs WHERE bucket >= now() - interval '30 days' AND (p_code IS NULL OR code = p_code)
 ORDER BY last_seen DESC,id LIMIT 50 OFFSET greatest(0,least(coalesce(p_offset,0),1000000))
 ) t), '[]'::jsonb)) INTO v_result;
 RETURN v_result;
END $$;
REVOKE ALL ON FUNCTION public.admin_list_app_errors(integer,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_app_errors(integer,text) TO authenticated;