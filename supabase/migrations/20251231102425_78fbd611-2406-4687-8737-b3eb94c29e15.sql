-- Add total_xp column to profiles for tracking user progression
ALTER TABLE public.profiles
ADD COLUMN total_xp INTEGER NOT NULL DEFAULT 0;

-- Create a trigger function to update total_xp when coins are spent (tips)
CREATE OR REPLACE FUNCTION public.update_user_xp_on_tip()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only process tip_sent transactions (when user spends coins)
  IF NEW.type = 'tip_sent' THEN
    -- Amount is negative for spending, so we use absolute value
    -- 1 coin = 5 XP
    UPDATE public.profiles
    SET total_xp = total_xp + (ABS(NEW.amount) * 5)
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger on koi_transactions
CREATE TRIGGER on_koi_transaction_update_xp
  AFTER INSERT ON public.koi_transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_user_xp_on_tip();