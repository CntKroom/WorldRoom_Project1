-- Ensure Row Level Security is enabled
ALTER TABLE public.live_viewers ENABLE ROW LEVEL SECURITY;

-- Allow a signed-in viewer to read back their own viewer row (required for INSERT ... RETURNING)
DROP POLICY IF EXISTS "View own live viewer record" ON public.live_viewers;
CREATE POLICY "View own live viewer record"
ON public.live_viewers
FOR SELECT
USING (user_id = auth.uid());

-- Optional: allow anonymous viewer records (user_id is null) to be read only by creators via existing policy.
-- (No changes needed there.)
