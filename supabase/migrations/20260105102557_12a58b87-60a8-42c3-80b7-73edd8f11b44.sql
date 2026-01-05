-- Fix type mismatch in chat rules enforcement + enable realtime updates for live settings

CREATE OR REPLACE FUNCTION public.enforce_live_chat_rules()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_chat_enabled boolean;
  v_slow_chat_enabled boolean;
  v_creator_id text;
  v_last_at timestamptz;
  v_wait_seconds integer;
BEGIN
  -- Get live settings and creator
  SELECT
    COALESCE(chat_enabled, true),
    COALESCE(slow_chat_enabled, false),
    creator_id::text
  INTO v_chat_enabled, v_slow_chat_enabled, v_creator_id
  FROM public.lives
  WHERE id = NEW.live_id;

  -- If live row doesn't exist, don't block inserts
  IF NOT FOUND THEN
    RETURN NEW;
  END IF;

  -- Creators are exempt from all restrictions
  IF NEW.user_id = v_creator_id THEN
    RETURN NEW;
  END IF;

  -- Block if chat is disabled
  IF v_chat_enabled = false THEN
    RAISE EXCEPTION 'CHAT_DISABLED';
  END IF;

  -- Enforce slow chat (30 seconds between messages)
  IF v_slow_chat_enabled = true THEN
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
$$;

-- Ensure UPDATE events include previous values for realtime payload.old
ALTER TABLE public.lives REPLICA IDENTITY FULL;

-- Enable realtime for live settings updates
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.lives;
EXCEPTION
  WHEN duplicate_object THEN
    NULL;
END $$;