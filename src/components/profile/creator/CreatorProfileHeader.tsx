import { useState, useRef } from "react";
import { User, Camera, Edit3, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CreatorLevelBadge } from "@/components/creator";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface CreatorProfileHeaderProps {
  profile: {
    id: string;
    username: string;
    avatar_url: string | null;
    cover_photo_url?: string | null;
    total_coins_received?: number;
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

  return (
    <section className="relative">
      {/* Cover Photo */}
      <div className="relative h-48 md:h-64 w-full overflow-hidden">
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
          <div className="relative mb-4">
            <div
              className={cn(
                "w-32 h-32 md:w-36 md:h-36 rounded-full overflow-hidden border-4 border-background shadow-xl",
                isLive && "ring-4 ring-rose"
              )}
            >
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
            <div className="absolute bottom-1 right-1">
              {isLive ? (
                <div className="relative">
                  {/* Glow effect */}
                  <div className="absolute inset-0 w-5 h-5 bg-emerald-500 rounded-full animate-ping opacity-75" />
                  <div className="relative w-5 h-5 bg-emerald-500 rounded-full border-2 border-background shadow-lg" />
                </div>
              ) : (
                <div className="w-5 h-5 bg-muted-foreground/50 rounded-full border-2 border-background shadow-lg" />
              )}
            </div>

            {/* Live Badge */}
            {isLive && (
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-rose text-white text-xs font-bold px-4 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
                <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                EN LIVE
              </div>
            )}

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
          <h1 className="font-serif text-3xl md:text-4xl font-medium text-foreground mb-3">
            {profile.username}
          </h1>

          {/* Level Badge */}
          <CreatorLevelBadge
            tier={creatorProgression.currentTier.tier}
            level={creatorProgression.currentTier}
            size="lg"
          />
        </div>
      </div>
    </section>
  );
};

export default CreatorProfileHeader;
