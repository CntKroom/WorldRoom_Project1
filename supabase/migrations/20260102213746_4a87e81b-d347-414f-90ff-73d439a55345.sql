-- Recreate public_profiles view to include bio and total_xp
DROP VIEW IF EXISTS public.public_profiles;

CREATE VIEW public.public_profiles AS
SELECT 
  id,
  username,
  avatar_url,
  bio,
  total_xp,
  is_creator,
  creator_bio,
  creator_description,
  creator_tags,
  cover_photo_url,
  creator_activated_at,
  created_at
FROM public.profiles;