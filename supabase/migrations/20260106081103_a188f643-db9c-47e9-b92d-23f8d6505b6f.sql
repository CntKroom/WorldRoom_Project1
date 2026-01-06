-- Add messaging settings to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS messaging_enabled boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS message_price integer DEFAULT 50,
ADD COLUMN IF NOT EXISTS first_message_price integer DEFAULT 10,
ADD COLUMN IF NOT EXISTS first_message_discount_enabled boolean DEFAULT true;

-- Create private messages table
CREATE TABLE public.private_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  creator_id uuid NOT NULL,
  message text NOT NULL,
  amount_paid integer NOT NULL,
  is_first_message boolean NOT NULL DEFAULT false,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX idx_private_messages_creator ON public.private_messages(creator_id, created_at DESC);
CREATE INDEX idx_private_messages_sender ON public.private_messages(sender_id, creator_id);

-- Enable RLS
ALTER TABLE public.private_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Creators can view messages sent to them"
ON public.private_messages FOR SELECT
USING (auth.uid() = creator_id);

CREATE POLICY "Senders can view their own messages"
ON public.private_messages FOR SELECT
USING (auth.uid() = sender_id);

CREATE POLICY "Creators can update read status"
ON public.private_messages FOR UPDATE
USING (auth.uid() = creator_id)
WITH CHECK (auth.uid() = creator_id);

-- Function to check if first message between user and creator
CREATE OR REPLACE FUNCTION public.is_first_message(p_sender_id uuid, p_creator_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM public.private_messages
    WHERE sender_id = p_sender_id AND creator_id = p_creator_id
  )
$$;

-- Function to get message price for a user
CREATE OR REPLACE FUNCTION public.get_message_price(p_sender_id uuid, p_creator_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    CASE 
      WHEN public.is_first_message(p_sender_id, p_creator_id) 
           AND p.first_message_discount_enabled 
      THEN p.first_message_price
      ELSE p.message_price
    END
  FROM public.profiles p
  WHERE p.id = p_creator_id AND p.is_creator = true AND p.messaging_enabled = true
$$;

-- Atomic function to send paid message
CREATE OR REPLACE FUNCTION public.send_paid_message(
  p_creator_id uuid,
  p_message text
)
RETURNS TABLE(message_id uuid, amount_charged integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sender_id uuid := auth.uid();
  v_price integer;
  v_is_first boolean;
  v_sender_balance integer;
  v_new_balance integer;
  v_creator_credits integer;
  v_message_id uuid;
  v_last_message_time timestamptz;
BEGIN
  -- Validate sender
  IF v_sender_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  
  -- Cannot message yourself
  IF v_sender_id = p_creator_id THEN
    RAISE EXCEPTION 'Cannot send message to yourself';
  END IF;
  
  -- Validate message
  IF p_message IS NULL OR length(trim(p_message)) = 0 THEN
    RAISE EXCEPTION 'Message cannot be empty';
  END IF;
  
  IF length(p_message) > 1000 THEN
    RAISE EXCEPTION 'Message too long (max 1000 characters)';
  END IF;
  
  -- Rate limiting: 30 seconds between messages to same creator
  SELECT created_at INTO v_last_message_time
  FROM public.private_messages
  WHERE sender_id = v_sender_id AND creator_id = p_creator_id
  ORDER BY created_at DESC LIMIT 1;
  
  IF FOUND AND (EXTRACT(EPOCH FROM (now() - v_last_message_time)) < 30) THEN
    RAISE EXCEPTION 'Please wait before sending another message';
  END IF;
  
  -- Check if first message
  v_is_first := public.is_first_message(v_sender_id, p_creator_id);
  
  -- Get price
  v_price := public.get_message_price(v_sender_id, p_creator_id);
  
  IF v_price IS NULL THEN
    RAISE EXCEPTION 'Creator does not accept messages';
  END IF;
  
  -- Lock sender row and check balance
  SELECT koi_coins INTO v_sender_balance
  FROM public.profiles
  WHERE id = v_sender_id
  FOR UPDATE;
  
  IF v_sender_balance < v_price THEN
    RAISE EXCEPTION 'Insufficient Koi Coins balance';
  END IF;
  
  v_new_balance := v_sender_balance - v_price;
  
  -- Debit sender
  UPDATE public.profiles
  SET koi_coins = v_new_balance
  WHERE id = v_sender_id;
  
  -- Record sender transaction
  INSERT INTO public.koi_transactions (user_id, type, amount, balance_before, balance_after, metadata)
  VALUES (v_sender_id, 'tip_sent', -v_price, v_sender_balance, v_new_balance, 
          jsonb_build_object('type', 'private_message', 'creator_id', p_creator_id));
  
  -- Lock creator row and credit
  SELECT koi_credits INTO v_creator_credits
  FROM public.profiles
  WHERE id = p_creator_id AND is_creator = true
  FOR UPDATE;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Creator not found';
  END IF;
  
  -- Credit creator
  UPDATE public.profiles
  SET 
    koi_credits = koi_credits + v_price,
    total_coins_received = total_coins_received + v_price
  WHERE id = p_creator_id;
  
  -- Record creator transaction
  INSERT INTO public.koi_transactions (user_id, type, amount, balance_before, balance_after, metadata)
  VALUES (p_creator_id, 'tip_received', v_price, v_creator_credits, v_creator_credits + v_price,
          jsonb_build_object('type', 'private_message', 'from_user_id', v_sender_id));
  
  -- Insert message
  INSERT INTO public.private_messages (sender_id, creator_id, message, amount_paid, is_first_message)
  VALUES (v_sender_id, p_creator_id, p_message, v_price, v_is_first)
  RETURNING id INTO v_message_id;
  
  RETURN QUERY SELECT v_message_id, v_price;
END;
$$;