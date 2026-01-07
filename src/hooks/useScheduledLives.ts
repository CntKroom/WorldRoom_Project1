import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type LiveType = Database["public"]["Enums"]["live_type"];

export interface ScheduledLiveConfig {
  title: string;
  description?: string;
  type: LiveType;
  tags: string[];
  scheduledAt: Date;
  estimatedDurationMinutes?: number;
}

export interface ScheduledLive {
  id: string;
  creatorId: string;
  title: string;
  description: string | null;
  type: LiveType;
  tags: string[];
  scheduledAt: string;
  estimatedDurationMinutes: number | null;
  createdAt: string;
}

export const useScheduledLives = () => {
  const { user } = useAuth();
  const [scheduledLives, setScheduledLives] = useState<ScheduledLive[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch scheduled lives for the current creator
  const fetchScheduledLives = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("lives")
      .select("*")
      .eq("creator_id", user.id)
      .eq("status", "scheduled")
      .order("scheduled_at", { ascending: true });

    if (!error && data) {
      setScheduledLives(data.map(mapScheduledLiveData));
    }
  }, [user]);

  useEffect(() => {
    fetchScheduledLives();
  }, [fetchScheduledLives]);

  // Subscribe to changes
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`scheduled-lives-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "lives",
          filter: `creator_id=eq.${user.id}`,
        },
        () => {
          fetchScheduledLives();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchScheduledLives]);

  // Create a scheduled live
  const scheduleLive = async (config: ScheduledLiveConfig): Promise<string | null> => {
    if (!user) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté pour programmer un live.",
        variant: "destructive",
      });
      return null;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from("lives")
        .insert({
          creator_id: user.id,
          title: config.title,
          description: config.description || null,
          type: config.type,
          tags: config.tags,
          status: "scheduled",
          scheduled_at: config.scheduledAt.toISOString(),
          estimated_duration_minutes: config.estimatedDurationMinutes || null,
          chat_enabled: true,
          slow_chat_enabled: false,
          mute_by_default: false,
          video_enabled: config.type === "video",
          audio_enabled: true,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Live programmé",
        description: "Votre live a été programmé avec succès.",
      });

      await fetchScheduledLives();
      return data.id;
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de programmer le live.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Update a scheduled live
  const updateScheduledLive = async (
    liveId: string,
    updates: Partial<ScheduledLiveConfig>
  ): Promise<boolean> => {
    if (!user) return false;

    setIsLoading(true);

    try {
      const updateData: any = {};
      if (updates.title) updateData.title = updates.title;
      if (updates.description !== undefined) updateData.description = updates.description;
      if (updates.type) updateData.type = updates.type;
      if (updates.tags) updateData.tags = updates.tags;
      if (updates.scheduledAt) updateData.scheduled_at = updates.scheduledAt.toISOString();
      if (updates.estimatedDurationMinutes !== undefined) {
        updateData.estimated_duration_minutes = updates.estimatedDurationMinutes;
      }

      const { error } = await supabase
        .from("lives")
        .update(updateData)
        .eq("id", liveId)
        .eq("creator_id", user.id)
        .eq("status", "scheduled");

      if (error) throw error;

      toast({
        title: "Live mis à jour",
        description: "Les modifications ont été enregistrées.",
      });

      await fetchScheduledLives();
      return true;
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de modifier le live.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Cancel a scheduled live
  const cancelScheduledLive = async (liveId: string): Promise<boolean> => {
    if (!user) return false;

    setIsLoading(true);

    try {
      const { error } = await supabase
        .from("lives")
        .delete()
        .eq("id", liveId)
        .eq("creator_id", user.id)
        .eq("status", "scheduled");

      if (error) throw error;

      toast({
        title: "Live annulé",
        description: "Le live programmé a été annulé.",
      });

      await fetchScheduledLives();
      return true;
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible d'annuler le live.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Launch a scheduled live (transition to preparing)
  const launchScheduledLive = async (liveId: string): Promise<boolean> => {
    if (!user) return false;

    // Check for other active lives first
    const { data: activeLive } = await supabase
      .from("lives")
      .select("id")
      .eq("creator_id", user.id)
      .in("status", ["preparing", "live"])
      .maybeSingle();

    if (activeLive) {
      toast({
        title: "Live déjà en cours",
        description: "Vous avez déjà un live actif. Terminez-le avant d'en lancer un autre.",
        variant: "destructive",
      });
      return false;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase
        .from("lives")
        .update({ status: "preparing" })
        .eq("id", liveId)
        .eq("creator_id", user.id)
        .eq("status", "scheduled");

      if (error) throw error;

      await fetchScheduledLives();
      return true;
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de lancer le live.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    scheduledLives,
    isLoading,
    scheduleLive,
    updateScheduledLive,
    cancelScheduledLive,
    launchScheduledLive,
    fetchScheduledLives,
  };
};

function mapScheduledLiveData(data: any): ScheduledLive {
  return {
    id: data.id,
    creatorId: data.creator_id,
    title: data.title,
    description: data.description,
    type: data.type,
    tags: data.tags || [],
    scheduledAt: data.scheduled_at,
    estimatedDurationMinutes: data.estimated_duration_minutes,
    createdAt: data.created_at,
  };
}

// Mapper for public data only - excludes sensitive creator-only fields
function mapPublicScheduledLiveData(data: any): ScheduledLive {
  return {
    id: data.id,
    creatorId: data.creator_id,
    title: data.title,
    description: null, // Not exposed publicly
    type: data.type,
    tags: data.tags || [],
    scheduledAt: data.scheduled_at,
    estimatedDurationMinutes: null, // Not exposed publicly
    createdAt: data.created_at,
  };
}

// Helper hook to fetch public scheduled lives for a creator
export const useCreatorScheduledLives = (creatorId: string) => {
  const [scheduledLives, setScheduledLives] = useState<ScheduledLive[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchScheduledLives = async () => {
      // Only fetch publicly visible columns - exclude description and estimated_duration_minutes
      const { data, error } = await supabase
        .from("lives")
        .select("id, creator_id, title, type, tags, scheduled_at, created_at")
        .eq("creator_id", creatorId)
        .eq("status", "scheduled")
        .gte("scheduled_at", new Date().toISOString())
        .order("scheduled_at", { ascending: true });

      if (!error && data) {
        setScheduledLives(data.map(mapPublicScheduledLiveData));
      }
      setIsLoading(false);
    };

    fetchScheduledLives();

    // Subscribe to changes
    const channel = supabase
      .channel(`public-scheduled-${creatorId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "lives",
          filter: `creator_id=eq.${creatorId}`,
        },
        () => {
          fetchScheduledLives();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [creatorId]);

  return { scheduledLives, isLoading };
};
