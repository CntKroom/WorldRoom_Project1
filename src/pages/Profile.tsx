import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet";
import { ArrowLeft, Edit3, Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "react-router-dom";
import {
  BecomeCreatorCTA,
  UserBadges,
  UserIdentity,
  UserKoiCoins,
  UserFavorites,
  UserSettings,
} from "@/components/profile";
import UserSubscriptions from "@/components/profile/UserSubscriptions";
import UserProgression from "@/components/profile/UserProgression";
import { UserConversations } from "@/components/messaging";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const Profile = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
  const [isCreator, setIsCreator] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [totalXp, setTotalXp] = useState(0);
  const [lastProfileEditAt, setLastProfileEditAt] = useState<string | null>(null);
  
  const [isEditing, setIsEditing] = useState(false);
  
  // User data for standard profile
  const [userData, setUserData] = useState({
    pseudo: "Utilisateur",
    avatar: "",
    bio: null as string | null,
  });

  const fetchProfile = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }
    
    const { data, error } = await supabase
      .from("profiles")
      .select("is_creator, username, avatar_url, bio, total_xp, last_profile_edit_at")
      .eq("id", user.id)
      .maybeSingle();
    
    if (!error && data) {
      setIsCreator(data.is_creator || false);
      setTotalXp(data.total_xp || 0);
      setLastProfileEditAt(data.last_profile_edit_at);
      setUserData({
        pseudo: data.username || "Utilisateur",
        avatar: data.avatar_url || "",
        bio: data.bio,
      });
    }
    setIsLoading(false);
  }, [user]);
  
  // Fetch creator status from database
  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleBecomeCreator = () => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour devenir créateur.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }
    
    navigate("/become-creator");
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
        {/* Fixed header for back button only */}
        <header className="fixed top-0 left-0 z-50 p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/")}
            className="rounded-full bg-card/40 border border-border/40 text-foreground/80 hover:text-foreground hover:bg-card/60"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </header>

        {/* Edit button positioned absolutely on the right */}
        <div className="absolute top-4 right-4 z-40">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsEditing(!isEditing)}
            className="text-foreground/60 hover:text-foreground hover:bg-transparent"
            aria-label={isEditing ? "Quitter le mode édition" : "Activer le mode édition"}
          >
            <Edit3 className="w-5 h-5" />
          </Button>
        </div>

        <div className="pb-24 overflow-y-auto hide-scrollbar">
          <h1 className="sr-only">Mon Profil</h1>


          {/* ====== SECTION 1: Identité ====== */}
          <section className="animate-fade-in-up">
            <UserIdentity
              pseudo={userData.pseudo}
              avatar={userData.avatar}
              bio={userData.bio}
              isEditing={isEditing}
              userId={user?.id}
              lastProfileEditAt={lastProfileEditAt}
              onProfileUpdate={fetchProfile}
            />
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION 2: Badges ====== */}
          <section className="animate-fade-in-up" style={{ animationDelay: "100ms" }}>
            <UserBadges />
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION 3: Progression ====== */}
          <section className="animate-fade-in-up" style={{ animationDelay: "150ms" }}>
            <UserProgression totalXp={totalXp} />
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION 3: Koi Coins ====== */}
          <section className="animate-fade-in-up" style={{ animationDelay: "150ms" }}>
            <UserKoiCoins />
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION 3: Favoris ====== */}
          <section className="animate-fade-in-up" style={{ animationDelay: "150ms" }}>
            <UserFavorites />
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION: Abonnements ====== */}
          <section className="animate-fade-in-up" style={{ animationDelay: "200ms" }}>
            <UserSubscriptions />
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION: Messages ====== */}
          <section className="px-6 animate-fade-in-up" style={{ animationDelay: "225ms" }}>
            <UserConversations />
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION 5: Gestion du compte ====== */}
          <section className="animate-fade-in-up" style={{ animationDelay: "250ms" }}>
            <UserSettings />
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION 7: Déconnexion ====== */}
          <section className="px-6 animate-fade-in-up" style={{ animationDelay: "350ms" }}>
            <Button
              variant="outline"
              onClick={handleSignOut}
              className="w-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Se déconnecter
            </Button>
          </section>

          <Separator className="mx-6 my-4 bg-border/30" />

          {/* ====== SECTION 7: Devenir Créateur CTA ====== */}
          <section className="animate-fade-in-up" style={{ animationDelay: "350ms" }}>
            <BecomeCreatorCTA 
              onBecomeCreator={handleBecomeCreator} 
            />
          </section>

          {/* Footer spacing */}
          <div className="h-8" />
        </div>
      </main>
    </>
  );
};

export default Profile;