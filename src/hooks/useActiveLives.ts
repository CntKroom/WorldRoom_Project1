/**
 * Hook to fetch and subscribe to active lives in real-time
 * Ensures that any creator currently live automatically appears in the "Live" section
 * and is prioritized in navbar search results, with real-time updates and immediate
 * removal when the live ends.
 */

import { useState, useEffect } from "react";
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

export function useActiveLives() {
  const [activeLives, setActiveLives] = useState<ActiveLive[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch active lives from database
  const fetchActiveLives = async () => {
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

      setActiveLives(transformedLives);
      setError(null);
    } catch (err) {
      console.error("Unexpected error fetching active lives:", err);
      setError("Failed to fetch active lives");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveLives();

    // Subscribe to real-time changes on the lives table
    const channel = supabase
      .channel("active-lives-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "lives",
        },
        (payload) => {
          console.log("Live change detected:", payload);
          // Refetch all active lives on any change
          fetchActiveLives();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    activeLives,
    isLoading,
    error,
    refetch: fetchActiveLives,
  };
}

/**
 * Hook to search creators with live creators prioritized
 */
export function useSearchWithLivePriority(searchQuery: string, selectedTags: string[]) {
  const { activeLives, isLoading: livesLoading } = useActiveLives();
  const [allCreators, setAllCreators] = useState<CreatorProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch all creators
  useEffect(() => {
    const fetchCreators = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("is_creator", true)
        .order("total_coins_received", { ascending: false });

      if (error) {
        console.error("Error fetching creators:", error);
        return;
      }

      setAllCreators(data || []);
      setIsLoading(false);
    };

    fetchCreators();
  }, []);

  // Filter and sort results
  const searchResults = (() => {
    // Create a Set of live creator IDs for quick lookup
    const liveCreatorIds = new Set(activeLives.map((live) => live.creatorId));

    // Filter creators based on search query and tags
    const filteredCreators = allCreators.filter((creator) => {
      const matchesSearch =
        searchQuery === "" ||
        creator.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (creator.creator_bio?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

      const matchesTags =
        selectedTags.length === 0 ||
        (creator.creator_tags?.some((tag) => selectedTags.includes(tag)) ?? false);

      return matchesSearch && matchesTags;
    });

    // Find matching lives based on search
    const matchingLives = activeLives.filter((live) => {
      const matchesSearch =
        searchQuery === "" ||
        live.streamerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        live.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (live.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

      const matchesTags =
        selectedTags.length === 0 || live.tags.some((tag) => selectedTags.includes(tag));

      return matchesSearch && matchesTags;
    });

    // Separate live and non-live creators
    const liveCreators = filteredCreators.filter((c) => liveCreatorIds.has(c.id));
    const nonLiveCreators = filteredCreators.filter((c) => !liveCreatorIds.has(c.id));

    // Get live data for live creators
    const liveCreatorsWithData = liveCreators.map((creator) => {
      const liveData = activeLives.find((live) => live.creatorId === creator.id);
      return {
        ...creator,
        isLive: true,
        liveData,
      };
    });

    // Also include lives that match but whose creators might not be in the filter
    const additionalLives = matchingLives.filter(
      (live) => !liveCreators.some((c) => c.id === live.creatorId)
    );

    return {
      liveCreators: liveCreatorsWithData,
      nonLiveCreators: nonLiveCreators.map((c) => ({ ...c, isLive: false, liveData: undefined })),
      additionalLives,
    };
  })();

  return {
    ...searchResults,
    activeLives,
    isLoading: isLoading || livesLoading,
  };
}

export default useActiveLives;
