-- Update the enforce_live_chat_rules function to also check for muted users
CREATE OR REPLACE FUNCTION public.enforce_live_chat_rules()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE
  v_chat_enabled boolean;
  v_slow_chat_enabled boolean;
  v_creator_id uuid;
  v_live_uuid uuid;
  v_last_at timestamptz;
  v_wait_seconds integer;
  v_is_muted boolean;
  v_is_moderator boolean;
BEGIN
  -- live_messages.live_id is currently TEXT; cast to UUID for joins with lives
  BEGIN
    v_live_uuid := NEW.live_id::uuid;
  EXCEPTION WHEN others THEN
    -- If invalid UUID, don't block inserts (avoids breaking chat)
    RETURN NEW;
  END;

  -- Get live settings and creator
  SELECT
    COALESCE(chat_enabled, true),
    COALESCE(slow_chat_enabled, false),
    creator_id
  INTO v_chat_enabled, v_slow_chat_enabled, v_creator_id
  FROM public.lives
  WHERE id = v_live_uuid;

  -- If live row doesn't exist, don't block inserts
  IF NOT FOUND THEN
    RETURN NEW;
  END IF;

  -- Creators are exempt from all restrictions
  IF v_creator_id IS NOT NULL AND NEW.user_id = v_creator_id THEN
    RETURN NEW;
  END IF;

  -- Check if user is a moderator (exempt from slow chat but not mute)
  SELECT public.is_moderator(NEW.user_id, v_creator_id) INTO v_is_moderator;

  -- Check if user is muted in this live
  SELECT public.is_muted_in_live(NEW.user_id, v_live_uuid) INTO v_is_muted;
  
  IF v_is_muted THEN
    RAISE EXCEPTION 'USER_MUTED';
  END IF;

  -- Block if chat is disabled
  IF v_chat_enabled = false THEN
    RAISE EXCEPTION 'CHAT_DISABLED';
  END IF;

  -- Enforce slow chat (30 seconds between messages) - moderators are exempt
  IF v_slow_chat_enabled = true AND NOT v_is_moderator THEN
    SELECT created_at
      INTO v_last_at
    FROM public.live_messages
    WHERE live_id = NEW.live_id
      AND user_id = NEW.user_id
    ORDER BY created_at DESC
    LIMIT 1;

    IF v_last_at IS NOT NULL AND (now() - v_last_at) < interval '30 seconds' THEN
      v_wait_seconds := GREATEST(
        1,
        CEIL(EXTRACT(EPOCH FROM (interval '30 seconds' - (now() - v_last_at))))::int
      );
      RAISE EXCEPTION 'SLOW_CHAT_WAIT:%', v_wait_seconds;
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;