import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { ArrowLeft, Edit3, Play, Heart, Clock, Eye, Loader2, ShieldCheck, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "react-router-dom";
import {
  ProfileHeader,
  ProfileTags,
  ProfileSettings,
  BecomeCreatorCTA,
} from "@/components/profile";
import { KoiCoinsCounter } from "@/components/KoiCoinsCounter";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const Profile = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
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
  
  // User data for standard profile
  const [userData, setUserData] = useState({
    pseudo: "Mystique_Luna",
    bio: "Passionnée d'ambiances intimes et de conversations profondes ✨",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&crop=face",
    tags: ["Charme", "Conversation", "Détente"],
    stats: {
      livesWatched: 24,
      favoriteCreators: 8,
      totalWatchTime: 156,
    },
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
    
    navigate("/creator");
  };

  const handleSignOut = async () => {
    await signOut();
    toast({
      title: "Déconnexion réussie",
      description: "À bientôt !",
    });
    navigate("/");
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // If user is a creator, redirect to creator dashboard
  if (isCreator) {
    navigate("/creator");
    return null;
  }

  return (
    <>
      <Helmet>
        <title>{userData.pseudo} - Mon Profil | Velours</title>
        <meta name="description" content={`Profil de ${userData.pseudo} sur Velours - Plateforme de lives intimistes`} />
      </Helmet>

      <main className="min-h-screen bg-background">
        {/* Header with back button */}
        <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-background via-background/95 to-transparent backdrop-blur-sm">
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
          {/* ====== SECTION 1: Identité ====== */}
          <section className="animate-fade-in-up">
            {/* Profile Avatar & Info */}
            <div className="px-6 pt-4 pb-6">
              <div className="flex flex-col items-center text-center">
                {/* Avatar */}
                <div className="relative mb-4">
                  <div className="w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden border-3 border-border/50 shadow-lg">
                    <img
                      src={userData.avatar}
                      alt={userData.pseudo}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {isEditing && (
                    <button className="absolute bottom-1 right-1 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors">
                      <Edit3 className="w-4 h-4 text-primary-foreground" />
                    </button>
                  )}
                </div>

                {/* Pseudo */}
                <h2 className="font-serif text-2xl md:text-3xl font-medium text-foreground mb-2">
                  {userData.pseudo}
                </h2>

                {/* 18+ Badge */}
                <div className="flex items-center gap-2 mb-3">
                  <Badge 
                    variant="outline" 
                    className="border-gold/40 text-gold bg-gold/10 px-3 py-1"
                  >
                    <ShieldCheck className="w-3 h-3 mr-1.5" />
                    18+ vérifié
                  </Badge>
                </div>

                {/* Bio */}
                <p className="text-muted-foreground text-sm md:text-base max-w-sm leading-relaxed">
                  {userData.bio}
                </p>
              </div>
            </div>

            {/* Tags */}
            <ProfileTags 
              tags={userData.tags}
              isCreator={false}
            />
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION 2: Koi Coins (Mise en avant) ====== */}
          <section className="px-6 mb-6 animate-fade-in-up" style={{ animationDelay: "100ms" }}>
            <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">
              Mon Portefeuille
            </h3>
            <div className="bg-gradient-to-br from-card/80 via-card/60 to-velvet/30 backdrop-blur-sm border border-gold/20 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gold/20 flex items-center justify-center">
                    <KoiCoinsCounter variant="inline" className="!p-0" />
                  </div>
                  <div>
                    <p className="text-foreground font-medium">Koi Coins</p>
                    <p className="text-xs text-muted-foreground">Utilisez-les pour soutenir vos créateurs favoris</p>
                  </div>
                </div>
                <Button 
                  onClick={() => navigate("/shop")}
                  size="sm"
                  className="bg-gold hover:bg-gold-bright text-accent-foreground font-medium"
                >
                  Acheter
                </Button>
              </div>
            </div>
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION 3: Activité ====== */}
          <section className="px-6 mb-6 animate-fade-in-up" style={{ animationDelay: "150ms" }}>
            <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
              Mon Activité
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {/* Lives vus */}
              <div className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Play className="w-5 h-5 text-primary" />
                </div>
                <p className="text-xl font-semibold text-foreground">{userData.stats.livesWatched}</p>
                <p className="text-xs text-muted-foreground">Lives vus</p>
              </div>

              {/* Créateurs suivis */}
              <button 
                onClick={() => navigate("/favorites")}
                className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center hover:bg-card/70 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-center mb-2">
                  <Heart className="w-5 h-5 text-rose" />
                </div>
                <p className="text-xl font-semibold text-foreground">{userData.stats.favoriteCreators}</p>
                <p className="text-xs text-muted-foreground">Favoris</p>
              </button>

              {/* Temps de visionnage */}
              <div className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Clock className="w-5 h-5 text-gold" />
                </div>
                <p className="text-xl font-semibold text-foreground">{userData.stats.totalWatchTime}h</p>
                <p className="text-xs text-muted-foreground">Regardées</p>
              </div>
            </div>
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION 4: Paramètres ====== */}
          <section className="animate-fade-in-up" style={{ animationDelay: "200ms" }}>
            <ProfileSettings />
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION 5: Devenir Créateur CTA ====== */}
          <section className="animate-fade-in-up" style={{ animationDelay: "250ms" }}>
            <BecomeCreatorCTA 
              onBecomeCreator={handleBecomeCreator} 
              isLoading={isBecomingCreator}
            />
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION 6: Déconnexion ====== */}
          <section className="px-6 animate-fade-in-up" style={{ animationDelay: "300ms" }}>
            <Button
              variant="outline"
              onClick={handleSignOut}
              className="w-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Se déconnecter
            </Button>
          </section>

          {/* Footer spacing */}
          <div className="h-8" />
        </div>
      </main>
    </>
  );
};

export default Profile;