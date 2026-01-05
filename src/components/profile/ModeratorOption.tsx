import { useState, useEffect } from "react";
import { Shield, ShieldOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useModerators } from "@/hooks/useModerators";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface ModeratorOptionProps {
  targetUserId: string;
  targetUsername: string;
}

/**
 * Shows moderator add/remove option on a user's profile.
 * Only visible to creators during their active live.
 */
const ModeratorOption = ({ targetUserId, targetUsername }: ModeratorOptionProps) => {
  const { user } = useAuth();
  const { addModerator, removeModerator, checkIsModerator } = useModerators();
  const [isModerator, setIsModerator] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasActiveLive, setHasActiveLive] = useState(false);
  const [isCreator, setIsCreator] = useState(false);

  // Check if current user is a creator with an active live
  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    const checkCreatorAndLive = async () => {
      // Check if user is a creator
      const { data: profile } = await supabase
        .from("profiles")
        .select("is_creator")
        .eq("id", user.id)
        .maybeSingle();

      if (!profile?.is_creator) {
        setIsCreator(false);
        setIsLoading(false);
        return;
      }

      setIsCreator(true);

      // Check if creator has an active live
      const { data: activeLive } = await supabase
        .from("lives")
        .select("id")
        .eq("creator_id", user.id)
        .eq("status", "live")
        .maybeSingle();

      setHasActiveLive(!!activeLive);

      // Check if target user is already a moderator
      if (activeLive) {
        const isMod = await checkIsModerator(targetUserId, user.id);
        setIsModerator(isMod);
      }

      setIsLoading(false);
    };

    checkCreatorAndLive();

    // Subscribe to live status changes
    const channel = supabase
      .channel(`creator-live-status-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "lives",
          filter: `creator_id=eq.${user.id}`,
        },
        (payload) => {
          const newStatus = (payload.new as any)?.status;
          setHasActiveLive(newStatus === "live");
        }
      )
      .subscribe();

    // Subscribe to moderator changes
    const modChannel = supabase
      .channel(`moderator-status-${user.id}-${targetUserId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "creator_moderators",
          filter: `creator_id=eq.${user.id}`,
        },
        async () => {
          const isMod = await checkIsModerator(targetUserId, user.id);
          setIsModerator(isMod);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(modChannel);
    };
  }, [user, targetUserId, checkIsModerator]);

  // Don't show if not a creator, no active live, or viewing own profile
  if (isLoading || !isCreator || !hasActiveLive || user?.id === targetUserId) {
    return null;
  }

  const handleToggleModerator = async () => {
    setIsProcessing(true);
    
    if (isModerator) {
      const success = await removeModerator(targetUserId);
      if (success) {
        setIsModerator(false);
      }
    } else {
      const success = await addModerator(targetUserId);
      if (success) {
        setIsModerator(true);
      }
    }

    setIsProcessing(false);
  };

  return (
    <Button
      variant={isModerator ? "outline" : "default"}
      size="sm"
      onClick={handleToggleModerator}
      disabled={isProcessing}
      className={isModerator 
        ? "border-gold/50 text-gold hover:bg-gold/10" 
        : "bg-gold hover:bg-gold/90 text-background"
      }
    >
      {isProcessing ? (
        <Loader2 className="w-4 h-4 animate-spin mr-2" />
      ) : isModerator ? (
        <ShieldOff className="w-4 h-4 mr-2" />
      ) : (
        <Shield className="w-4 h-4 mr-2" />
      )}
      {isModerator ? "Retirer modérateur" : "Nommer modérateur"}
    </Button>
  );
};

export default ModeratorOption;
