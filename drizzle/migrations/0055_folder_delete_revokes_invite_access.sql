CREATE OR REPLACE FUNCTION public.delete_chat_folder(p_id text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ BEGIN
 PERFORM 1 FROM chat_folders WHERE id=p_id AND user_id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Folder unavailable'; END IF;
 DELETE FROM group_members gm USING chat_folder_invite_grants g JOIN chat_folder_invites i ON i.id=g.invite_id
  WHERE i.folder_id=p_id AND g.kind='group' AND gm.group_id::text=g.item_id AND gm.user_id=g.user_id AND gm.role='member';
 DELETE FROM channel_subscribers cs USING chat_folder_invite_grants g JOIN chat_folder_invites i ON i.id=g.invite_id
  WHERE i.folder_id=p_id AND g.kind='channel' AND cs.channel_id=g.item_id AND cs.user_id=g.user_id;
 DELETE FROM chat_folders WHERE id=p_id AND user_id=auth.uid();
 END $function$;