-- Add is_creator_reply column to distinguish creator replies from user messages
ALTER TABLE public.private_messages 
ADD COLUMN is_creator_reply BOOLEAN NOT NULL DEFAULT false;

-- Add index for faster conversation queries
CREATE INDEX idx_private_messages_conversation 
ON public.private_messages(creator_id, sender_id, created_at DESC);

-- Create function for creator to reply (free, no coins deducted)
CREATE OR REPLACE FUNCTION public.creator_reply_message(p_sender_id uuid, p_message text)
RETURNS TABLE(message_id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_creator_id uuid := auth.uid();
  v_message_id uuid;
  v_has_conversation boolean;
BEGIN
  -- Validate creator
  IF v_creator_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  
  -- Verify user is a creator
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_creator_id AND is_creator = true) THEN
    RAISE EXCEPTION 'Not a creator';
  END IF;
  
  -- Validate message
  IF p_message IS NULL OR length(trim(p_message)) = 0 THEN
    RAISE EXCEPTION 'Message cannot be empty';
  END IF;
  
  IF length(p_message) > 1000 THEN
    RAISE EXCEPTION 'Message too long (max 1000 characters)';
  END IF;
  
  -- Check that there is an existing conversation (user has sent at least one message)
  SELECT EXISTS (
    SELECT 1 FROM public.private_messages 
    WHERE sender_id = p_sender_id AND creator_id = v_creator_id AND is_creator_reply = false
  ) INTO v_has_conversation;
  
  IF NOT v_has_conversation THEN
    RAISE EXCEPTION 'No conversation exists with this user';
  END IF;
  
  -- Insert creator reply (free, no payment)
  INSERT INTO public.private_messages (sender_id, creator_id, message, amount_paid, is_first_message, is_creator_reply, is_read)
  VALUES (p_sender_id, v_creator_id, p_message, 0, false, true, false)
  RETURNING id INTO v_message_id;
  
  RETURN QUERY SELECT v_message_id;
END;
$$;

-- Update RLS policies for private_messages to allow creator replies
-- Drop old policies first
DROP POLICY IF EXISTS "Creators can view messages sent to them" ON public.private_messages;
DROP POLICY IF EXISTS "Senders can view their own messages" ON public.private_messages;
DROP POLICY IF EXISTS "Creators can update read status" ON public.private_messages;

-- Recreate policies with support for replies
CREATE POLICY "Creators can view conversation messages" 
ON public.private_messages 
FOR SELECT 
USING (creator_id = auth.uid());

CREATE POLICY "Users can view their conversation messages" 
ON public.private_messages 
FOR SELECT 
USING (sender_id = auth.uid());

CREATE POLICY "Creators can update read status" 
ON public.private_messages 
FOR UPDATE 
USING (creator_id = auth.uid() AND is_creator_reply = false)
WITH CHECK (creator_id = auth.uid() AND is_creator_reply = false);

CREATE POLICY "Users can update read status for creator replies" 
ON public.private_messages 
FOR UPDATE 
USING (sender_id = auth.uid() AND is_creator_reply = true)
WITH CHECK (sender_id = auth.uid() AND is_creator_reply = true);

-- Grant execute on new function
GRANT EXECUTE ON FUNCTION public.creator_reply_message(uuid, text) TO authenticated;