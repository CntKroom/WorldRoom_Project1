-- Fix: Require authentication for viewing live chat messages
-- Drop the overly permissive public SELECT policy
DROP POLICY IF EXISTS "Messages are viewable by everyone" ON public.live_messages;

-- Create a new policy that requires authentication
CREATE POLICY "Authenticated users can view messages"
ON public.live_messages
FOR SELECT
TO authenticated
USING (true);