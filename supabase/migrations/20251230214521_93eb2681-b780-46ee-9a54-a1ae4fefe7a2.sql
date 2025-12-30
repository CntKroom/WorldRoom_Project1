-- Set REPLICA IDENTITY FULL for profiles table to ensure complete row data is captured during updates
ALTER TABLE public.profiles REPLICA IDENTITY FULL;