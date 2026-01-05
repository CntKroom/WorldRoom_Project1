-- Create table for technical issue feedback from creators after lives
CREATE TABLE public.live_technical_feedback (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  live_id UUID NOT NULL REFERENCES public.lives(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL,
  problem_type TEXT NOT NULL CHECK (problem_type IN ('video', 'audio', 'latency', 'disconnection', 'chat', 'other')),
  description TEXT,
  timing TEXT CHECK (timing IS NULL OR timing IN ('start', 'during', 'end')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT description_max_length CHECK (description IS NULL OR length(description) <= 500),
  UNIQUE(live_id) -- Only one feedback per live
);

-- Enable RLS
ALTER TABLE public.live_technical_feedback ENABLE ROW LEVEL SECURITY;

-- Creators can insert their own feedback
CREATE POLICY "Creators can insert their own feedback"
ON public.live_technical_feedback
FOR INSERT
WITH CHECK (
  auth.uid() = creator_id AND
  EXISTS (
    SELECT 1 FROM lives WHERE lives.id = live_id AND lives.creator_id = auth.uid()
  )
);

-- Creators can view their own feedback
CREATE POLICY "Creators can view their own feedback"
ON public.live_technical_feedback
FOR SELECT
USING (auth.uid() = creator_id);

-- Add index for faster lookups
CREATE INDEX idx_live_technical_feedback_live_id ON public.live_technical_feedback(live_id);
CREATE INDEX idx_live_technical_feedback_creator_id ON public.live_technical_feedback(creator_id);