-- Fix RLS policies for lives table to allow viewing active lives
-- Drop existing SELECT policies
DROP POLICY IF EXISTS "Active lives are viewable by everyone" ON public.lives;
DROP POLICY IF EXISTS "Creators can view their own lives" ON public.lives;

-- Create permissive policies (OR logic instead of AND)
CREATE POLICY "Active lives are viewable by everyone" 
ON public.lives 
FOR SELECT 
TO public
USING (status = 'live'::live_status);

CREATE POLICY "Creators can view their own lives" 
ON public.lives 
FOR SELECT 
TO authenticated
USING (auth.uid() = creator_id);