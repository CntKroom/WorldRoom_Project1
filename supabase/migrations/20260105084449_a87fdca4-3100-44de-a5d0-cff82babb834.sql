-- Drop the overly permissive INSERT policy
DROP POLICY IF EXISTS "Anyone can insert viewer records" ON public.live_viewers;

-- Create a more restrictive INSERT policy that:
-- 1. Validates user_id matches auth.uid() OR is NULL (for anonymous viewers)
-- 2. Validates the live exists and is currently active
CREATE POLICY "Can insert viewer record for active lives"
ON public.live_viewers
FOR INSERT
WITH CHECK (
  -- User_id must match authenticated user or be NULL for anonymous
  (user_id IS NULL OR user_id = auth.uid())
  AND
  -- Live must exist and be in 'live' status
  EXISTS (
    SELECT 1 FROM lives 
    WHERE lives.id = live_id 
    AND lives.status = 'live'
  )
);