-- Fix: Restrict access to muted users list to creators, moderators, and the muted user themselves
-- Drop the overly permissive public SELECT policy
DROP POLICY IF EXISTS "Anyone can view muted users" ON public.live_muted_users;

-- Policy 1: Creators can view muted users in their own lives
CREATE POLICY "Creators can view muted users in their lives"
ON public.live_muted_users
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.lives
    WHERE id = live_id AND creator_id = auth.uid()
  )
);

-- Policy 2: Moderators can view muted users in lives they moderate
CREATE POLICY "Moderators can view muted users"
ON public.live_muted_users
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.lives l
    JOIN public.creator_moderators cm ON cm.creator_id = l.creator_id
    WHERE l.id = live_id AND cm.user_id = auth.uid()
  )
);

-- Policy 3: Users can view their own mute status
CREATE POLICY "Users can view their own mute status"
ON public.live_muted_users
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);