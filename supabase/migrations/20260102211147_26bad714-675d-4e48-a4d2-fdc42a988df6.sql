-- Drop the overly permissive policy that exposes financial data
DROP POLICY IF EXISTS "Anyone can view all user profiles" ON public.profiles;

-- Note: The existing policies already provide proper access control:
-- 1. "Users can view their own full profile" - users see their own data (including financial)
-- 2. "Authenticated users can view creator profiles" - authenticated users see creators (but via public_profiles view is safer)
-- 3. "Anonymous users can view creator profiles" - anon users see creators (but via public_profiles view is safer)
-- 
-- The public_profiles view already exists and excludes sensitive financial columns:
-- It includes: id, username, avatar_url, cover_photo_url, creator_bio, creator_description, 
--              creator_tags, is_creator, creator_activated_at, created_at
-- It excludes: koi_coins, koi_credits, total_coins_received, total_xp, bio, last_profile_edit_at