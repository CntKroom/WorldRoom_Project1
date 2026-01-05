-- Create trigger function to protect lifetime No Ads status
CREATE OR REPLACE FUNCTION public.protect_no_ads_lifetime()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- If user already has lifetime, prevent any changes to no_ads fields
  IF OLD.no_ads_lifetime = true THEN
    NEW.no_ads_lifetime := true;
    NEW.no_ads_expires_at := NULL;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger on profiles table
DROP TRIGGER IF EXISTS protect_no_ads_lifetime_trigger ON public.profiles;
CREATE TRIGGER protect_no_ads_lifetime_trigger
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_no_ads_lifetime();