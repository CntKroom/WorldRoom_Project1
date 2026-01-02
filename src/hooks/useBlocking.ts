import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

interface BlockedUser {
  id: string;
  blocked_user_id: string;
  username: string;
  avatar_url: string | null;
  is_creator: boolean;
  created_at: string;
}

export const useBlocking = () => {
  const { user } = useAuth();
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchBlockedUsers = useCallback(async () => {
    if (!user) {
      setBlockedUsers([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const { data, error } = await supabase
      .from("user_blocks")
      .select("id, blocked_user_id, created_at")
      .eq("blocker_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching blocked users:", error);
      setIsLoading(false);
      return;
    }

    // Fetch profile info for each blocked user
    if (data && data.length > 0) {
      const blockedUserIds = data.map((b) => b.blocked_user_id);
      const { data: profiles } = await supabase
        .from("public_profiles")
        .select("id, username, avatar_url, is_creator")
        .in("id", blockedUserIds);

      const enrichedBlocks: BlockedUser[] = data.map((block) => {
        const profile = profiles?.find((p) => p.id === block.blocked_user_id);
        return {
          id: block.id,
          blocked_user_id: block.blocked_user_id,
          username: profile?.username || "Utilisateur inconnu",
          avatar_url: profile?.avatar_url || null,
          is_creator: profile?.is_creator || false,
          created_at: block.created_at,
        };
      });

      setBlockedUsers(enrichedBlocks);
    } else {
      setBlockedUsers([]);
    }

    setIsLoading(false);
  }, [user]);

  useEffect(() => {
    fetchBlockedUsers();
  }, [fetchBlockedUsers]);

  const blockUser = async (targetUserId: string): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Vous devez être connecté pour bloquer un utilisateur.",
        variant: "destructive",
      });
      return false;
    }

    if (targetUserId === user.id) {
      toast({
        title: "Action impossible",
        description: "Vous ne pouvez pas vous bloquer vous-même.",
        variant: "destructive",
      });
      return false;
    }

    const { error } = await supabase.from("user_blocks").insert({
      blocker_id: user.id,
      blocked_user_id: targetUserId,
    });

    if (error) {
      if (error.code === "23505") {
        toast({
          title: "Déjà bloqué",
          description: "Cet utilisateur est déjà bloqué.",
        });
        return true;
      }
      console.error("Error blocking user:", error);
      toast({
        title: "Erreur",
        description: "Impossible de bloquer cet utilisateur.",
        variant: "destructive",
      });
      return false;
    }

    toast({
      title: "Utilisateur bloqué",
      description: "Vous ne verrez plus ses lives ni ses interactions.",
    });

    fetchBlockedUsers();
    return true;
  };

  const unblockUser = async (targetUserId: string): Promise<boolean> => {
    if (!user) return false;

    const { error } = await supabase
      .from("user_blocks")
      .delete()
      .eq("blocker_id", user.id)
      .eq("blocked_user_id", targetUserId);

    if (error) {
      console.error("Error unblocking user:", error);
      toast({
        title: "Erreur",
        description: "Impossible de débloquer cet utilisateur.",
        variant: "destructive",
      });
      return false;
    }

    toast({
      title: "Utilisateur débloqué",
      description: "Les interactions sont à nouveau possibles.",
    });

    fetchBlockedUsers();
    return true;
  };

  const isBlocked = useCallback(
    (targetUserId: string): boolean => {
      return blockedUsers.some((b) => b.blocked_user_id === targetUserId);
    },
    [blockedUsers]
  );

  const checkIsBlocked = useCallback(async (targetUserId: string): Promise<boolean> => {
    if (!user) return false;

    const { data } = await supabase
      .from("user_blocks")
      .select("id")
      .eq("blocker_id", user.id)
      .eq("blocked_user_id", targetUserId)
      .maybeSingle();

    return !!data;
  }, [user]);

  const checkIsBlockedBy = async (targetUserId: string): Promise<boolean> => {
    if (!user) return false;

    const { data } = await supabase.rpc("is_blocked_by", {
      target_id: targetUserId,
    });

    return data || false;
  };

  return {
    blockedUsers,
    isLoading,
    blockUser,
    unblockUser,
    isBlocked,
    checkIsBlocked,
    checkIsBlockedBy,
    refreshBlockedUsers: fetchBlockedUsers,
  };
};
