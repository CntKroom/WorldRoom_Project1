-- Create tip notes table
CREATE TABLE public.tip_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  live_id UUID NOT NULL REFERENCES public.lives(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  creator_id UUID NOT NULL,
  amount INTEGER NOT NULL,
  message TEXT NOT NULL,
  is_private BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add tip note price settings to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS tip_notes_enabled BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS tip_note_public_price INTEGER DEFAULT 50,
  ADD COLUMN IF NOT EXISTS tip_note_private_price INTEGER DEFAULT 100;

-- Enable RLS
ALTER TABLE public.tip_notes ENABLE ROW LEVEL SECURITY;

-- Policies for tip_notes
-- Everyone can view public tip notes for a live
CREATE POLICY "Public tip notes visible to everyone"
ON public.tip_notes FOR SELECT
USING (is_private = false);

-- Creators can view all tip notes (including private) for their lives
CREATE POLICY "Creators can view all their tip notes"
ON public.tip_notes FOR SELECT
USING (creator_id = auth.uid());

-- Senders can view their own tip notes
CREATE POLICY "Senders can view their own tip notes"
ON public.tip_notes FOR SELECT
USING (sender_id = auth.uid());

-- Authenticated users can insert tip notes
CREATE POLICY "Users can send tip notes"
ON public.tip_notes FOR INSERT
WITH CHECK (auth.uid() = sender_id);

-- Enable realtime for tip_notes
ALTER PUBLICATION supabase_realtime ADD TABLE public.tip_notes;