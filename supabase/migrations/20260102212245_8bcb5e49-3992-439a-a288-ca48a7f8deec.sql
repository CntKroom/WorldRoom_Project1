-- Add server-side rate limiting to spend_koi_coins function
CREATE OR REPLACE FUNCTION public.spend_koi_coins(p_user_id uuid, p_amount integer, p_type koi_transaction_type DEFAULT 'tip_sent'::koi_transaction_type, p_metadata jsonb DEFAULT '{}'::jsonb)
 RETURNS TABLE(new_balance integer, transaction_id uuid)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_current_balance INTEGER;
  v_new_balance INTEGER;
  v_transaction_id UUID;
  v_creator_id UUID;
  v_creator_credits INTEGER;
  v_last_tx_time TIMESTAMPTZ;
BEGIN
  -- SECURITY: Verify the authenticated user matches the target user
  IF p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized: Cannot spend another user''s coins';
  END IF;

  -- Validate amount
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be positive';
  END IF;

  -- RATE LIMITING: Check time since last transaction (500ms minimum)
  SELECT created_at INTO v_last_tx_time
  FROM public.koi_transactions
  WHERE user_id = p_user_id AND type = 'tip_sent'
  ORDER BY created_at DESC LIMIT 1;

  IF FOUND AND (EXTRACT(EPOCH FROM (now() - v_last_tx_time)) < 0.5) THEN
    RAISE EXCEPTION 'Rate limit: please wait before sending another donation';
  END IF;

  -- Lock the user row to prevent race conditions
  SELECT koi_coins INTO v_current_balance
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  -- Check sufficient balance
  IF v_current_balance < p_amount THEN
    RAISE EXCEPTION 'Insufficient balance';
  END IF;

  v_new_balance := v_current_balance - p_amount;

  -- Update user balance
  UPDATE public.profiles
  SET koi_coins = v_new_balance
  WHERE id = p_user_id;

  -- Record user transaction (tip_sent)
  INSERT INTO public.koi_transactions (user_id, type, amount, balance_before, balance_after, metadata)
  VALUES (p_user_id, p_type, -p_amount, v_current_balance, v_new_balance, p_metadata)
  RETURNING id INTO v_transaction_id;

  -- If this is a tip, credit the creator with Koi Credits
  IF p_type = 'tip_sent' THEN
    v_creator_id := (p_metadata->>'creator_id')::UUID;
    
    IF v_creator_id IS NOT NULL THEN
      -- Lock creator row and get current credits
      SELECT koi_credits INTO v_creator_credits
      FROM public.profiles
      WHERE id = v_creator_id AND is_creator = true
      FOR UPDATE;
      
      IF FOUND THEN
        -- Update creator's koi_credits and total_coins_received
        UPDATE public.profiles
        SET 
          koi_credits = koi_credits + p_amount,
          total_coins_received = total_coins_received + p_amount
        WHERE id = v_creator_id;
        
        -- Record creator transaction (tip_received) for audit trail
        INSERT INTO public.koi_transactions (user_id, type, amount, balance_before, balance_after, metadata)
        VALUES (
          v_creator_id, 
          'tip_received', 
          p_amount, 
          v_creator_credits, 
          v_creator_credits + p_amount,
          jsonb_build_object('from_user_id', p_user_id, 'original_transaction_id', v_transaction_id)
        );
      END IF;
    END IF;
  END IF;

  RETURN QUERY SELECT v_new_balance, v_transaction_id;
END;
$function$;

-- Add server-side rate limiting to add_koi_coins function
CREATE OR REPLACE FUNCTION public.add_koi_coins(p_user_id uuid, p_amount integer, p_type koi_transaction_type DEFAULT 'purchase'::koi_transaction_type, p_metadata jsonb DEFAULT '{}'::jsonb)
 RETURNS TABLE(new_balance integer, transaction_id uuid)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_current_balance INTEGER;
  v_new_balance INTEGER;
  v_transaction_id UUID;
  v_last_tx_time TIMESTAMPTZ;
BEGIN
  -- SECURITY: Verify the authenticated user matches the target user
  IF p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized: Cannot modify another user''s coins';
  END IF;

  -- Validate amount
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be positive';
  END IF;

  -- RATE LIMITING: Check time since last purchase transaction (500ms minimum)
  SELECT created_at INTO v_last_tx_time
  FROM public.koi_transactions
  WHERE user_id = p_user_id AND type = 'purchase'
  ORDER BY created_at DESC LIMIT 1;

  IF FOUND AND (EXTRACT(EPOCH FROM (now() - v_last_tx_time)) < 0.5) THEN
    RAISE EXCEPTION 'Rate limit: please wait before making another purchase';
  END IF;

  -- Lock the row to prevent race conditions
  SELECT koi_coins INTO v_current_balance
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  v_new_balance := v_current_balance + p_amount;

  -- Update balance
  UPDATE public.profiles
  SET koi_coins = v_new_balance
  WHERE id = p_user_id;

  -- Record transaction
  INSERT INTO public.koi_transactions (user_id, type, amount, balance_before, balance_after, metadata)
  VALUES (p_user_id, p_type, p_amount, v_current_balance, v_new_balance, p_metadata)
  RETURNING id INTO v_transaction_id;

  RETURN QUERY SELECT v_new_balance, v_transaction_id;
END;
$function$;