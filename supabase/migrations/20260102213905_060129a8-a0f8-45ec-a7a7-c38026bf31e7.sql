-- Add RLS policy to allow anyone to view public profile data (username, avatar, bio, xp)
-- This enables the public_profiles view to work for everyone
CREATE POLICY "Anyone can view basic profile data"
ON public.profiles
FOR SELECT
USING (true);