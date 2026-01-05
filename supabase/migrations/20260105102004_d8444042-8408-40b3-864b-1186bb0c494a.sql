-- Enforce creator chat moderation rules server-side
-- 1) Block inserts when chat is disabled
-- 2) Enforce slow-chat: 1 message per user per live every 30 seconds

CREATE OR REPLACE FUNCTION public.enforce_live_chat_rules()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_chat_enabled boolean;
  v_slow_chat_enabled boolean;
  v_last_at timestamptz;
  v_wait_seconds integer;
BEGIN
  SELECT chat_enabled, slow_chat_enabled
    INTO v_chat_enabled, v_slow_chat_enabled
  FROM public.lives
  WHERE id = NEW.live_id;

  IF v_chat_enabled IS NOT DISTINCT FROM true THEN
    RAISE EXCEPTION 'CHAT_DISABLED';
  END IF;

  IF v_slow_chat_enabled IS NOT DISTINCT FROM true THEN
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

DROP TRIGGER IF EXISTS trg_enforce_live_chat_rules ON public.live_messages;
CREATE TRIGGER trg_enforce_live_chat_rules
BEFORE INSERT ON public.live_messages
FOR EACH ROW
EXECUTE FUNCTION public.enforce_live_chat_rules();

CREATE INDEX IF NOT EXISTS idx_live_messages_live_user_created_at
ON public.live_messages (live_id, user_id, created_at DESC);
