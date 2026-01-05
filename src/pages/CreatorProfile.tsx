import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { ArrowLeft, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import PublicCreatorProfile from "@/components/profile/PublicCreatorProfile";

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

const CreatorProfile = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) {
      setNotFound(true);
      setIsLoading(false);
      return;
    }

    const fetchProfile = async () => {
      const { data, error } = await supabase
        .from("public_profiles")
        .select("id, username, avatar_url, bio, total_xp, is_creator, creator_bio, creator_tags, cover_photo_url, creator_description, created_at")
        .eq("id", id)
        .eq("is_creator", true)
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
      } else {
        setProfileData({
          ...data,
          bio: data.bio || null
        });
      }
      setIsLoading(false);
    };

    fetchProfile();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (notFound || !profileData) {
    return (
      <>
        <Helmet>
          <title>Créateur introuvable | Velours</title>
          <meta name="description" content="Ce profil créateur n'existe pas ou a été supprimé." />
        </Helmet>
        <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
          <User className="w-16 h-16 text-muted-foreground mb-4" />
          <h1 className="font-serif text-xl text-foreground mb-2">Créateur introuvable</h1>
          <p className="text-muted-foreground text-sm mb-6">Ce profil créateur n'existe pas ou a été supprimé.</p>
          <Button onClick={() => navigate(-1)} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
        </div>
      </>
    );
  }

  return <PublicCreatorProfile profile={profileData} />;
};

export default CreatorProfile;
