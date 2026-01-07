import { useState, useRef, useEffect } from "react";
import { User, Camera, Edit3, Loader2, Radio, Heart, Video, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CreatorLevelBadge } from "@/components/creator";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

interface CreatorProfileHeaderProps {
  profile: {
    id: string;
    username: string;
    avatar_url: string | null;
    cover_photo_url?: string | null;
    total_coins_received?: number;
    created_at?: string;
  };
  creatorProgression: any;
  isLive: boolean;
  isOwner: boolean;
  isEditMode: boolean;
  onProfileUpdate?: () => void;
}

const CreatorProfileHeader = ({
  profile,
  creatorProgression,
  isLive,
  isOwner,
  isEditMode,
  onProfileUpdate,
}: CreatorProfileHeaderProps) => {
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingCover(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${profile.id}/cover.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('creator-media')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('creator-media')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ cover_photo_url: `${publicUrl}?t=${Date.now()}` })
        .eq('id', profile.id);

      if (updateError) throw updateError;

      toast({ title: "Photo de couverture mise à jour" });
      onProfileUpdate?.();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de mettre à jour la photo",
        variant: "destructive",
      });
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingAvatar(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${profile.id}/avatar.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('creator-media')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('creator-media')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: `${publicUrl}?t=${Date.now()}` })
        .eq('id', profile.id);

      if (updateError) throw updateError;

      toast({ title: "Photo de profil mise à jour" });
      onProfileUpdate?.();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de mettre à jour la photo",
        variant: "destructive",
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const [favoriteCount, setFavoriteCount] = useState(0);
  const [livesCount, setLivesCount] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      const { count: favorites } = await supabase
        .from("user_favorites")
        .select("*", { count: "exact", head: true })
        .eq("creator_id", profile.id);
      setFavoriteCount(favorites || 0);

      const { count: lives } = await supabase
        .from("lives")
        .select("*", { count: "exact", head: true })
        .eq("creator_id", profile.id)
        .eq("status", "ended")
        .gt("duration_seconds", 300);
      setLivesCount(lives || 0);
    };
    fetchStats();
  }, [profile.id]);

  const memberSince = profile.created_at
    ? formatDistanceToNow(new Date(profile.created_at), { addSuffix: false, locale: fr })
    : null;

  return (
    <section className="relative">
      {/* Cover Photo */}
      <div className="relative h-32 md:h-40 w-full overflow-hidden">
        {profile.cover_photo_url ? (
          <img
            src={profile.cover_photo_url}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-crimson/30 via-background to-gold/20" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        
        {/* Edit Cover Button */}
        {isOwner && isEditMode && (
          <>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleCoverUpload}
            />
            <Button
              size="sm"
              variant="secondary"
              className="absolute top-4 right-4 bg-background/80 backdrop-blur-sm"
              onClick={() => coverInputRef.current?.click()}
              disabled={isUploadingCover}
            >
              {isUploadingCover ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Camera className="w-4 h-4 mr-2" />
                  Modifier
                </>
              )}
            </Button>
          </>
        )}
      </div>

      {/* Profile Info */}
      <div className="relative px-6 -mt-16">
        <div className="flex flex-col items-center text-center">
          {/* Avatar */}
          <div className="relative mb-3">
            <div className="w-32 h-32 md:w-36 md:h-36 rounded-full overflow-hidden border-4 border-background shadow-xl">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <User className="w-14 h-14 text-muted-foreground" />
                </div>
              )}
            </div>

            {/* Status Indicator - Bottom Right */}
            <div className="absolute bottom-2 right-2">
              {isLive ? (
                <div className="relative">
                  {/* Glow effect */}
                  <div className="absolute inset-0 w-6 h-6 bg-emerald-500 rounded-full animate-ping opacity-75" />
                  <div className="relative w-6 h-6 bg-emerald-500 rounded-full border-2 border-background shadow-lg flex items-center justify-center">
                    <Radio className="w-3 h-3 text-white" />
                  </div>
                </div>
              ) : (
                <div className="w-6 h-6 bg-muted-foreground rounded-full border-2 border-background shadow-lg flex items-center justify-center">
                  <Radio className="w-3 h-3 text-white/70" />
                </div>
              )}
            </div>

            {/* Edit Avatar Button */}
            {isOwner && isEditMode && (
              <>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
                <Button
                  size="icon"
                  variant="secondary"
                  className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-background/90 backdrop-blur-sm shadow-lg"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={isUploadingAvatar}
                >
                  {isUploadingAvatar ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Edit3 className="w-4 h-4" />
                  )}
                </Button>
              </>
            )}
          </div>

          {/* Username */}
          <h1 className="font-serif text-3xl md:text-4xl font-medium text-foreground mb-2">
            {profile.username}
          </h1>

          {/* Level Badge */}
          <CreatorLevelBadge
            tier={creatorProgression.currentTier.tier}
            level={creatorProgression.currentTier}
            size="lg"
          />

          {/* Stats compactes */}
          <div className="flex items-center justify-center gap-4 mt-4 flex-wrap">
            <div className="flex items-center gap-1.5 text-sm">
              <Heart className="w-4 h-4 text-rose" />
              <span className="font-medium text-foreground">{favoriteCount.toLocaleString()}</span>
              <span className="text-muted-foreground text-xs">bisous</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              <Video className="w-4 h-4 text-red-500" />
              <span className="font-medium text-foreground">{livesCount.toLocaleString()}</span>
              <span className="text-muted-foreground text-xs">lives</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              <Calendar className="w-4 h-4 text-gold" />
              <span className="font-medium text-foreground">{memberSince || "—"}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CreatorProfileHeader;
