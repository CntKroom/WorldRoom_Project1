-- Enable realtime for private_messages table
ALTER PUBLICATION supabase_realtime ADD TABLE public.private_messages;