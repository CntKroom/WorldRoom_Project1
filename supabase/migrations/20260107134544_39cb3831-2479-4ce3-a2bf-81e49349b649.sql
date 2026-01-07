
-- Update the withdrawal function with correct conversion rate (1 credit = 0.05€)
CREATE OR REPLACE FUNCTION public.request_withdrawal(p_amount_credits INTEGER)
RETURNS TABLE(withdrawal_id UUID, amount_euros NUMERIC)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_creator_id UUID := auth.uid();
  v_current_credits INTEGER;
  v_euros NUMERIC(10,2);
  v_withdrawal_id UUID;
  v_has_legal BOOLEAN;
  v_has_bank BOOLEAN;
  v_min_credits INTEGER := 1000; -- 50€ minimum (1000 * 0.05 = 50€)
  v_pending_count INTEGER;
BEGIN
  -- Validate amount
  IF p_amount_credits < v_min_credits THEN
    RAISE EXCEPTION 'Minimum withdrawal is 1000 credits (50€)';
  END IF;

  -- Check if creator has legal info
  SELECT EXISTS(SELECT 1 FROM creator_legal_info WHERE creator_id = v_creator_id AND is_verified = true)
  INTO v_has_legal;
  
  IF NOT v_has_legal THEN
    RAISE EXCEPTION 'Legal information not verified';
  END IF;

  -- Check if creator has bank info
  SELECT EXISTS(SELECT 1 FROM creator_bank_info WHERE creator_id = v_creator_id AND is_verified = true)
  INTO v_has_bank;
  
  IF NOT v_has_bank THEN
    RAISE EXCEPTION 'Bank information not verified';
  END IF;

  -- Check for pending withdrawals
  SELECT COUNT(*) INTO v_pending_count
  FROM withdrawal_requests
  WHERE creator_id = v_creator_id AND status = 'pending';
  
  IF v_pending_count > 0 THEN
    RAISE EXCEPTION 'You already have a pending withdrawal request';
  END IF;

  -- Lock and check balance
  SELECT koi_credits INTO v_current_credits
  FROM profiles
  WHERE id = v_creator_id AND is_creator = true
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Creator not found';
  END IF;

  IF v_current_credits < p_amount_credits THEN
    RAISE EXCEPTION 'Insufficient balance';
  END IF;

  -- Calculate euros (1 credit = 0.05€)
  v_euros := p_amount_credits * 0.05;

  -- Deduct credits immediately
  UPDATE profiles
  SET koi_credits = koi_credits - p_amount_credits
  WHERE id = v_creator_id;

  -- Create withdrawal request
  INSERT INTO withdrawal_requests (creator_id, amount_credits, amount_euros, status)
  VALUES (v_creator_id, p_amount_credits, v_euros, 'pending')
  RETURNING id INTO v_withdrawal_id;

  RETURN QUERY SELECT v_withdrawal_id, v_euros;
END;
$$;
