/**
 * Hook to fetch and subscribe to active lives in real-time
 * Ensures that any creator currently live automatically appears in the "Live" section
 * and is prioritized in navbar search results, with real-time updates and immediate
 * removal when the live ends.
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { CreatorTier } from "@/lib/creatorLevels";
import { getCreatorTier } from "@/lib/creatorLevels";

export interface ActiveLive {
  id: string;
  creatorId: string;
  streamerName: string;
  title: string;
  description: string | null;
  viewers: number;
  tags: string[];
  isLive: boolean;
  thumbnail: string | null;
  avatar: string | null;
  creatorTier: CreatorTier;
  totalCoinsReceived: number;
  startedAt: string | null;
}

export interface CreatorProfile {
  id: string;
  username: string;
  avatar_url: string | null;
  is_creator: boolean;
  creator_tags: string[] | null;
  creator_bio: string | null;
  total_coins_received: number;
}

// Callback type for when a live ends
export type OnLiveEndedCallback = (endedLiveId: string, streamerName: string, creatorId: string, avatar?: string) => void;

export function useActiveLives(onLiveEnded?: OnLiveEndedCallback) {
  const [activeLives, setActiveLives] = useState<ActiveLive[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Track previous live IDs to detect when one ends
  const previousLiveIdsRef = useRef<Set<string>>(new Set());
  const previousLivesMapRef = useRef<Map<string, ActiveLive>>(new Map());
  
  // Store callback in ref to avoid dependency issues
  const onLiveEndedRef = useRef(onLiveEnded);
  onLiveEndedRef.current = onLiveEnded;

  // Fetch active lives from database
  const fetchActiveLives = useCallback(async () => {
    try {
      // Fetch lives with status 'live' and join with profiles
      const { data: livesData, error: livesError } = await supabase
        .from("lives")
        .select(`
          id,
          creator_id,
          title,
          description,
          viewer_count,
          tags,
          total_coins_received,
          started_at,
          profiles:creator_id (
            id,
            username,
            avatar_url,
            is_creator,
            creator_tags,
            total_coins_received
          )
        `)
        .eq("status", "live")
        .order("viewer_count", { ascending: false });

      if (livesError) {
        console.error("Error fetching active lives:", livesError);
        setError(livesError.message);
        return;
      }

      if (!livesData) {
        // Check if any lives ended
        if (previousLiveIdsRef.current.size > 0 && onLiveEndedRef.current) {
          previousLiveIdsRef.current.forEach((id) => {
            const endedLive = previousLivesMapRef.current.get(id);
            if (endedLive) {
              console.log("All lives ended, triggering callback for:", id, endedLive.streamerName);
              onLiveEndedRef.current?.(id, endedLive.streamerName, endedLive.creatorId, endedLive.avatar || undefined);
            }
          });
        }
        previousLiveIdsRef.current = new Set();
        previousLivesMapRef.current = new Map();
        setActiveLives([]);
        return;
      }

      // Transform data to ActiveLive format
      const transformedLives: ActiveLive[] = livesData
        .filter((live) => live.profiles && (live.profiles as CreatorProfile).is_creator)
        .map((live) => {
          const profile = live.profiles as CreatorProfile;
          const creatorTier = getCreatorTier(profile.total_coins_received);
          
          return {
            id: live.id,
            creatorId: live.creator_id,
            streamerName: profile.username,
            title: live.title,
            description: live.description,
            viewers: live.viewer_count,
            tags: live.tags || [],
            isLive: true,
            thumbnail: profile.avatar_url,
            avatar: profile.avatar_url,
            creatorTier: creatorTier,
            totalCoinsReceived: live.total_coins_received,
            startedAt: live.started_at,
          };
        });

      // Detect ended lives
      const currentLiveIds = new Set(transformedLives.map((l) => l.id));
      
      if (onLiveEndedRef.current && previousLiveIdsRef.current.size > 0) {
        previousLiveIdsRef.current.forEach((id) => {
          if (!currentLiveIds.has(id)) {
            const endedLive = previousLivesMapRef.current.get(id);
            if (endedLive) {
              console.log("Live ended detected:", id, endedLive.streamerName);
              onLiveEndedRef.current?.(id, endedLive.streamerName, endedLive.creatorId, endedLive.avatar || undefined);
            }
          }
        });
      }

      // Update refs for next comparison
      previousLiveIdsRef.current = currentLiveIds;
      previousLivesMapRef.current = new Map(transformedLives.map((l) => [l.id, l]));

      setActiveLives(transformedLives);
      setError(null);
    } catch (err) {
      console.error("Unexpected error fetching active lives:", err);
      setError("Failed to fetch active lives");
    } finally {
      setIsLoading(false);
    }
  }, []); // Remove onLiveEnded from dependencies since we use ref

  useEffect(() => {
    fetchActiveLives();

    // Fallback polling so viewers get updates even if realtime isn't available/configured
    const pollId = window.setInterval(() => {
      fetchActiveLives();
    }, 2000);

    const handleVisibilityChange = () => {
      if (!document.hidden) fetchActiveLives();
    };

    window.addEventListener("focus", fetchActiveLives);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Subscribe to real-time changes on the lives table (best-effort)
    const channel = supabase
      .channel("active-lives-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "lives",
        },
        () => {
          fetchActiveLives();
        }
      )
      .subscribe();

    return () => {
      window.clearInterval(pollId);
      window.removeEventListener("focus", fetchActiveLives);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      supabase.removeChannel(channel);
    };
  }, [fetchActiveLives]);

  return {
    activeLives,
    isLoading,
    error,
    refetch: fetchActiveLives,
  };
}

export default useActiveLives;
