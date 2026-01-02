-- Add bio column for user profile description
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bio text;