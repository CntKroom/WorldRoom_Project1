import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { ArrowLeft, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import PublicCreatorProfile from "@/components/profile/PublicCreatorProfile";
import { useUserProgression } from "@/hooks/useUserProgression";
import UserBadges from "@/components/profile/UserBadges";
import ProfileActions from "@/components/profile/ProfileActions";
import ModeratorOption from "@/components/profile/ModeratorOption";

interface ProfileData {
  id: string;
  username: string;
  avatar_url: string | null;
  is_creator: boolean;
  creator_bio: string | null;
  creator_tags: string[] | null;
  cover_photo_url?: string | null;
  creator_description?: string | null;
  created_at?: string;
  total_xp?: number;
  bio?: string | null;
}

const PublicProfile = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [totalXp, setTotalXp] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const progression = useUserProgression(totalXp);

  useEffect(() => {
    if (!id) {
      setNotFound(true);
      setIsLoading(false);
      return;
    }

    const fetchProfile = async () => {
      // Use public_profiles view which excludes financial data
      const { data, error } = await supabase
        .from("public_profiles")
        .select("id, username, avatar_url, bio, total_xp, is_creator, creator_bio, creator_tags, cover_photo_url, creator_description, created_at")
        .eq("id", id)
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
      } else {
        // If viewing own profile AND not a creator, redirect to private profile
        // Creators can view their own public profile
        if (user && user.id === id && !data.is_creator) {
          navigate("/profile");
          return;
        }
        
        // If the profile is a creator, redirect to /creator/:id
        if (data.is_creator) {
          navigate(`/creator/${id}`, { replace: true });
          return;
        }
        
        setProfileData({
          ...data,
          bio: data.bio || null
        });
        setTotalXp(data.total_xp || 0);
      }
      setIsLoading(false);
    };

    fetchProfile();
  }, [id, user, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (notFound || !profileData) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
        <User className="w-16 h-16 text-muted-foreground mb-4" />
        <h1 className="font-serif text-xl text-foreground mb-2">Profil introuvable</h1>
        <p className="text-muted-foreground text-sm mb-6">Ce profil n'existe pas ou a été supprimé.</p>
        <Button onClick={() => navigate(-1)} variant="outline">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour
        </Button>
      </div>
    );
  }

  // If the profile is a creator, show the full creator public profile
  if (profileData.is_creator) {
    return <PublicCreatorProfile profile={profileData} />;
  }

  // Otherwise, show minimal user profile
  return (
    <>
      <Helmet>
        <title>{profileData.username} | Velours</title>
        <meta name="description" content={`Profil de ${profileData.username} sur Velours`} />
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
          <h1 className="font-serif text-lg">Profil</h1>
          <div className="w-10" />
        </header>

        <div className="pt-20 pb-12 px-6">
          {/* Minimal User Profile View */}
          <div className="flex flex-col items-center text-center animate-fade-in-up">
            {/* Avatar */}
            <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden border-2 border-border/50 shadow-lg mb-4">
              {profileData.avatar_url ? (
                <img
                  src={profileData.avatar_url}
                  alt={profileData.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <User className="w-10 h-10 text-muted-foreground" />
                </div>
              )}
            </div>

            {/* Pseudo */}
            <h2 className="font-serif text-2xl font-medium text-foreground mb-3">
              {profileData.username}
            </h2>

            {/* Bio/Description */}
            {profileData.bio && (
              <p className="text-sm text-muted-foreground mb-4 max-w-md">
                {profileData.bio}
              </p>
            )}

            {/* Rank & Level Badge */}
            <div className={`flex items-center gap-2 mb-6 px-3 py-1.5 rounded-full ${progression.rank.bgColor} ${progression.rank.borderColor} border`}>
              <span className={`text-sm font-medium ${progression.rank.color} ${progression.rank.textGlow}`}>
                {progression.rank.name}
              </span>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-sm text-foreground">
                Niv. {progression.level}
              </span>
            </div>
          </div>

          {/* User Badges Section */}
          <div className="mt-8">
            <UserBadges />
          </div>

          {/* Moderator Option - visible only to creators during their live */}
          {user && user.id !== profileData.id && (
            <div className="mt-6">
              <ModeratorOption
                targetUserId={profileData.id}
                targetUsername={profileData.username}
              />
            </div>
          )}

          {/* Report/Block Actions - Bottom of profile */}
          {user && user.id !== profileData.id && (
            <div className="mt-8 pt-6 border-t border-border/30">
              <ProfileActions
                targetUserId={profileData.id}
                targetUsername={profileData.username}
                targetUserType="user"
                variant="bottom"
              />
            </div>
          )}
        </div>
      </main>
    </>
  );
};

export default PublicProfile;