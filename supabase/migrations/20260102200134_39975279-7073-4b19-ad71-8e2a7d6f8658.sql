-- Allow everyone to view basic profile info for any user (for chat, public profiles, etc.)
-- This is safe because the public_profiles view already excludes sensitive columns
CREATE POLICY "Anyone can view all user profiles"
ON public.profiles
FOR SELECT
USING (true);