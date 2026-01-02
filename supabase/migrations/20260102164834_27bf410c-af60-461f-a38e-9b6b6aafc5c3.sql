-- Add column to track last username/avatar change for 30-day limit
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS last_profile_edit_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;