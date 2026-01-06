-- Create table for creator forbidden words
CREATE TABLE public.creator_forbidden_words (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  word TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(creator_id, word)
);

-- Enable RLS
ALTER TABLE public.creator_forbidden_words ENABLE ROW LEVEL SECURITY;

-- Creators can manage their own forbidden words
CREATE POLICY "Creators can view their own forbidden words"
ON public.creator_forbidden_words
FOR SELECT
USING (auth.uid() = creator_id);

CREATE POLICY "Creators can insert their own forbidden words"
ON public.creator_forbidden_words
FOR INSERT
WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can delete their own forbidden words"
ON public.creator_forbidden_words
FOR DELETE
USING (auth.uid() = creator_id);

-- Function to check if a message contains forbidden words (for server-side validation)
CREATE OR REPLACE FUNCTION public.check_forbidden_words(p_creator_id UUID, p_message TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_word TEXT;
  v_normalized_message TEXT;
BEGIN
  -- Normalize message: lowercase and remove accents
  v_normalized_message := lower(unaccent(p_message));
  
  -- Check each forbidden word
  FOR v_word IN 
    SELECT lower(unaccent(word)) FROM creator_forbidden_words WHERE creator_id = p_creator_id
  LOOP
    IF v_normalized_message LIKE '%' || v_word || '%' THEN
      RETURN TRUE;
    END IF;
  END LOOP;
  
  RETURN FALSE;
END;
$$;

-- Create extension for unaccent if not exists
CREATE EXTENSION IF NOT EXISTS unaccent;