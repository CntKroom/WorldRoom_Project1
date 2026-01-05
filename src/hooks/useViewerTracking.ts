import { useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

const generateSessionId = () => {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
};

const getDeviceType = (): string => {
  const width = window.innerWidth;
  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
};

export const useViewerTracking = (liveId: string | undefined, isActive: boolean) => {
  const { user } = useAuth();
  const sessionIdRef = useRef<string | null>(null);
  const viewerRecordIdRef = useRef<string | null>(null);
  const joinedAtRef = useRef<string | null>(null);

  // Track when viewer joins
  const trackJoin = useCallback(async () => {
    if (!liveId) return;

    // Generate session ID if not already set
    if (!sessionIdRef.current) {
      sessionIdRef.current = generateSessionId();
    }

    const deviceType = getDeviceType();
    joinedAtRef.current = new Date().toISOString();

    console.log("[ViewerTracking] Joining live:", liveId, "user:", user?.id, "session:", sessionIdRef.current);

    const { data, error } = await supabase
      .from("live_viewers")
      .insert({
        live_id: liveId,
        user_id: user?.id || null,
        session_id: sessionIdRef.current,
        device_type: deviceType,
        joined_at: joinedAtRef.current,
      })
      .select("id")
      .single();

    if (error) {
      console.error("[ViewerTracking] Error tracking join:", error);
      return;
    }

    if (data) {
      viewerRecordIdRef.current = data.id;
      console.log("[ViewerTracking] Joined successfully, record ID:", data.id);

      // Update viewer_count on lives table
      const { error: rpcError } = await supabase.rpc("increment_viewer_count" as any, { p_live_id: liveId });
      if (rpcError) {
        console.error("[ViewerTracking] Error incrementing viewer count:", rpcError);
      }
    }
  }, [liveId, user?.id]);

  // Track when viewer leaves
  const trackLeave = useCallback(async () => {
    if (!viewerRecordIdRef.current || !joinedAtRef.current) return;

    const leftAt = new Date().toISOString();
    const joinedAt = new Date(joinedAtRef.current).getTime();
    const durationSeconds = Math.floor((Date.now() - joinedAt) / 1000);

    console.log("[ViewerTracking] Leaving live, duration:", durationSeconds, "seconds");

    const { error } = await supabase
      .from("live_viewers")
      .update({
        left_at: leftAt,
        duration_seconds: durationSeconds,
      })
      .eq("id", viewerRecordIdRef.current);

    if (error) {
      console.error("[ViewerTracking] Error tracking leave:", error);
    }

    // Decrement viewer_count on lives table
    if (liveId) {
      const { error: rpcError } = await supabase.rpc("decrement_viewer_count" as any, { p_live_id: liveId });
      if (rpcError) {
        console.error("[ViewerTracking] Error decrementing viewer count:", rpcError);
      }
    }

    // Reset refs
    viewerRecordIdRef.current = null;
    joinedAtRef.current = null;
  }, [liveId]);

  useEffect(() => {
    if (!liveId) return;

    if (isActive) {
      trackJoin();
    } else {
      trackLeave();
    }

    // Cleanup on unmount
    return () => {
      if (viewerRecordIdRef.current) {
        trackLeave();
      }
    };
  }, [liveId, isActive, trackJoin, trackLeave]);

  // Also track leave on page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (viewerRecordIdRef.current && joinedAtRef.current && liveId) {
        const leftAt = new Date().toISOString();
        const joinedAt = new Date(joinedAtRef.current).getTime();
        const durationSeconds = Math.floor((Date.now() - joinedAt) / 1000);

        // Use sendBeacon for reliable tracking on page unload
        const payload = JSON.stringify({
          id: viewerRecordIdRef.current,
          left_at: leftAt,
          duration_seconds: durationSeconds,
        });

        navigator.sendBeacon(
          `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/live_viewers?id=eq.${viewerRecordIdRef.current}`,
          payload
        );
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [liveId]);

  return { sessionId: sessionIdRef.current };
};
