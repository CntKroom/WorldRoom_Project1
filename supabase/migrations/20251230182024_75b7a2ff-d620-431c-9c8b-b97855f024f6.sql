-- Add koi_coins column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN koi_coins integer NOT NULL DEFAULT 0;

-- Add constraint to ensure koi_coins is never negative
ALTER TABLE public.profiles 
ADD CONSTRAINT koi_coins_non_negative CHECK (koi_coins >= 0);

-- Enable realtime for profiles table
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;