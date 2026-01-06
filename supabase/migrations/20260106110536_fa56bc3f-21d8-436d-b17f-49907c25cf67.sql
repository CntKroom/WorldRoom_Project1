CREATE OR REPLACE FUNCTION public.send_paid_message(p_creator_id uuid, p_message text)
 RETURNS TABLE(message_id uuid, amount_charged integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_sender_id uuid := auth.uid();
  v_price integer;
  v_is_first boolean;
  v_sender_balance integer;
  v_new_balance integer;
  v_creator_credits integer;
  v_message_id uuid;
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
$function$;