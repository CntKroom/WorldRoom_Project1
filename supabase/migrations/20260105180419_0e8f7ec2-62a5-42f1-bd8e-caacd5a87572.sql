-- Function to count subscriber-only photos for a creator (publicly accessible)
CREATE OR REPLACE FUNCTION public.count_subscriber_photos(p_creator_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::integer
  FROM public.creator_gallery_photos
  WHERE creator_id = p_creator_id
    AND visibility = 'subscribers'
$$;