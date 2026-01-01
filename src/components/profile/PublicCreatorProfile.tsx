import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { 
  ArrowLeft, 
  ShieldCheck, 
  User, 
  Heart, 
  Bell, 
  BellOff,
  Play,
  Loader2,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { CreatorLevelBadge } from "@/components/creator";
import { useCreatorLevel } from "@/hooks/useCreatorLevel";
import { useCreatorScheduledLives } from "@/hooks/useScheduledLives";
import UpcomingLives from "./UpcomingLives";

interface ProfileData {
  id: string;
  username: string;
  avatar_url: string | null;
  is_creator: boolean;
  creator_bio: string | null;
  creator_tags: string[] | null;
  total_coins_received?: number;
}

interface PublicCreatorProfileProps {
  profile: ProfileData;
}

const PublicCreatorProfile = ({ profile }: PublicCreatorProfileProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [isLoadingFavorite, setIsLoadingFavorite] = useState(false);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [isLive, setIsLive] = useState(false);
  const [activeLiveId, setActiveLiveId] = useState<string | null>(null);
  
  // Creator level progression
  const creatorProgression = useCreatorLevel(profile.total_coins_received || 0);

  // Scheduled lives for public display
  const { scheduledLives, isLoading: scheduledLoading } = useCreatorScheduledLives(profile.id);

  // Check if creator is live
  useEffect(() => {
    const checkLiveStatus = async () => {
      const { data } = await supabase
        .from("lives")
        .select("id")
        .eq("creator_id", profile.id)
        .eq("status", "live")
        .maybeSingle();

      setIsLive(!!data);
      setActiveLiveId(data?.id || null);
    };

    checkLiveStatus();

    // Subscribe to live status changes
    const channel = supabase
      .channel(`creator-live-${profile.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'lives',
          filter: `creator_id=eq.${profile.id}`
        },
        (payload) => {
          const newStatus = (payload.new as any)?.status;
          if (newStatus === 'live') {
            setIsLive(true);
            setActiveLiveId((payload.new as any)?.id);
          } else if (newStatus === 'ended' || payload.eventType === 'DELETE') {
            setIsLive(false);
            setActiveLiveId(null);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile.id]);

  useEffect(() => {
    if (!user) return;

    const checkFavoriteStatus = async () => {
      const { data } = await supabase
        .from("user_favorites" as any)
        .select("id")
        .eq("user_id", user.id)
        .eq("creator_id", profile.id)
        .maybeSingle();

      setIsFavorite(!!data);
    };

    checkFavoriteStatus();
  }, [user, profile.id]);

  useEffect(() => {
    // Fetch favorite count for this creator
    const fetchFavoriteCount = async () => {
      const { count } = await supabase
        .from("user_favorites" as any)
        .select("*", { count: "exact", head: true })
        .eq("creator_id", profile.id);

      setFavoriteCount(count || 0);
    };

    fetchFavoriteCount();
  }, [profile.id, isFavorite]);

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

    if (isFavorite) {
      // Remove from favorites
      const { error } = await supabase
        .from("user_favorites" as any)
        .delete()
        .eq("user_id", user.id)
        .eq("creator_id", profile.id);

      if (!error) {
        setIsFavorite(false);
        toast({
          title: "Retiré des favoris",
          description: `${profile.username} a été retiré de vos favoris.`,
        });
      }
    } else {
      // Add to favorites
      const { error } = await supabase
        .from("user_favorites" as any)
        .insert({
          user_id: user.id,
          creator_id: profile.id,
        });

      if (!error) {
        setIsFavorite(true);
        toast({
          title: "Ajouté aux favoris",
          description: `${profile.username} a été ajouté à vos favoris.`,
        });
      }
    }

    setIsLoadingFavorite(false);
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
    
    // Toggle notifications - in a real app, this would save to a creator_notifications table
    setNotificationsEnabled(!notificationsEnabled);
    
    toast({
      title: notificationsEnabled ? "Notifications désactivées" : "Notifications activées",
      description: notificationsEnabled 
        ? `Vous ne recevrez plus de notifications de ${profile.username}.`
        : `Vous serez notifié quand ${profile.username} sera en live.`,
    });

    setIsLoadingNotifications(false);
  };

  const handleJoinLive = () => {
    // Navigate to the live stream
    navigate("/");
  };

  return (
    <>
      <Helmet>
        <title>{profile.username} - Créateur | Velours</title>
        <meta name="description" content={profile.creator_bio || `Découvrez ${profile.username} sur Velours`} />
      </Helmet>

      <main className="min-h-screen bg-background">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-background via-background/95 to-transparent backdrop-blur-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (window.history.length > 1) {
                navigate(-1);
              } else {
                navigate("/");
              }
            }}
            className="text-foreground/80 hover:text-foreground"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-serif text-lg">Créateur</h1>
          <div className="w-10" />
        </header>

        <div className="pt-16 pb-24 px-6">
          {/* Creator Profile Header */}
          <section className="animate-fade-in-up">
            <div className="flex flex-col items-center text-center">
              {/* Avatar with live indicator */}
              <div className="relative mb-4">
                <div className={`w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden border-3 shadow-lg ${isLive ? 'border-rose animate-pulse' : 'border-primary/50'}`}>
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.username}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <User className="w-12 h-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                {isLive && (
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-rose text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
                    <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    EN LIVE
                  </div>
                )}
              </div>

              {/* Pseudo */}
              <h2 className="font-serif text-2xl md:text-3xl font-medium text-foreground mb-2">
                {profile.username}
              </h2>

              {/* Badges */}
              <div className="flex items-center gap-2 mb-4">
                <CreatorLevelBadge 
                  tier={creatorProgression.currentTier.tier} 
                  level={creatorProgression.currentTier} 
                  size="md"
                />
                <Badge 
                  variant="outline" 
                  className="border-gold/40 text-gold bg-gold/10 px-2 py-1"
                >
                  <ShieldCheck className="w-3 h-3 mr-1" />
                  18+
                </Badge>
              </div>

              {/* Bio */}
              {profile.creator_bio && (
                <p className="text-muted-foreground text-sm md:text-base max-w-sm leading-relaxed mb-4">
                  {profile.creator_bio}
                </p>
              )}

              {/* Tags */}
              {profile.creator_tags && profile.creator_tags.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 mb-6">
                  {profile.creator_tags.map((tag, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="bg-card/50 border-border/50 text-foreground/80 px-3 py-1"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Stats */}
              <div className="flex items-center gap-6 mb-6">
                <div className="text-center">
                  <p className="text-lg font-semibold text-foreground">{favoriteCount}</p>
                  <p className="text-xs text-muted-foreground">Favoris</p>
                </div>
              </div>
            </div>
          </section>

          {/* Action Buttons */}
          <section className="space-y-3 animate-fade-in-up" style={{ animationDelay: "100ms" }}>
            {/* Join Live Button (if live) */}
            {isLive && (
              <Button 
                onClick={handleJoinLive}
                className="w-full py-6 bg-rose hover:bg-rose/90 text-white font-medium text-base"
              >
                <Play className="w-5 h-5 mr-2 fill-white" />
                Rejoindre le live
              </Button>
            )}

            {/* Favorite Button */}
            <Button
              onClick={handleToggleFavorite}
              disabled={isLoadingFavorite}
              variant={isFavorite ? "default" : "outline"}
              className={`w-full py-5 ${isFavorite ? 'bg-rose hover:bg-rose/90' : 'border-rose/50 text-rose hover:bg-rose/10'}`}
            >
              {isLoadingFavorite ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : isFavorite ? (
                <Check className="w-5 h-5 mr-2" />
              ) : (
                <Heart className="w-5 h-5 mr-2" />
              )}
              {isFavorite ? "Dans vos favoris" : "Ajouter aux favoris"}
            </Button>

            {/* Notifications Button */}
            <Button
              onClick={handleToggleNotifications}
              disabled={isLoadingNotifications}
              variant="outline"
              className={`w-full py-5 ${notificationsEnabled ? 'border-primary text-primary bg-primary/10' : 'border-border text-foreground'}`}
            >
              {isLoadingNotifications ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : notificationsEnabled ? (
                <Bell className="w-5 h-5 mr-2" />
              ) : (
                <BellOff className="w-5 h-5 mr-2" />
              )}
              {notificationsEnabled ? "Notifications activées" : "Activer les notifications"}
            </Button>
          </section>

          {/* Upcoming Lives Section */}
          {scheduledLives.length > 0 && (
            <div className="mt-8">
              <UpcomingLives scheduledLives={scheduledLives} isLoading={scheduledLoading} />
            </div>
          )}

          {/* Status Section */}
          <section className="mt-8 animate-fade-in-up" style={{ animationDelay: "150ms" }}>
            <div className="bg-card/30 backdrop-blur-sm border border-border/30 rounded-2xl p-5">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">
                Statut
              </h3>
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-rose animate-pulse' : 'bg-muted-foreground/50'}`} />
                <span className="text-foreground">
                  {isLive ? "En live maintenant" : "Hors ligne"}
                </span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
};

export default PublicCreatorProfile;