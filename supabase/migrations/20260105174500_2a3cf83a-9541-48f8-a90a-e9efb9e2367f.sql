-- Add no_ads fields to profiles table
ALTER TABLE public.profiles
ADD COLUMN no_ads_expires_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
ADD COLUMN no_ads_lifetime BOOLEAN DEFAULT FALSE;

-- Create index for quick lookup of active no_ads
CREATE INDEX idx_profiles_no_ads_expires_at ON public.profiles (no_ads_expires_at) WHERE no_ads_expires_at IS NOT NULL;