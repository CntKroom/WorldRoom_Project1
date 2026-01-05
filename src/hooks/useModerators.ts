import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "@/hooks/use-toast";

interface Moderator {
  id: string;
  user_id: string;
  username: string;
  avatar_url: string | null;
  granted_at: string;
}

interface MutedUser {
  id: string;
  user_id: string;
  username: string;
  muted_at: string;
}

export const useModerators = (creatorId?: string) => {
  const { user } = useAuth();
  const [moderators, setModerators] = useState<Moderator[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Use current user as creator if not specified
  const targetCreatorId = creatorId || user?.id;

  const fetchModerators = useCallback(async () => {
    if (!targetCreatorId) {
      setModerators([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const { data, error } = await supabase
      .from("creator_moderators")
      .select(`
        id,
        user_id,
        granted_at
      `)
      .eq("creator_id", targetCreatorId)
      .order("granted_at", { ascending: false });

    if (error) {
      console.error("Error fetching moderators:", error);
      setModerators([]);
      setIsLoading(false);
      return;
    }

    // Fetch profiles separately
    if (data && data.length > 0) {
      const userIds = data.map((m) => m.user_id);
      const { data: profiles } = await supabase
        .from("public_profiles")
        .select("id, username, avatar_url")
        .in("id", userIds);

      const profileMap = new Map(profiles?.map((p) => [p.id, p]) || []);

      const mapped: Moderator[] = data.map((m) => {
        const profile = profileMap.get(m.user_id);
        return {
          id: m.id,
          user_id: m.user_id,
          username: profile?.username || "Utilisateur",
          avatar_url: profile?.avatar_url || null,
          granted_at: m.granted_at,
        };
      });

      setModerators(mapped);
    } else {
      setModerators([]);
    }

    setIsLoading(false);
  }, [targetCreatorId]);

  useEffect(() => {
    fetchModerators();

    // Subscribe to changes
    if (!targetCreatorId) return;

    const channel = supabase
      .channel(`moderators-${targetCreatorId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "creator_moderators",
          filter: `creator_id=eq.${targetCreatorId}`,
        },
        () => {
          fetchModerators();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [targetCreatorId, fetchModerators]);

  const addModerator = async (userId: string): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté",
        variant: "destructive",
      });
      return false;
    }

    const { error } = await supabase.from("creator_moderators").insert({
      creator_id: user.id,
      user_id: userId,
      granted_by: user.id,
    });

    if (error) {
      if (error.code === "23505") {
        toast({
          title: "Déjà modérateur",
          description: "Cet utilisateur est déjà modérateur de votre chaîne",
        });
      } else {
        console.error("Error adding moderator:", error);
        toast({
          title: "Erreur",
          description: "Impossible d'ajouter ce modérateur",
          variant: "destructive",
        });
      }
      return false;
    }

    toast({
      title: "Modérateur ajouté",
      description: "L'utilisateur peut maintenant modérer vos lives",
    });

    return true;
  };

  const removeModerator = async (userId: string): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Erreur",
        description: "Vous devez être connecté",
        variant: "destructive",
      });
      return false;
    }

    const { error } = await supabase
      .from("creator_moderators")
      .delete()
      .eq("creator_id", user.id)
      .eq("user_id", userId);

    if (error) {
      console.error("Error removing moderator:", error);
      toast({
        title: "Erreur",
        description: "Impossible de retirer ce modérateur",
        variant: "destructive",
      });
      return false;
    }

    toast({
      title: "Modérateur retiré",
      description: "L'utilisateur n'est plus modérateur de votre chaîne",
    });

    return true;
  };

  const checkIsModerator = async (userId: string, forCreatorId: string): Promise<boolean> => {
    const { data, error } = await supabase
      .from("creator_moderators")
      .select("id")
      .eq("creator_id", forCreatorId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      console.error("Error checking moderator status:", error);
      return false;
    }

    return !!data;
  };

  return {
    moderators,
    isLoading,
    addModerator,
    removeModerator,
    checkIsModerator,
    refetch: fetchModerators,
  };
};

// Hook for muting/unmuting users in a live
export const useLiveMutes = (liveId?: string) => {
  const { user } = useAuth();
  const [mutedUsers, setMutedUsers] = useState<MutedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMutedUsers = useCallback(async () => {
    if (!liveId) {
      setMutedUsers([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const { data, error } = await supabase
      .from("live_muted_users")
      .select("id, user_id, muted_at")
      .eq("live_id", liveId);

    if (error) {
      console.error("Error fetching muted users:", error);
      setMutedUsers([]);
      setIsLoading(false);
      return;
    }

    if (data && data.length > 0) {
      const userIds = data.map((m) => m.user_id);
      const { data: profiles } = await supabase
        .from("public_profiles")
        .select("id, username")
        .in("id", userIds);

      const profileMap = new Map(profiles?.map((p) => [p.id, p]) || []);

      const mapped: MutedUser[] = data.map((m) => {
        const profile = profileMap.get(m.user_id);
        return {
          id: m.id,
          user_id: m.user_id,
          username: profile?.username || "Utilisateur",
          muted_at: m.muted_at,
        };
      });

      setMutedUsers(mapped);
    } else {
      setMutedUsers([]);
    }

    setIsLoading(false);
  }, [liveId]);

  // Generate unique channel name per hook instance to avoid conflicts
  const channelIdRef = useRef<string>(
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`
  );

  useEffect(() => {
    fetchMutedUsers();

    if (!liveId) return;

    const channel = supabase
      .channel(`muted-users-${liveId}-${channelIdRef.current}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "live_muted_users",
          filter: `live_id=eq.${liveId}`,
        },
        () => {
          fetchMutedUsers();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [liveId, fetchMutedUsers]);

  const muteUser = async (userId: string, username?: string): Promise<boolean> => {
    if (!user || !liveId) return false;

    const { error } = await supabase.from("live_muted_users").insert({
      live_id: liveId,
      user_id: userId,
      muted_by: user.id,
    });

    if (error) {
      if (error.code === "23505") {
        toast({
          title: "Déjà muet",
          description: "Cet utilisateur est déjà muet dans ce live",
        });
      } else {
        console.error("Error muting user:", error);
        toast({
          title: "Erreur",
          description: "Impossible de rendre muet cet utilisateur",
          variant: "destructive",
        });
      }
      return false;
    }

    // Broadcast system message to all viewers
    const displayName = username || "Un utilisateur";
    await supabase.channel(`live-system-${liveId}`).send({
      type: "broadcast",
      event: "system-message",
      payload: { message: `${displayName} a été rendu muet.` },
    });

    toast({
      title: "Utilisateur muet",
      description: "L'utilisateur ne peut plus envoyer de messages dans ce live",
    });

    return true;
  };

  const unmuteUser = async (userId: string, username?: string): Promise<boolean> => {
    if (!liveId) return false;

    // Get username before deleting if not provided
    let displayName = username;
    if (!displayName) {
      const mutedUser = mutedUsers.find((m) => m.user_id === userId);
      displayName = mutedUser?.username || "Un utilisateur";
    }

    const { error } = await supabase
      .from("live_muted_users")
      .delete()
      .eq("live_id", liveId)
      .eq("user_id", userId);

    if (error) {
      console.error("Error unmuting user:", error);
      toast({
        title: "Erreur",
        description: "Impossible de démuter cet utilisateur",
        variant: "destructive",
      });
      return false;
    }

    // Force immediate local state update
    setMutedUsers((prev) => prev.filter((m) => m.user_id !== userId));

    // Broadcast system message to all viewers
    await supabase.channel(`live-system-${liveId}`).send({
      type: "broadcast",
      event: "system-message",
      payload: { message: `${displayName} a été démuté.` },
    });

    toast({
      title: "Utilisateur démuté",
      description: "L'utilisateur peut à nouveau envoyer des messages",
    });

    return true;
  };

  const isUserMuted = (userId: string): boolean => {
    return mutedUsers.some((m) => m.user_id === userId);
  };

  return {
    mutedUsers,
    isLoading,
    muteUser,
    unmuteUser,
    isUserMuted,
    refetch: fetchMutedUsers,
  };
};
