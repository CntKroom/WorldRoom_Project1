-- Fix lives SELECT RLS: current SELECT policies are RESTRICTIVE which blocks public access.
-- Replace them with PERMISSIVE policies so:
-- - anyone can view lives with status live/scheduled
-- - creators can view their own lives (any status)

DROP POLICY IF EXISTS "Active lives are viewable by everyone" ON public.lives;
DROP POLICY IF EXISTS "Scheduled lives are viewable by everyone" ON public.lives;
DROP POLICY IF EXISTS "Creators can view their own lives" ON public.lives;

CREATE POLICY "Public can view live lives"
ON public.lives
FOR SELECT
TO public
USING (status = 'live'::public.live_status);

CREATE POLICY "Public can view scheduled lives"
ON public.lives
FOR SELECT
TO public
USING (status = 'scheduled'::public.live_status);

CREATE POLICY "Creators can view their own lives (all statuses)"
ON public.lives
FOR SELECT
TO public
USING (auth.uid() = creator_id);
