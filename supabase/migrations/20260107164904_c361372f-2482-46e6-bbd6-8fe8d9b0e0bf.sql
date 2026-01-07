-- Add creator_country column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN creator_country text;