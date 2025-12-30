import { useState } from "react";
import { Helmet } from "react-helmet";
import { ArrowLeft, Settings, Bell, Shield, Heart, Users, Play, Calendar, Star, Sparkles, Camera, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "react-router-dom";
import CreatorStats from "@/components/profile/CreatorStats";
import CreatorActions from "@/components/profile/CreatorActions";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileTags from "@/components/profile/ProfileTags";
import ProfileSettings from "@/components/profile/ProfileSettings";
import BecomeCreatorCTA from "@/components/profile/BecomeCreatorCTA";

const Profile = () => {
  const navigate = useNavigate();
  const [isCreator, setIsCreator] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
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

  const handleBecomeCreator = () => {
    setIsCreator(true);
  };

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
                <Button 
                  variant="ghost"
                  onClick={() => navigate("/favorites")}
                  className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center h-auto hover:bg-card/70 transition-colors"
                >
                  <div className="flex flex-col items-center">
                    <div className="flex items-center justify-center mb-2">
                      <Heart className="w-5 h-5 text-rose" />
                    </div>
                    <p className="text-2xl font-semibold text-foreground">{userData.stats.favoriteCreators}</p>
                    <p className="text-xs text-muted-foreground">Créateurs favoris</p>
                  </div>
                </Button>
              </div>
            )}
          </section>

          <Separator className="mx-6 mb-6 bg-border/30" />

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
              <BecomeCreatorCTA onBecomeCreator={handleBecomeCreator} />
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
