-- Add total_coins_received column to track cumulative tips for creators
ALTER TABLE public.profiles 
ADD COLUMN total_coins_received INTEGER NOT NULL DEFAULT 0;

-- Create trigger function to update creator's total_coins_received when they receive tips
CREATE OR REPLACE FUNCTION public.update_creator_coins_received()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_creator_id UUID;
BEGIN
  -- Only process tip_received transactions (positive amounts for creators)
  IF NEW.type = 'tip_received' THEN
    -- Get the creator_id from metadata
    v_creator_id := (NEW.metadata->>'creator_id')::UUID;
    
    IF v_creator_id IS NOT NULL THEN
      -- Update the creator's total_coins_received
      UPDATE public.profiles
      SET total_coins_received = total_coins_received + NEW.amount
      WHERE id = v_creator_id AND is_creator = true;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger on koi_transactions table
CREATE TRIGGER on_tip_received_update_creator
AFTER INSERT ON public.koi_transactions
FOR EACH ROW
EXECUTE FUNCTION public.update_creator_coins_received();

-- Add index for performance on creator queries
CREATE INDEX idx_profiles_creator_coins ON public.profiles(is_creator, total_coins_received) WHERE is_creator = true;