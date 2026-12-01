CREATE TABLE public.chat_folder_invite_grants (
  invite_id uuid NOT NULL REFERENCES public.chat_folder_invites(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('group','channel')),
  item_id text NOT NULL,
  PRIMARY KEY (invite_id, user_id, kind, item_id)
);
GRANT ALL ON public.chat_folder_invite_grants TO service_role;
ALTER TABLE public.chat_folder_invite_grants ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.accept_chat_folder_invite(p_token uuid, p_items jsonb)
 RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE inv chat_folder_invites; source chat_folders; target text; i jsonb; n int; BEGIN
 IF auth.uid() IS NULL OR p_items IS NULL OR jsonb_typeof(p_items)<>'array' OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'Select conversations'; END IF;
 SELECT * INTO inv FROM chat_folder_invites WHERE token=p_token AND revoked_at IS NULL FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Link unavailable or revoked'; END IF;
 SELECT * INTO source FROM chat_folders WHERE id=inv.folder_id FOR UPDATE;
 FOR i IN SELECT * FROM jsonb_array_elements(p_items) LOOP
 IF NOT EXISTS(SELECT 1 FROM chat_folder_invite_items fi WHERE fi.invite_id=inv.id AND fi.kind=i->>'kind' AND fi.item_id=i->>'id') OR NOT folder_item_shareable(i->>'kind',i->>'id',source.user_id) THEN RAISE EXCEPTION 'Conversation unavailable'; END IF;
 END LOOP;
 SELECT folder_id INTO target FROM chat_folder_acceptances WHERE invite_id=inv.id AND user_id=auth.uid();
 IF source.user_id=auth.uid() THEN target:=source.id; END IF;
 IF target IS NULL THEN target:=gen_random_uuid()::text; INSERT INTO chat_folders(id,user_id,name,icon,color) VALUES(target,auth.uid(),source.name,source.icon,source.color); END IF;
 INSERT INTO chat_folder_acceptances(invite_id,user_id,folder_id) VALUES(inv.id,auth.uid(),target) ON CONFLICT(invite_id,user_id) DO UPDATE SET folder_id=EXCLUDED.folder_id;
 FOR i IN SELECT * FROM jsonb_array_elements(p_items) LOOP
 n := 0;
 IF i->>'kind'='group' THEN INSERT INTO group_members(group_id,user_id,role) VALUES((i->>'id')::uuid,auth.uid(),'member') ON CONFLICT(group_id,user_id) DO NOTHING; GET DIAGNOSTICS n = ROW_COUNT;
 ELSIF i->>'kind'='channel' THEN INSERT INTO channel_subscribers(channel_id,user_id) VALUES(i->>'id',auth.uid()) ON CONFLICT(channel_id,user_id) DO NOTHING; GET DIAGNOSTICS n = ROW_COUNT; END IF;
 IF n > 0 THEN INSERT INTO chat_folder_invite_grants(invite_id,user_id,kind,item_id) VALUES(inv.id,auth.uid(),i->>'kind',i->>'id') ON CONFLICT DO NOTHING; END IF;
 INSERT INTO chat_folder_items(folder_id,kind,item_id) VALUES(target,i->>'kind',i->>'id') ON CONFLICT DO NOTHING; END LOOP; RETURN target;
 END $function$;

CREATE OR REPLACE FUNCTION public.revoke_chat_folder_invite(p_token uuid)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE inv_id uuid; BEGIN
 UPDATE chat_folder_invites i SET revoked_at=now() FROM chat_folders f WHERE i.folder_id=f.id AND f.user_id=auth.uid() AND i.token=p_token RETURNING i.id INTO inv_id;
 IF inv_id IS NULL THEN RAISE EXCEPTION 'Link unavailable'; END IF;
 DELETE FROM group_members gm USING chat_folder_invite_grants g
  WHERE g.invite_id=inv_id AND g.kind='group' AND gm.group_id::text=g.item_id AND gm.user_id=g.user_id AND gm.role='member';
 DELETE FROM channel_subscribers cs USING chat_folder_invite_grants g
  WHERE g.invite_id=inv_id AND g.kind='channel' AND cs.channel_id=g.item_id AND cs.user_id=g.user_id;
 DELETE FROM chat_folder_invite_grants WHERE invite_id=inv_id;
 END $function$;

DROP POLICY IF EXISTS series_select ON public.etok_series;
CREATE POLICY series_select ON public.etok_series FOR SELECT TO authenticated
 USING (creator_id = (select auth.uid()) OR public.etok_not_blocked(creator_id, (select auth.uid())));

REVOKE SELECT ON public.etok_hashtags FROM anon;
COMMENT ON TABLE public.etok_hashtags IS 'Public aggregate discovery data (name, view count, trending); contains no personal data.';