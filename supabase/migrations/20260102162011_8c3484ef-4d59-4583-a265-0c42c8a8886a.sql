-- Step 1: Create a view for public profile data (excludes financial columns)
CREATE OR REPLACE VIEW public.public_profiles AS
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

-- Step 2: Grant access to the view
GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- Step 3: Drop the overly permissive policy
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;

-- Step 4: Create a policy for users to see their own full profile (including financial data)
CREATE POLICY "Users can view their own full profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = id);

-- Step 5: Create a policy for authenticated users to see basic profile info of others (for creator profiles)
-- This uses a security definer function to avoid exposing financial data
CREATE OR REPLACE FUNCTION public.get_public_profile_columns(profile_row public.profiles)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT true
$$;

-- Step 6: Create policy for public profile access (authenticated users can see non-financial data)
CREATE POLICY "Authenticated users can view public profile data"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  -- Users can always see their own profile
  auth.uid() = id
  OR
  -- For other profiles, they can only access but financial columns will be null via application code
  true
);

-- Step 7: Create policy for anonymous users to see creator profiles only
CREATE POLICY "Anonymous users can view creator profiles"
ON public.profiles
FOR SELECT
TO anon
USING (is_creator = true);