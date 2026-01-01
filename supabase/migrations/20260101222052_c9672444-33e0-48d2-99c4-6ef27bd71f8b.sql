-- Table to track unique viewers per live session
CREATE TABLE public.live_viewers (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    live_id UUID NOT NULL REFERENCES public.lives(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    session_id TEXT NOT NULL,
    device_type TEXT DEFAULT 'desktop',
    joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    left_at TIMESTAMP WITH TIME ZONE,
    duration_seconds INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create unique constraint on live_id + session_id to prevent duplicates
CREATE UNIQUE INDEX live_viewers_live_session_unique ON public.live_viewers(live_id, session_id);

-- Enable RLS
ALTER TABLE public.live_viewers ENABLE ROW LEVEL SECURITY;

-- Policies for live_viewers
CREATE POLICY "Creators can view their own live viewers"
ON public.live_viewers
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.lives
        WHERE lives.id = live_viewers.live_id
        AND lives.creator_id = auth.uid()
    )
);

CREATE POLICY "Anyone can insert viewer records"
ON public.live_viewers
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can update their own viewer record"
ON public.live_viewers
FOR UPDATE
USING (
    (user_id = auth.uid()) OR 
    (user_id IS NULL AND session_id IS NOT NULL)
);

-- Table to store live summary data (calculated when live ends)
CREATE TABLE public.live_summaries (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    live_id UUID NOT NULL UNIQUE REFERENCES public.lives(id) ON DELETE CASCADE,
    creator_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Basic info
    title TEXT NOT NULL,
    description TEXT,
    live_type TEXT NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE,
    ended_at TIMESTAMP WITH TIME ZONE,
    duration_seconds INTEGER DEFAULT 0,
    
    -- Audience stats
    unique_viewers INTEGER DEFAULT 0,
    peak_viewers INTEGER DEFAULT 0,
    avg_watch_time_seconds INTEGER DEFAULT 0,
    mobile_viewers INTEGER DEFAULT 0,
    tablet_viewers INTEGER DEFAULT 0,
    desktop_viewers INTEGER DEFAULT 0,
    
    -- Donation stats
    total_coins_received INTEGER DEFAULT 0,
    total_credits_earned INTEGER DEFAULT 0,
    total_donations_count INTEGER DEFAULT 0,
    biggest_donation INTEGER DEFAULT 0,
    top_donors JSONB DEFAULT '[]'::jsonb,
    
    -- Engagement stats
    total_messages INTEGER DEFAULT 0,
    unique_chatters INTEGER DEFAULT 0,
    peak_activity_timestamps JSONB DEFAULT '[]'::jsonb,
    
    -- Creator progression
    xp_before INTEGER DEFAULT 0,
    xp_after INTEGER DEFAULT 0,
    level_before INTEGER DEFAULT 0,
    level_after INTEGER DEFAULT 0,
    new_followers INTEGER DEFAULT 0,
    
    -- Insights
    engagement_score TEXT DEFAULT 'normal',
    generosity_score TEXT DEFAULT 'normal',
    recommendations JSONB DEFAULT '[]'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.live_summaries ENABLE ROW LEVEL SECURITY;

-- Only creators can view their own summaries
CREATE POLICY "Creators can view their own summaries"
ON public.live_summaries
FOR SELECT
USING (creator_id = auth.uid());

-- Only system can insert (via edge function)
CREATE POLICY "System can insert summaries"
ON public.live_summaries
FOR INSERT
WITH CHECK (creator_id = auth.uid());

-- Enable realtime for live_viewers
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_viewers;