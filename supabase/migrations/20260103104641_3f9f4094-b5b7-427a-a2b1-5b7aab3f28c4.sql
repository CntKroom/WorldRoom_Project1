-- Create enum for creator gender
CREATE TYPE public.creator_gender AS ENUM ('female', 'male');

-- Create enum for content preference
CREATE TYPE public.content_preference AS ENUM ('female', 'male', 'both');

-- Add creator_gender column to profiles (nullable for non-creators, required for creators)
ALTER TABLE public.profiles 
ADD COLUMN creator_gender creator_gender;

-- Add content_preference column with default 'both'
ALTER TABLE public.profiles 
ADD COLUMN content_preference content_preference NOT NULL DEFAULT 'both';