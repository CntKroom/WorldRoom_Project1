-- Create index for efficient querying of scheduled lives
CREATE INDEX IF NOT EXISTS idx_lives_scheduled ON public.lives (creator_id, status, scheduled_at) 
WHERE status = 'scheduled';

-- Add RLS policy for scheduled lives to be viewable by everyone
CREATE POLICY "Scheduled lives are viewable by everyone" 
ON public.lives 
FOR SELECT 
USING (status = 'scheduled');