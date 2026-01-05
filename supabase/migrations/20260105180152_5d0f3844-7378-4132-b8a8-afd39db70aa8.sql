-- Add visibility column to gallery photos
ALTER TABLE public.creator_gallery_photos 
ADD COLUMN visibility text NOT NULL DEFAULT 'public' 
CHECK (visibility IN ('public', 'subscribers'));

-- Create subscriptions table for creator subscriptions
CREATE TABLE public.creator_subscriptions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  subscriber_id uuid NOT NULL,
  creator_id uuid NOT NULL,
  started_at timestamp with time zone NOT NULL DEFAULT now(),
  expires_at timestamp with time zone,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(subscriber_id, creator_id)
);

-- Enable RLS
ALTER TABLE public.creator_subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can view their own subscriptions
CREATE POLICY "Users can view their own subscriptions"
ON public.creator_subscriptions
FOR SELECT
USING (auth.uid() = subscriber_id);

-- Creators can view their subscribers
CREATE POLICY "Creators can view their subscribers"
ON public.creator_subscriptions
FOR SELECT
USING (auth.uid() = creator_id);

-- Users can subscribe (insert)
CREATE POLICY "Users can subscribe"
ON public.creator_subscriptions
FOR INSERT
WITH CHECK (auth.uid() = subscriber_id);

-- Users can unsubscribe (delete their own)
CREATE POLICY "Users can unsubscribe"
ON public.creator_subscriptions
FOR DELETE
USING (auth.uid() = subscriber_id);

-- Function to check if user is subscribed to a creator
CREATE OR REPLACE FUNCTION public.is_subscribed_to(creator uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.creator_subscriptions
    WHERE subscriber_id = auth.uid()
      AND creator_id = creator
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
  )
$$;

-- Update RLS for gallery photos - subscriber-only photos need subscription check
DROP POLICY IF EXISTS "Gallery photos are viewable by everyone" ON public.creator_gallery_photos;

-- Public photos visible to everyone
CREATE POLICY "Public gallery photos visible to everyone"
ON public.creator_gallery_photos
FOR SELECT
USING (visibility = 'public');

-- Subscriber photos visible to subscribers and owner
CREATE POLICY "Subscriber gallery photos visible to subscribers"
ON public.creator_gallery_photos
FOR SELECT
USING (
  visibility = 'subscribers' 
  AND (
    auth.uid() = creator_id 
    OR public.is_subscribed_to(creator_id)
  )
);

-- Enable realtime for subscriptions
ALTER PUBLICATION supabase_realtime ADD TABLE public.creator_subscriptions;