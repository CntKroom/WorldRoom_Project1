-- Create enum for live status
CREATE TYPE public.live_status AS ENUM ('preparing', 'live', 'ended');

-- Create enum for live type
CREATE TYPE public.live_type AS ENUM ('video', 'audio');

-- Create lives table
CREATE TABLE public.lives (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  type live_type NOT NULL DEFAULT 'video',
  tags TEXT[] DEFAULT '{}',
  status live_status NOT NULL DEFAULT 'preparing',
  chat_enabled BOOLEAN NOT NULL DEFAULT true,
  slow_chat_enabled BOOLEAN NOT NULL DEFAULT false,
  mute_by_default BOOLEAN NOT NULL DEFAULT true,
  video_enabled BOOLEAN NOT NULL DEFAULT true,
  audio_enabled BOOLEAN NOT NULL DEFAULT true,
  viewer_count INTEGER NOT NULL DEFAULT 0,
  peak_viewers INTEGER NOT NULL DEFAULT 0,
  total_coins_received INTEGER NOT NULL DEFAULT 0,
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  duration_seconds INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for active lives
CREATE INDEX idx_lives_status ON public.lives(status) WHERE status = 'live';
CREATE INDEX idx_lives_creator ON public.lives(creator_id);

-- Enable RLS
ALTER TABLE public.lives ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view active lives
CREATE POLICY "Active lives are viewable by everyone"
ON public.lives
FOR SELECT
USING (status = 'live');

-- Policy: Creators can view their own lives (all statuses)
CREATE POLICY "Creators can view their own lives"
ON public.lives
FOR SELECT
USING (auth.uid() = creator_id);

-- Policy: Creators can insert their own lives
CREATE POLICY "Creators can create lives"
ON public.lives
FOR INSERT
WITH CHECK (
  auth.uid() = creator_id 
  AND EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND is_creator = true
  )
);

-- Policy: Creators can update their own lives
CREATE POLICY "Creators can update their own lives"
ON public.lives
FOR UPDATE
USING (auth.uid() = creator_id)
WITH CHECK (auth.uid() = creator_id);

-- Create function to check if creator has active live
CREATE OR REPLACE FUNCTION public.has_active_live(p_creator_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.lives
    WHERE creator_id = p_creator_id
    AND status IN ('preparing', 'live')
  );
$$;

-- Create function to start a live
CREATE OR REPLACE FUNCTION public.start_live(p_live_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_creator_id UUID;
BEGIN
  -- Get creator_id and verify ownership
  SELECT creator_id INTO v_creator_id
  FROM public.lives
  WHERE id = p_live_id AND status = 'preparing'
  FOR UPDATE;
  
  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;
  
  IF v_creator_id != auth.uid() THEN
    RETURN FALSE;
  END IF;
  
  -- Update live status
  UPDATE public.lives
  SET status = 'live', started_at = now()
  WHERE id = p_live_id;
  
  RETURN TRUE;
END;
$$;

-- Create function to end a live
CREATE OR REPLACE FUNCTION public.end_live(p_live_id UUID)
RETURNS TABLE(duration INTEGER, viewers INTEGER, coins INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_creator_id UUID;
  v_started_at TIMESTAMP WITH TIME ZONE;
  v_duration INTEGER;
  v_peak_viewers INTEGER;
  v_total_coins INTEGER;
BEGIN
  -- Get live info and verify ownership
  SELECT l.creator_id, l.started_at, l.peak_viewers, l.total_coins_received 
  INTO v_creator_id, v_started_at, v_peak_viewers, v_total_coins
  FROM public.lives l
  WHERE l.id = p_live_id AND l.status = 'live'
  FOR UPDATE;
  
  IF NOT FOUND THEN
    RETURN;
  END IF;
  
  IF v_creator_id != auth.uid() THEN
    RETURN;
  END IF;
  
  -- Calculate duration
  v_duration := EXTRACT(EPOCH FROM (now() - v_started_at))::INTEGER;
  
  -- Update live status
  UPDATE public.lives
  SET 
    status = 'ended', 
    ended_at = now(),
    duration_seconds = v_duration
  WHERE id = p_live_id;
  
  RETURN QUERY SELECT v_duration, v_peak_viewers, v_total_coins;
END;
$$;

-- Enable realtime for lives table
ALTER PUBLICATION supabase_realtime ADD TABLE public.lives;