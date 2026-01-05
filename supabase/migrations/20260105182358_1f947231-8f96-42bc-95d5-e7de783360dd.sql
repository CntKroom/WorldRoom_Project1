
-- Fix security definer view by using security_invoker
DROP VIEW IF EXISTS public.public_profiles;

CREATE VIEW public.public_profiles 
WITH (security_invoker = true)
AS
SELECT 
  id,
  username,
  avatar_url,
  bio,
  is_creator,
  creator_bio,
  creator_description,
  creator_tags,
  cover_photo_url,
  creator_activated_at,
  total_xp,
  created_at,
  subscription_price,
  subscriptions_enabled
FROM public.profiles;

-- Grant access to the view
GRANT SELECT ON public.public_profiles TO anon, authenticated;
