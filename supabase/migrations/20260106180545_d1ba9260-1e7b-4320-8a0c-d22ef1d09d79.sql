-- Create a trigger function to check forbidden words on message insert
CREATE OR REPLACE FUNCTION public.enforce_forbidden_words()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
  v_creator_id UUID;
  v_live_uuid UUID;
  v_has_forbidden BOOLEAN;
BEGIN
  -- Get the live UUID
  BEGIN
    v_live_uuid := NEW.live_id::uuid;
  EXCEPTION WHEN others THEN
    RETURN NEW;
  END;

  -- Get the creator_id for this live
  SELECT creator_id INTO v_creator_id
  FROM public.lives
  WHERE id = v_live_uuid;

  IF NOT FOUND OR v_creator_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Check if message contains forbidden words
  v_has_forbidden := public.check_forbidden_words(v_creator_id, NEW.message);
  
  IF v_has_forbidden THEN
    RAISE EXCEPTION 'FORBIDDEN_WORD';
  END IF;

  RETURN NEW;
END;
$$;

-- Create the trigger on live_messages
DROP TRIGGER IF EXISTS check_forbidden_words_trigger ON public.live_messages;
CREATE TRIGGER check_forbidden_words_trigger
  BEFORE INSERT ON public.live_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_forbidden_words();