
-- Add subscription settings to profiles for creators
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS subscription_price INTEGER DEFAULT 500,
ADD COLUMN IF NOT EXISTS subscriptions_enabled BOOLEAN DEFAULT false;

-- Add cancellation tracking to subscriptions
ALTER TABLE public.creator_subscriptions
ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired'));

-- Update existing subscriptions to have proper status
UPDATE public.creator_subscriptions 
SET status = CASE 
  WHEN is_active = false THEN 'expired'
  WHEN cancelled_at IS NOT NULL THEN 'cancelled'
  ELSE 'active'
END
WHERE status IS NULL;

-- Create function to check subscription access
CREATE OR REPLACE FUNCTION public.has_active_subscription(p_subscriber_id UUID, p_creator_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.creator_subscriptions
    WHERE subscriber_id = p_subscriber_id
      AND creator_id = p_creator_id
      AND is_active = true
      AND status = 'active'
      AND (expires_at IS NULL OR expires_at > now())
  )
$$;

-- Create function to subscribe (mock payment for now)
CREATE OR REPLACE FUNCTION public.subscribe_to_creator(p_creator_id UUID)
RETURNS TABLE(subscription_id UUID, expires_at TIMESTAMP WITH TIME ZONE)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_subscriber_id UUID := auth.uid();
  v_subscription_id UUID;
  v_expires_at TIMESTAMP WITH TIME ZONE;
  v_price INTEGER;
  v_subscriptions_enabled BOOLEAN;
BEGIN
  -- Check if subscriptions are enabled for this creator
  SELECT subscription_price, subscriptions_enabled 
  INTO v_price, v_subscriptions_enabled
  FROM public.profiles
  WHERE id = p_creator_id AND is_creator = true;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Creator not found';
  END IF;
  
  IF NOT v_subscriptions_enabled THEN
    RAISE EXCEPTION 'Subscriptions not enabled for this creator';
  END IF;
  
  -- Check if already subscribed
  IF public.has_active_subscription(v_subscriber_id, p_creator_id) THEN
    RAISE EXCEPTION 'Already subscribed to this creator';
  END IF;
  
  -- Set expiration to 1 month from now
  v_expires_at := now() + interval '1 month';
  
  -- Create or update subscription
  INSERT INTO public.creator_subscriptions (subscriber_id, creator_id, started_at, expires_at, is_active, status)
  VALUES (v_subscriber_id, p_creator_id, now(), v_expires_at, true, 'active')
  ON CONFLICT (subscriber_id, creator_id) 
  DO UPDATE SET 
    started_at = now(),
    expires_at = v_expires_at,
    is_active = true,
    status = 'active',
    cancelled_at = NULL
  RETURNING id INTO v_subscription_id;
  
  RETURN QUERY SELECT v_subscription_id, v_expires_at;
END;
$$;

-- Create function to cancel subscription
CREATE OR REPLACE FUNCTION public.cancel_subscription(p_creator_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_subscriber_id UUID := auth.uid();
BEGIN
  UPDATE public.creator_subscriptions
  SET 
    cancelled_at = now(),
    status = 'cancelled'
  WHERE subscriber_id = v_subscriber_id
    AND creator_id = p_creator_id
    AND is_active = true;
  
  RETURN FOUND;
END;
$$;

-- Add unique constraint to prevent duplicate subscriptions
ALTER TABLE public.creator_subscriptions
DROP CONSTRAINT IF EXISTS unique_subscriber_creator;

ALTER TABLE public.creator_subscriptions
ADD CONSTRAINT unique_subscriber_creator UNIQUE (subscriber_id, creator_id);

-- RLS policies for subscription management
DROP POLICY IF EXISTS "Users can view their own subscriptions" ON public.creator_subscriptions;
CREATE POLICY "Users can view their own subscriptions" 
ON public.creator_subscriptions 
FOR SELECT 
USING (auth.uid() = subscriber_id OR auth.uid() = creator_id);

DROP POLICY IF EXISTS "Users can manage their subscriptions via functions" ON public.creator_subscriptions;
CREATE POLICY "Users can manage their subscriptions via functions" 
ON public.creator_subscriptions 
FOR ALL
USING (auth.uid() = subscriber_id);
