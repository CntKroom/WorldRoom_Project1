-- Enable REPLICA IDENTITY FULL for live_messages to capture old row data on DELETE
ALTER TABLE public.live_messages REPLICA IDENTITY FULL;