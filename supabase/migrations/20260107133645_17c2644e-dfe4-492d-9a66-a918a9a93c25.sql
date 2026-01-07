
-- Table for creator legal information
CREATE TABLE public.creator_legal_info (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  country TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('individual', 'self_employed', 'company')),
  tax_number TEXT,
  is_verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table for creator bank information (sensitive data)
CREATE TABLE public.creator_bank_info (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  account_holder_name TEXT NOT NULL,
  iban_encrypted TEXT NOT NULL,
  iban_last4 TEXT NOT NULL,
  bic_swift TEXT NOT NULL,
  bank_country TEXT NOT NULL,
  is_verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table for withdrawal requests
CREATE TABLE public.withdrawal_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount_credits INTEGER NOT NULL CHECK (amount_credits > 0),
  amount_euros NUMERIC(10,2) NOT NULL CHECK (amount_euros > 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'rejected', 'cancelled')),
  rejection_reason TEXT,
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.creator_legal_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_bank_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;

-- RLS policies for creator_legal_info
CREATE POLICY "Creators can view their own legal info"
  ON public.creator_legal_info FOR SELECT
  USING (auth.uid() = creator_id);

CREATE POLICY "Creators can insert their own legal info"
  ON public.creator_legal_info FOR INSERT
  WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update their own legal info"
  ON public.creator_legal_info FOR UPDATE
  USING (auth.uid() = creator_id);

-- RLS policies for creator_bank_info
CREATE POLICY "Creators can view their own bank info"
  ON public.creator_bank_info FOR SELECT
  USING (auth.uid() = creator_id);

CREATE POLICY "Creators can insert their own bank info"
  ON public.creator_bank_info FOR INSERT
  WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update their own bank info"
  ON public.creator_bank_info FOR UPDATE
  USING (auth.uid() = creator_id);

-- RLS policies for withdrawal_requests
CREATE POLICY "Creators can view their own withdrawals"
  ON public.withdrawal_requests FOR SELECT
  USING (auth.uid() = creator_id);

CREATE POLICY "Creators can insert their own withdrawals"
  ON public.withdrawal_requests FOR INSERT
  WITH CHECK (auth.uid() = creator_id);

-- Triggers for updated_at
CREATE TRIGGER update_creator_legal_info_updated_at
  BEFORE UPDATE ON public.creator_legal_info
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_creator_bank_info_updated_at
  BEFORE UPDATE ON public.creator_bank_info
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to request withdrawal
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
  v_min_credits INTEGER := 5000; -- 50€ minimum (100 credits = 1€)
  v_pending_count INTEGER;
BEGIN
  -- Validate amount
  IF p_amount_credits < v_min_credits THEN
    RAISE EXCEPTION 'Minimum withdrawal is 5000 credits (50€)';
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

  -- Calculate euros (100 credits = 1€)
  v_euros := p_amount_credits / 100.0;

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
