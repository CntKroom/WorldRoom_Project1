-- Add RLS policy to allow authenticated users to view all public profile fields
-- This is needed for the chat to display usernames of other users

CREATE POLICY "Authenticated users can view basic profile info"
ON public.profiles
FOR SELECT
USING (
  auth.uid() IS NOT NULL
);

-- Note: This policy allows authenticated users to see all profiles
-- The public_profiles view already filters out sensitive fields like koi_coins, date_of_birth, etc.