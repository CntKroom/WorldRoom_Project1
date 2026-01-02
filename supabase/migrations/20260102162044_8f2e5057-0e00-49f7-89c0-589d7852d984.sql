-- Fix the security definer view issue by using SECURITY INVOKER
DROP VIEW IF EXISTS public.public_profiles;

CREATE VIEW public.public_profiles 
WITH (security_invoker = true)
AS
SELECT 
  id,
  username,
  avatar_url,
  cover_photo_url,
  is_creator,
  creator_bio,
  creator_description,
  creator_tags,
  creator_activated_at,
  created_at
FROM public.profiles;

-- Grant access to the view
GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- Drop the redundant/overlapping policies and keep only what we need
DROP POLICY IF EXISTS "Authenticated users can view public profile data" ON public.profiles;

-- Drop the unused function
DROP FUNCTION IF EXISTS public.get_public_profile_columns(public.profiles);

-- Create a single policy for authenticated users to view creator profiles (not their own - that's covered by the first policy)
CREATE POLICY "Authenticated users can view creator profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (is_creator = true);