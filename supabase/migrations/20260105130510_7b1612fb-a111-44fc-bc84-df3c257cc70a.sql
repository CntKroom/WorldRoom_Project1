-- Function to increment viewer count
CREATE OR REPLACE FUNCTION public.increment_viewer_count(p_live_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_current_viewers INTEGER;
  v_peak_viewers INTEGER;
BEGIN
  -- Get current values
  SELECT viewer_count, peak_viewers INTO v_current_viewers, v_peak_viewers
  FROM public.lives
  WHERE id = p_live_id
  FOR UPDATE;
  
  IF FOUND THEN
    v_current_viewers := COALESCE(v_current_viewers, 0) + 1;
    
    -- Update viewer_count and peak_viewers if new peak
    UPDATE public.lives
    SET 
      viewer_count = v_current_viewers,
      peak_viewers = GREATEST(COALESCE(peak_viewers, 0), v_current_viewers)
    WHERE id = p_live_id;
  END IF;
END;
$$;

-- Function to decrement viewer count
CREATE OR REPLACE FUNCTION public.decrement_viewer_count(p_live_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.lives
  SET viewer_count = GREATEST(0, COALESCE(viewer_count, 0) - 1)
  WHERE id = p_live_id;
END;
$$;