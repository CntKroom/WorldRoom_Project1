-- Add is_creator column to profiles
ALTER TABLE public.profiles 
ADD COLUMN is_creator BOOLEAN NOT NULL DEFAULT false;

-- Add creator-specific fields
ALTER TABLE public.profiles 
ADD COLUMN creator_bio TEXT,
ADD COLUMN creator_tags TEXT[] DEFAULT '{}',
ADD COLUMN creator_activated_at TIMESTAMP WITH TIME ZONE;