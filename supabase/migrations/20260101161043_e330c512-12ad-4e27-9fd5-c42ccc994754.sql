-- Allow creators to delete their own scheduled lives
CREATE POLICY "Creators can delete their own scheduled lives" 
ON public.lives 
FOR DELETE 
USING (auth.uid() = creator_id AND status = 'scheduled');