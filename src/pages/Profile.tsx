import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { ArrowLeft, Shield, Calendar, Edit3, Play, Heart, Video, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "react-router-dom";
import CreatorStats from "@/components/profile/CreatorStats";
import CreatorActions from "@/components/profile/CreatorActions";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileTags from "@/components/profile/ProfileTags";
import ProfileSettings from "@/components/profile/ProfileSettings";
import BecomeCreatorCTA from "@/components/profile/BecomeCreatorCTA";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const Profile = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [isCreator, setIsCreator] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isBecomingCreator, setIsBecomingCreator] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Fetch creator status from database
  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }
    
    const fetchCreatorStatus = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("is_creator, username, avatar_url")
        .eq("id", user.id)
        .maybeSingle();
      
      if (!error && data) {
        setIsCreator(data.is_creator || false);
        setUserData(prev => ({
          ...prev,
          pseudo: data.username || prev.pseudo,
          avatar: data.avatar_url || prev.avatar,
        }));
      }
      setIsLoading(false);
    };
    
    fetchCreatorStatus();
  }, [user]);
  
  // Mock user data
  const [userData, setUserData] = useState({
    pseudo: "Mystique_Luna",
    bio: "Passionnée d'ambiances intimes et de conversations profondes ✨",
    creatorBio: "Je crée des moments de douceur et de complicité. Rejoins-moi pour des lives chaleureux et captivants 💫",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&crop=face",
    coverImage: "https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=800&h=1200&fit=crop",
    tags: ["Charme", "Conversation", "Détente"],
    creatorTags: ["Ambiance cosy", "Musique douce", "Late night"],
    stats: {
      livesFollowed: 24,
      favoriteCreators: 8,
    },
    creatorStats: {
      totalLives: 47,
      followers: 1.2,
      engagement: 89,
    },
    isLive: false,
    nextLive: "Ce soir, 22h",
  });

  const handleBecomeCreator = async () => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour devenir créateur.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }
    
    setIsBecomingCreator(true);
    
    const { error } = await supabase
      .from("profiles")
      .update({ 
        is_creator: true,
        creator_activated_at: new Date().toISOString(),
      })
      .eq("id", user.id);
    
    if (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'activer le statut créateur.",
        variant: "destructive",
      });
      setIsBecomingCreator(false);
      return;
    }
    
    setIsCreator(true);
    setIsBecomingCreator(false);
    
    toast({
      title: "Bienvenue créateur !",
      description: "Votre espace créateur est maintenant accessible.",
    });
    
    // Redirect to creator dashboard
    navigate("/creator");
  };

  const handleGoToCreatorDashboard = () => {
    navigate("/creator");
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{userData.pseudo} - Profil | Velours</title>
        <meta name="description" content={`Profil de ${userData.pseudo} sur Velours`} />
      </Helmet>

      <main className="min-h-screen bg-background">
        {/* Header with back button */}
        <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-background via-background/80 to-transparent">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/")}
            className="text-foreground/80 hover:text-foreground"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-serif text-lg">Mon Profil</h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsEditing(!isEditing)}
            className="text-foreground/80 hover:text-foreground"
          >
            <Edit3 className="w-5 h-5" />
          </Button>
        </header>

        <div className="pt-16 pb-24 overflow-y-auto hide-scrollbar">
          {/* Profile Header Section */}
          <ProfileHeader 
            userData={userData}
            isCreator={isCreator}
            isEditing={isEditing}
          />

          {/* Tags Section */}
          <ProfileTags 
            tags={isCreator ? userData.creatorTags : userData.tags}
            isCreator={isCreator}
          />

          {/* Creator Status Badge */}
          {isCreator && (
            <div className="px-6 mb-6 animate-fade-in-up">
              <div className="flex items-center justify-center gap-3">
                {userData.isLive ? (
                  <Badge className="bg-crimson/20 text-crimson border-crimson/30 px-4 py-2 animate-glow-pulse">
                    <span className="w-2 h-2 bg-crimson rounded-full mr-2 animate-pulse" />
                    En Live
                  </Badge>
                ) : (
                  <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground px-4 py-2">
                    Hors ligne
                  </Badge>
                )}
                {userData.nextLive && !userData.isLive && (
                  <Badge variant="outline" className="border-gold/30 text-gold px-4 py-2">
                    <Calendar className="w-3 h-3 mr-1" />
                    {userData.nextLive}
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Stats Section */}
          <section className="px-6 mb-8">
            {isCreator ? (
              <CreatorStats stats={userData.creatorStats} />
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Play className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-2xl font-semibold text-foreground">{userData.stats.livesFollowed}</p>
                  <p className="text-xs text-muted-foreground">Lives suivis</p>
                </div>
                <button 
                  onClick={() => navigate("/favorites")}
                  className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center hover:bg-card/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-center mb-2">
                    <Heart className="w-5 h-5 text-rose" />
                  </div>
                  <p className="text-2xl font-semibold text-foreground">{userData.stats.favoriteCreators}</p>
                  <p className="text-xs text-muted-foreground">Créateurs favoris</p>
                </button>
              </div>
            )}
          </section>

          <Separator className="mx-6 mb-6 bg-border/30" />

          {/* Creator Dashboard Access Button (only for creators) */}
          {isCreator && (
            <>
              <section className="px-6 mb-6 animate-fade-in-up">
                <Button
                  onClick={handleGoToCreatorDashboard}
                  className={cn(
                    "w-full py-6 bg-gradient-to-r from-crimson to-crimson-glow",
                    "hover:from-crimson-glow hover:to-crimson",
                    "text-foreground font-medium glow-crimson"
                  )}
                  size="lg"
                >
                  <Video className="w-5 h-5 mr-2" />
                  Accéder à mon espace créateur
                </Button>
              </section>
              <Separator className="mx-6 mb-6 bg-border/30" />
            </>
          )}

          {/* Creator Actions */}
          {isCreator && (
            <>
              <CreatorActions isLive={userData.isLive} />
              <Separator className="mx-6 my-6 bg-border/30" />
            </>
          )}

          {/* Settings Section */}
          <ProfileSettings />

          {/* Become Creator CTA (only for non-creators) */}
          {!isCreator && (
            <>
              <Separator className="mx-6 my-6 bg-border/30" />
              <BecomeCreatorCTA 
                onBecomeCreator={handleBecomeCreator} 
                isLoading={isBecomingCreator}
              />
            </>
          )}

          {/* Creator Rules & Consent (only for creators) */}
          {isCreator && (
            <section className="px-6 mt-6 mb-8 animate-fade-in-up">
              <div className="bg-plum/20 border border-plum-light/30 rounded-xl p-5">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-gold mt-0.5" />
                  <div>
                    <h3 className="font-medium text-foreground mb-2">Règles & Consentement</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      En tant que créateur, je m'engage à respecter les règles de la communauté 
                      et à maintenir un environnement bienveillant et respectueux.
                    </p>
                    <Button variant="link" className="text-gold p-0 h-auto mt-2 text-sm">
                      Voir mes règles personnelles →
                    </Button>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>
    </>
  );
};

export default Profile;
