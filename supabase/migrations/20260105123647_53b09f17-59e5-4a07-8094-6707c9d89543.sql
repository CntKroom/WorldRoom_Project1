-- Create table for creator moderators
CREATE TABLE public.creator_moderators (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    granted_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    granted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (creator_id, user_id)
);

-- Enable RLS
ALTER TABLE public.creator_moderators ENABLE ROW LEVEL SECURITY;

-- Creators can view their own moderators
CREATE POLICY "Creators can view their moderators"
ON public.creator_moderators
FOR SELECT
USING (auth.uid() = creator_id);

-- Users can see if they are a moderator for a creator
CREATE POLICY "Users can view their moderator status"
ON public.creator_moderators
FOR SELECT
USING (auth.uid() = user_id);

-- Only creators can add moderators for themselves
CREATE POLICY "Creators can add moderators"
ON public.creator_moderators
FOR INSERT
WITH CHECK (
    auth.uid() = creator_id 
    AND auth.uid() = granted_by
    AND EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND is_creator = true
    )
);

-- Only creators can remove their own moderators
CREATE POLICY "Creators can remove moderators"
ON public.creator_moderators
FOR DELETE
USING (auth.uid() = creator_id);

-- Create table for muted users per live
CREATE TABLE public.live_muted_users (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    live_id UUID NOT NULL REFERENCES public.lives(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    muted_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    muted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (live_id, user_id)
);

-- Enable RLS
ALTER TABLE public.live_muted_users ENABLE ROW LEVEL SECURITY;

-- Anyone can see muted status for a live
CREATE POLICY "Anyone can view muted users"
ON public.live_muted_users
FOR SELECT
USING (true);

-- Creators and moderators can mute users
CREATE POLICY "Creators and moderators can mute users"
ON public.live_muted_users
FOR INSERT
WITH CHECK (
    auth.uid() = muted_by
    AND (
        -- Creator of the live
        EXISTS (
            SELECT 1 FROM public.lives 
            WHERE id = live_id AND creator_id = auth.uid()
        )
        OR
        -- Moderator of the creator
        EXISTS (
            SELECT 1 FROM public.lives l
            JOIN public.creator_moderators cm ON cm.creator_id = l.creator_id
            WHERE l.id = live_id AND cm.user_id = auth.uid()
        )
    )
);

-- Creators and moderators can unmute users
CREATE POLICY "Creators and moderators can unmute users"
ON public.live_muted_users
FOR DELETE
USING (
    -- Creator of the live
    EXISTS (
        SELECT 1 FROM public.lives 
        WHERE id = live_id AND creator_id = auth.uid()
    )
    OR
    -- Moderator of the creator
    EXISTS (
        SELECT 1 FROM public.lives l
        JOIN public.creator_moderators cm ON cm.creator_id = l.creator_id
        WHERE l.id = live_id AND cm.user_id = auth.uid()
    )
);

-- Function to check if user is moderator for a creator
CREATE OR REPLACE FUNCTION public.is_moderator(p_user_id UUID, p_creator_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.creator_moderators
        WHERE user_id = p_user_id AND creator_id = p_creator_id
    )
$$;

-- Function to check if user is muted in a live
CREATE OR REPLACE FUNCTION public.is_muted_in_live(p_user_id UUID, p_live_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.live_muted_users
        WHERE user_id = p_user_id AND live_id = p_live_id
    )
$$;

-- Enable realtime for moderators table
ALTER PUBLICATION supabase_realtime ADD TABLE public.creator_moderators;
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_muted_users;

-- Add policy for deleting messages (moderators and creators)
CREATE POLICY "Creators and moderators can delete messages"
ON public.live_messages
FOR DELETE
USING (
    -- Message owner
    auth.uid() = user_id
    OR
    -- Creator of the live
    EXISTS (
        SELECT 1 FROM public.lives 
        WHERE id = live_id::uuid AND creator_id = auth.uid()
    )
    OR
    -- Moderator of the creator
    EXISTS (
        SELECT 1 FROM public.lives l
        JOIN public.creator_moderators cm ON cm.creator_id = l.creator_id
        WHERE l.id = live_id::uuid AND cm.user_id = auth.uid()
    )
);