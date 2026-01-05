-- Drop the overly permissive policy that exposes all profile data
DROP POLICY IF EXISTS "Anyone can view basic profile data" ON public.profiles;

-- Drop redundant policies that might conflict
DROP POLICY IF EXISTS "Anonymous users can view creator profiles" ON public.profiles;
DROP POLICY IF EXISTS "Authenticated users can view creator profiles" ON public.profiles;

-- Ensure users can still view their own full profile (may already exist)
-- This allows users to see all their own data including sensitive fields
DROP POLICY IF EXISTS "Users can view their own full profile" ON public.profiles;
CREATE POLICY "Users can view their own full profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = id);

-- Allow authenticated users to view creator profiles (for creator pages, search results)
-- This is needed because the app queries profiles table directly for creator data
CREATE POLICY "Authenticated users can view creator profiles"
ON public.profiles
FOR SELECT
USING (auth.uid() IS NOT NULL AND is_creator = true);

-- The public_profiles view (which excludes sensitive columns) remains accessible
-- for unauthenticated access to public profile data