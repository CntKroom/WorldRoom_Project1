import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

const SESSION_STORAGE_KEY = "viewer_session_id";

const getOrCreateSessionId = (): string => {
  // Try to get existing session ID from sessionStorage (persists per tab)
  let sessionId = sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    sessionStorage.setItem(SESSION_STORAGE_KEY, sessionId);
  }
  return sessionId;
};

const getDeviceType = (): string => {
  const width = window.innerWidth;
  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
};

export const useViewerTracking = (liveId: string | undefined, isActive: boolean) => {
  const { user } = useAuth();
  const sessionIdRef = useRef<string>(getOrCreateSessionId());
  const viewerRecordIdRef = useRef<string | null>(null);
  const joinedAtRef = useRef<string | null>(null);
  const currentLiveIdRef = useRef<string | null>(null);
  const isJoiningRef = useRef(false);
  const hasIncrementedRef = useRef(false);

  useEffect(() => {
    // Skip if no live ID or not active
    if (!liveId || !isActive) {
      // If we were tracking a live, leave it
      if (currentLiveIdRef.current && viewerRecordIdRef.current) {
        const recordId = viewerRecordIdRef.current;
        const joinedAt = joinedAtRef.current;
        const trackedLiveId = currentLiveIdRef.current;

        const leftAt = new Date().toISOString();
        const durationSeconds = joinedAt
          ? Math.floor((Date.now() - new Date(joinedAt).getTime()) / 1000)
          : 0;

        console.log("[ViewerTracking] Leaving live:", trackedLiveId, "duration:", durationSeconds);

        // Update viewer record
        supabase
          .from("live_viewers")
          .update({ left_at: leftAt, duration_seconds: durationSeconds })
          .eq("id", recordId)
          .then(({ error }) => {
            if (error) console.error("[ViewerTracking] Error updating leave:", error);
          });

        // Decrement viewer count
        supabase
          .rpc("decrement_viewer_count" as any, { p_live_id: trackedLiveId })
          .then(({ error }) => {
            if (error) console.error("[ViewerTracking] Error decrementing:", error);
          });

        viewerRecordIdRef.current = null;
        joinedAtRef.current = null;
        currentLiveIdRef.current = null;
      }
      return;
    }

    // If we're already tracking this live, skip
    if (currentLiveIdRef.current === liveId) {
      return;
    }

    // If we're already joining, skip
    if (isJoiningRef.current) {
      return;
    }

    // If we were tracking a different live, leave it first
    if (currentLiveIdRef.current && viewerRecordIdRef.current && currentLiveIdRef.current !== liveId) {
      const recordId = viewerRecordIdRef.current;
      const joinedAt = joinedAtRef.current;
      const oldLiveId = currentLiveIdRef.current;

      const leftAt = new Date().toISOString();
      const durationSeconds = joinedAt
        ? Math.floor((Date.now() - new Date(joinedAt).getTime()) / 1000)
        : 0;

      supabase
        .from("live_viewers")
        .update({ left_at: leftAt, duration_seconds: durationSeconds })
        .eq("id", recordId)
        .then(() => {});

      supabase
        .rpc("decrement_viewer_count" as any, { p_live_id: oldLiveId })
        .then(() => {});

      viewerRecordIdRef.current = null;
      joinedAtRef.current = null;
      currentLiveIdRef.current = null;
    }

    // Join the new live - first check if we already have an active record for this session
    isJoiningRef.current = true;
    const deviceType = getDeviceType();
    const joinedAt = new Date().toISOString();

    console.log("[ViewerTracking] Joining live:", liveId, "user:", user?.id, "session:", sessionIdRef.current);

    // Check if there's already an active record for this session on this live
    supabase
      .from("live_viewers")
      .select("id, joined_at")
      .eq("live_id", liveId)
      .eq("session_id", sessionIdRef.current)
      .is("left_at", null)
      .maybeSingle()
      .then(({ data: existingRecord, error: selectError }) => {
        if (selectError) {
          console.error("[ViewerTracking] Error checking existing:", selectError);
          isJoiningRef.current = false;
          return;
        }

        if (existingRecord) {
          // Already have an active record, just reuse it without incrementing
          console.log("[ViewerTracking] Reusing existing record:", existingRecord.id);
          viewerRecordIdRef.current = existingRecord.id;
          joinedAtRef.current = existingRecord.joined_at;
          currentLiveIdRef.current = liveId;
          isJoiningRef.current = false;
          return;
        }

        // No existing record, create new one and increment counter
        supabase
          .from("live_viewers")
          .insert({
            live_id: liveId,
            user_id: user?.id || null,
            session_id: sessionIdRef.current,
            device_type: deviceType,
            joined_at: joinedAt,
            left_at: null,
          })
          .select("id")
          .single()
          .then(({ data, error }) => {
            isJoiningRef.current = false;

            if (error) {
              console.error("[ViewerTracking] Error joining:", error);
              return;
            }

            if (data) {
              viewerRecordIdRef.current = data.id;
              joinedAtRef.current = joinedAt;
              currentLiveIdRef.current = liveId;
              hasIncrementedRef.current = true;
              console.log("[ViewerTracking] Joined successfully, record ID:", data.id);

              // Increment viewer count only for new records
              supabase
                .rpc("increment_viewer_count" as any, { p_live_id: liveId })
                .then(({ error: rpcError }) => {
                  if (rpcError) console.error("[ViewerTracking] Error incrementing:", rpcError);
                });
            }
          });
      });

    // Cleanup on unmount
    return () => {
      if (viewerRecordIdRef.current && currentLiveIdRef.current) {
        const recordId = viewerRecordIdRef.current;
        const joinedAt = joinedAtRef.current;
        const trackedLiveId = currentLiveIdRef.current;

        const leftAt = new Date().toISOString();
        const durationSeconds = joinedAt
          ? Math.floor((Date.now() - new Date(joinedAt).getTime()) / 1000)
          : 0;

        supabase
          .from("live_viewers")
          .update({ left_at: leftAt, duration_seconds: durationSeconds })
          .eq("id", recordId)
          .then(() => {});

        supabase
          .rpc("decrement_viewer_count" as any, { p_live_id: trackedLiveId })
          .then(() => {});

        viewerRecordIdRef.current = null;
        joinedAtRef.current = null;
        currentLiveIdRef.current = null;
      }
    };
  }, [liveId, isActive, user?.id]);

  // Also track leave on page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (viewerRecordIdRef.current && joinedAtRef.current && currentLiveIdRef.current) {
        const leftAt = new Date().toISOString();
        const joinedAt = new Date(joinedAtRef.current).getTime();
        const durationSeconds = Math.floor((Date.now() - joinedAt) / 1000);

        // Use sendBeacon for reliable tracking on page unload
        const payload = JSON.stringify({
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
  }, []);

  return { sessionId: sessionIdRef.current };
};
