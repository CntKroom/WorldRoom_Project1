-- Ensure realtime DELETE payload includes live_id/user_id for mute/unmute updates
ALTER TABLE public.live_muted_users REPLICA IDENTITY FULL;