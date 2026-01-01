-- Drop the existing policy that only allows deleting scheduled lives
DROP POLICY IF EXISTS "Creators can delete their own scheduled lives" ON public.lives;

-- Create a new policy that allows creators to delete their own preparing or scheduled lives
CREATE POLICY "Creators can delete their own preparing or scheduled lives" 
ON public.lives 
FOR DELETE 
USING (
  auth.uid() = creator_id 
  AND status IN ('scheduled', 'preparing')
);