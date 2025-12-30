-- Create enum for transaction types
CREATE TYPE public.koi_transaction_type AS ENUM ('purchase', 'tip_sent', 'tip_received', 'bonus', 'refund');

-- Create transactions table for audit trail
CREATE TABLE public.koi_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type koi_transaction_type NOT NULL,
  amount INTEGER NOT NULL,
  balance_before INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on transactions
ALTER TABLE public.koi_transactions ENABLE ROW LEVEL SECURITY;

-- Users can only view their own transactions
CREATE POLICY "Users can view their own transactions"
ON public.koi_transactions
FOR SELECT
USING (auth.uid() = user_id);

-- No direct inserts/updates/deletes from client - only via functions
-- (No INSERT/UPDATE/DELETE policies = blocked by default with RLS enabled)

-- Create secure function to add coins (for purchases)
CREATE OR REPLACE FUNCTION public.add_koi_coins(
  p_user_id UUID,
  p_amount INTEGER,
  p_type koi_transaction_type DEFAULT 'purchase',
  p_metadata JSONB DEFAULT '{}'
)
RETURNS TABLE(new_balance INTEGER, transaction_id UUID)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_balance INTEGER;
  v_new_balance INTEGER;
  v_transaction_id UUID;
BEGIN
  -- Validate amount
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be positive';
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
$$;

-- Create secure function to spend coins (for tips, purchases)
CREATE OR REPLACE FUNCTION public.spend_koi_coins(
  p_user_id UUID,
  p_amount INTEGER,
  p_type koi_transaction_type DEFAULT 'tip_sent',
  p_metadata JSONB DEFAULT '{}'
)
RETURNS TABLE(new_balance INTEGER, transaction_id UUID)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_balance INTEGER;
  v_new_balance INTEGER;
  v_transaction_id UUID;
BEGIN
  -- Validate amount
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be positive';
  END IF;

  -- Lock the row to prevent race conditions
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

  -- Update balance
  UPDATE public.profiles
  SET koi_coins = v_new_balance
  WHERE id = p_user_id;

  -- Record transaction
  INSERT INTO public.koi_transactions (user_id, type, amount, balance_before, balance_after, metadata)
  VALUES (p_user_id, p_type, -p_amount, v_current_balance, v_new_balance, p_metadata)
  RETURNING id INTO v_transaction_id;

  RETURN QUERY SELECT v_new_balance, v_transaction_id;
END;
$$;

-- Drop existing UPDATE policy that allows direct koi_coins modification
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Create new UPDATE policy that prevents koi_coins modification
CREATE POLICY "Users can update their own profile except koi_coins"
ON public.profiles
FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (
  auth.uid() = id 
  AND koi_coins = (SELECT koi_coins FROM public.profiles WHERE id = auth.uid())
);

-- Enable realtime for transactions
ALTER PUBLICATION supabase_realtime ADD TABLE public.koi_transactions;