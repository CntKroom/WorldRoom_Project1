import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Bell, BellOff, Play, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface CreatorActionsProps {
  creatorId: string;
  creatorName: string;
  isLive: boolean;
  activeLiveId: string | null;
  isOwner: boolean;
}

const CreatorActions = ({
  creatorId,
  creatorName,
  isLive,
  activeLiveId,
  isOwner,
}: CreatorActionsProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [isLoadingFavorite, setIsLoadingFavorite] = useState(false);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);

  // Check favorite status on mount
  useState(() => {
    if (!user) return;
    
    const checkFavoriteStatus = async () => {
      const { data } = await supabase
        .from("user_favorites")
        .select("id")
        .eq("user_id", user.id)
        .eq("creator_id", creatorId)
        .maybeSingle();

      setIsFavorite(!!data);
    };

    checkFavoriteStatus();
  });

  // Don't show actions to the owner
  if (isOwner) return null;

  const handleToggleFavorite = async () => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour ajouter aux favoris.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    setIsLoadingFavorite(true);

    try {
      if (isFavorite) {
        const { error } = await supabase
          .from("user_favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("creator_id", creatorId);

        if (!error) {
          setIsFavorite(false);
          toast({
            title: "Retiré des favoris",
            description: `${creatorName} a été retiré de vos favoris.`,
          });
        }
      } else {
        const { error } = await supabase
          .from("user_favorites")
          .insert({
            user_id: user.id,
            creator_id: creatorId,
          });

        if (!error) {
          setIsFavorite(true);
          toast({
            title: "Ajouté aux favoris",
            description: `${creatorName} a été ajouté à vos favoris.`,
          });
        }
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
    } finally {
      setIsLoadingFavorite(false);
    }
  };

  const handleToggleNotifications = async () => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour activer les notifications.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    setIsLoadingNotifications(true);
    setNotificationsEnabled(!notificationsEnabled);

    toast({
      title: notificationsEnabled ? "Notifications désactivées" : "Notifications activées",
      description: notificationsEnabled
        ? `Vous ne recevrez plus de notifications de ${creatorName}.`
        : `Vous serez notifié quand ${creatorName} sera en live.`,
    });

    setIsLoadingNotifications(false);
  };

  const handleJoinLive = () => {
    navigate("/");
  };

  return (
    <section className="px-6 py-4">
      <div className="space-y-3">
        {/* Join Live Button */}
        {isLive && (
          <Button
            onClick={handleJoinLive}
            className="w-full py-6 bg-rose hover:bg-rose/90 text-white font-semibold text-base shadow-lg shadow-rose/25"
          >
            <Play className="w-5 h-5 mr-2 fill-white" />
            Rejoindre le live
          </Button>
        )}

        {/* Favorite & Notifications */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={handleToggleFavorite}
            disabled={isLoadingFavorite}
            variant={isFavorite ? "default" : "outline"}
            className={`py-5 ${
              isFavorite
                ? "bg-rose hover:bg-rose/90"
                : "border-rose/50 text-rose hover:bg-rose/10"
            }`}
          >
            {isLoadingFavorite ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isFavorite ? (
              <>
                <Check className="w-5 h-5 mr-2" />
                Favori
              </>
            ) : (
              <>
                <Heart className="w-5 h-5 mr-2" />
                Favoris
              </>
            )}
          </Button>

          <Button
            onClick={handleToggleNotifications}
            disabled={isLoadingNotifications}
            variant="outline"
            className={`py-5 ${
              notificationsEnabled
                ? "border-gold text-gold bg-gold/10"
                : "border-border text-foreground"
            }`}
          >
            {isLoadingNotifications ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : notificationsEnabled ? (
              <>
                <Bell className="w-5 h-5 mr-2" />
                Notifié
              </>
            ) : (
              <>
                <BellOff className="w-5 h-5 mr-2" />
                Notifier
              </>
            )}
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CreatorActions;
