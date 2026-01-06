-- Enable realtime for creator_forbidden_words table
ALTER TABLE public.creator_forbidden_words REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.creator_forbidden_words;