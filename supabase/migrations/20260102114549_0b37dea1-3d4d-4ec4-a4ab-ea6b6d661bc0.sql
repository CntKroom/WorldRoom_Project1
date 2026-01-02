-- Add mirror_enabled column to lives table
ALTER TABLE public.lives ADD COLUMN IF NOT EXISTS mirror_enabled boolean NOT NULL DEFAULT true;