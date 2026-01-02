import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

// Notification callback types for live events
export type LiveNotificationType = "start" | "end" | null;
export interface LiveNotificationState {
  type: LiveNotificationType;
  message: string;
  description?: string;
}

type LiveStatus = Database["public"]["Enums"]["live_status"];
type LiveType = Database["public"]["Enums"]["live_type"];

export interface LiveConfig {
  title: string;
  description?: string;
  type: LiveType;
  tags: string[];
  chatEnabled: boolean;
  slowChatEnabled: boolean;
  muteByDefault: boolean;
  videoEnabled: boolean;
  audioEnabled: boolean;
}

export interface LiveSession {
  id: string;
  creatorId: string;
  title: string;
  description: string | null;
  type: LiveType;
  tags: string[];
  status: LiveStatus;
  chatEnabled: boolean;
  slowChatEnabled: boolean;
  muteByDefault: boolean;
  videoEnabled: boolean;
  audioEnabled: boolean;
  viewerCount: number;
  peakViewers: number;
  totalCoinsReceived: number;
  startedAt: string | null;
  endedAt: string | null;
  durationSeconds: number | null;
  createdAt: string;
}

export interface LiveStats {
  duration: number;
  viewers: number;
  coins: number;
}

export const useLive = () => {
  const { user } = useAuth();
  const [currentLive, setCurrentLive] = useState<LiveSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasActiveLive, setHasActiveLive] = useState(false);
  const [notification, setNotification] = useState<LiveNotificationState | null>(null);

  const clearNotification = useCallback(() => {
    setNotification(null);
  }, []);

  // Check for existing active live session
  const checkActiveLive = useCallback(async () => {
    if (!user) return;

    const { data } = await supabase
      .from("lives")
      .select("*")
      .eq("creator_id", user.id)
      .in("status", ["preparing", "live"])
      .maybeSingle();

    if (data) {
      setCurrentLive(mapLiveData(data));
      setHasActiveLive(true);
    } else {
      setCurrentLive(null);
      setHasActiveLive(false);
    }
  }, [user]);

  useEffect(() => {
    checkActiveLive();
  }, [checkActiveLive]);

  // Subscribe to live updates
  useEffect(() => {
    if (!currentLive) return;

    const channel = supabase
      .channel(`live-${currentLive.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "lives",
          filter: `id=eq.${currentLive.id}`,
        },
        (payload) => {
          setCurrentLive(mapLiveData(payload.new as any));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentLive?.id]);

  // Create a new live session (preparing state)
  const createLive = async (config: LiveConfig): Promise<string | null> => {
    if (!user) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté pour lancer un live.",
        variant: "destructive",
      });
      return null;
    }

    if (hasActiveLive) {
      toast({
        title: "Live déjà actif",
        description: "Vous avez déjà un live en cours ou en préparation.",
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
          chat_enabled: config.chatEnabled,
          slow_chat_enabled: config.slowChatEnabled,
          mute_by_default: config.muteByDefault,
          video_enabled: config.videoEnabled,
          audio_enabled: config.audioEnabled,
          status: "preparing",
        })
        .select()
        .single();

      if (error) throw error;

      setCurrentLive(mapLiveData(data));
      setHasActiveLive(true);
      return data.id;
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de créer le live.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Start the live (transition from preparing to live)
  const startLive = async (): Promise<boolean> => {
    if (!currentLive || currentLive.status !== "preparing") {
      toast({
        title: "Erreur",
        description: "Aucun live en préparation.",
        variant: "destructive",
      });
      return false;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.rpc("start_live", {
        p_live_id: currentLive.id,
      });

      if (error) throw error;

      if (!data) {
        throw new Error("Impossible de démarrer le live.");
      }

      // Update the current live state immediately with "live" status
      // instead of waiting for checkActiveLive async call
      setCurrentLive({
        ...currentLive,
        status: "live",
        startedAt: new Date().toISOString(),
      });

      // Show notification bubble instead of toast
      setNotification({
        type: "start",
        message: "Live démarré !",
        description: "Vous êtes maintenant en direct",
      });

      return true;
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de démarrer le live.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // End the live
  const endLive = async (): Promise<LiveStats | null> => {
    if (!currentLive || currentLive.status !== "live") {
      toast({
        title: "Erreur",
        description: "Aucun live en cours.",
        variant: "destructive",
      });
      return null;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.rpc("end_live", {
        p_live_id: currentLive.id,
      });

      if (error) throw error;

      const stats: LiveStats = data?.[0] || {
        duration: 0,
        viewers: 0,
        coins: 0,
      };

      setCurrentLive(null);
      setHasActiveLive(false);

      // Show notification bubble instead of toast
      setNotification({
        type: "end",
        message: "Live terminé",
        description: "Votre live a été enregistré",
      });

      return stats;
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de terminer le live.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Cancel a preparing live (delete it)
  const cancelLive = async (): Promise<boolean> => {
    if (!currentLive || currentLive.status !== "preparing") {
      return false;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase
        .from("lives")
        .delete()
        .eq("id", currentLive.id)
        .eq("status", "preparing");

      if (error) throw error;

      setCurrentLive(null);
      setHasActiveLive(false);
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

  // Update live title and tags in real-time
  const updateLive = async (
    title: string,
    tags: string[]
  ): Promise<boolean> => {
    if (!currentLive || currentLive.status !== "live") {
      toast({
        title: "Erreur",
        description: "Aucun live en cours.",
        variant: "destructive",
      });
      return false;
    }

    if (!user || user.id !== currentLive.creatorId) {
      toast({
        title: "Erreur",
        description: "Vous n'êtes pas autorisé à modifier ce live.",
        variant: "destructive",
      });
      return false;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase
        .from("lives")
        .update({
          title: title,
          tags: tags,
        })
        .eq("id", currentLive.id)
        .eq("creator_id", user.id)
        .eq("status", "live");

      if (error) throw error;

      // Optimistically update local state
      setCurrentLive({
        ...currentLive,
        title,
        tags,
      });

      toast({
        title: "Live mis à jour",
        description: "Les modifications sont en ligne.",
      });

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

  return {
    currentLive,
    hasActiveLive,
    isLoading,
    notification,
    clearNotification,
    createLive,
    startLive,
    endLive,
    cancelLive,
    updateLive,
    checkActiveLive,
  };
};

// Helper function to map database fields to camelCase
function mapLiveData(data: any): LiveSession {
  return {
    id: data.id,
    creatorId: data.creator_id,
    title: data.title,
    description: data.description,
    type: data.type,
    tags: data.tags || [],
    status: data.status,
    chatEnabled: data.chat_enabled,
    slowChatEnabled: data.slow_chat_enabled,
    muteByDefault: data.mute_by_default,
    videoEnabled: data.video_enabled,
    audioEnabled: data.audio_enabled,
    viewerCount: data.viewer_count,
    peakViewers: data.peak_viewers,
    totalCoinsReceived: data.total_coins_received,
    startedAt: data.started_at,
    endedAt: data.ended_at,
    durationSeconds: data.duration_seconds,
    createdAt: data.created_at,
  };
}
