-- Add 'scheduled' to live_status enum
ALTER TYPE public.live_status ADD VALUE IF NOT EXISTS 'scheduled' BEFORE 'preparing';

-- Add new columns for scheduled lives
ALTER TABLE public.lives 
ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS estimated_duration_minutes INTEGER;