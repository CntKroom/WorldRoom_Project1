-- Add new fields to profiles for creator public page
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS cover_photo_url TEXT,
ADD COLUMN IF NOT EXISTS creator_description TEXT;

-- Create storage bucket for creator media
INSERT INTO storage.buckets (id, name, public)
VALUES ('creator-media', 'creator-media', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for creator media
CREATE POLICY "Creator media is publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'creator-media');

CREATE POLICY "Creators can upload their own media"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'creator-media' 
  AND auth.uid()::text = (storage.foldername(name))[1]
  AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_creator = true)
);

CREATE POLICY "Creators can update their own media"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'creator-media' 
  AND auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'creator-media' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Creators can delete their own media"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'creator-media' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Create gallery photos table
CREATE TABLE public.creator_gallery_photos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  caption TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on gallery photos
ALTER TABLE public.creator_gallery_photos ENABLE ROW LEVEL SECURITY;

-- RLS policies for gallery photos
CREATE POLICY "Gallery photos are viewable by everyone"
ON public.creator_gallery_photos FOR SELECT
USING (true);

CREATE POLICY "Creators can insert their own gallery photos"
ON public.creator_gallery_photos FOR INSERT
WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update their own gallery photos"
ON public.creator_gallery_photos FOR UPDATE
USING (auth.uid() = creator_id);

CREATE POLICY "Creators can delete their own gallery photos"
ON public.creator_gallery_photos FOR DELETE
USING (auth.uid() = creator_id);

-- Index for faster queries
CREATE INDEX idx_gallery_photos_creator ON public.creator_gallery_photos(creator_id, display_order);

-- Add realtime for gallery photos
ALTER PUBLICATION supabase_realtime ADD TABLE public.creator_gallery_photos;