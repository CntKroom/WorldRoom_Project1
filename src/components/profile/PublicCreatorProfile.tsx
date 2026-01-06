import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet";
import { ArrowLeft, Edit3, Eye, Play, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useCreatorLevel } from "@/hooks/useCreatorLevel";
import { useCreatorScheduledLives } from "@/hooks/useScheduledLives";
import ProfileActions from "./ProfileActions";
import ModeratorOption from "./ModeratorOption";
import {
  CreatorProfileHeader,
  CreatorDescription,
  CreatorActions,
  CreatorGallery,
  CreatorStats,
  CreatorLiveSection,
} from "./creator";
import { SendMessageModal } from "@/components/messaging";

interface ProfileData {
  id: string;
  username: string;
  avatar_url: string | null;
  is_creator: boolean;
  creator_bio: string | null;
  creator_tags: string[] | null;
  total_coins_received?: number; // Only available for owners
  cover_photo_url?: string | null;
  creator_description?: string | null;
  created_at?: string;
}

interface PublicCreatorProfileProps {
  profile: ProfileData;
}

const PublicCreatorProfile = ({ profile: initialProfile }: PublicCreatorProfileProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profile, setProfile] = useState(initialProfile);
  const [isLive, setIsLive] = useState(false);
  const [activeLiveId, setActiveLiveId] = useState<string | null>(null);
  const [messagingEnabled, setMessagingEnabled] = useState(false);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  // Determine if current user is the owner
  const isOwner = user?.id === profile.id;

  // Creator level progression
  const creatorProgression = useCreatorLevel(profile.total_coins_received || 0);

  // Scheduled lives
  const { scheduledLives, isLoading: scheduledLoading } = useCreatorScheduledLives(profile.id);

  // Fetch full profile data - use public_profiles view for non-owners
  const fetchProfile = useCallback(async () => {
    // For owners, fetch from profiles table (includes financial data)
    // For others, fetch from public_profiles view (excludes financial data)
    if (isOwner) {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", profile.id)
        .single();

      if (!error && data) {
        setProfile({
          id: data.id,
          username: data.username,
          avatar_url: data.avatar_url,
          is_creator: data.is_creator,
          creator_bio: data.creator_bio,
          creator_tags: data.creator_tags,
          total_coins_received: data.total_coins_received,
          cover_photo_url: data.cover_photo_url,
          creator_description: data.creator_description,
          created_at: data.created_at,
        });
      }
    } else {
      const { data, error } = await supabase
        .from("public_profiles")
        .select("*")
        .eq("id", profile.id)
        .single();

      if (!error && data) {
        setProfile({
          id: data.id,
          username: data.username,
          avatar_url: data.avatar_url,
          is_creator: data.is_creator,
          creator_bio: data.creator_bio,
          creator_tags: data.creator_tags,
          cover_photo_url: data.cover_photo_url,
          creator_description: data.creator_description,
          created_at: data.created_at,
        });
      }
    }
  }, [profile.id, isOwner]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Check if messaging is enabled for this creator
  useEffect(() => {
    const checkMessaging = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("messaging_enabled")
        .eq("id", profile.id)
        .eq("is_creator", true)
        .single();

      setMessagingEnabled(data?.messaging_enabled || false);
    };

    checkMessaging();
  }, [profile.id]);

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
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "lives",
          filter: `creator_id=eq.${profile.id}`,
        },
        (payload) => {
          const newStatus = (payload.new as any)?.status;
          if (newStatus === "live") {
            setIsLive(true);
            setActiveLiveId((payload.new as any)?.id);
          } else if (newStatus === "ended" || payload.eventType === "DELETE") {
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

  return (
    <>
      <Helmet>
        <title>{profile.username} - Créateur | Velours</title>
        <meta
          name="description"
          content={profile.creator_description || profile.creator_bio || `Découvrez ${profile.username} sur Velours`}
        />
      </Helmet>

      <main className="min-h-screen bg-background">
        {/* Fixed Header */}
        <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-background/95 to-transparent backdrop-blur-sm">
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
            className="text-foreground/80 hover:text-foreground bg-background/50 backdrop-blur-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>

          {/* Edit Mode Toggle (Owner only) */}
          {isOwner && (
            <Button
              variant={isEditMode ? "default" : "outline"}
              size="sm"
              onClick={() => setIsEditMode(!isEditMode)}
              className={isEditMode ? "bg-gold text-background hover:bg-gold/90" : "bg-background/50 backdrop-blur-sm"}
            >
              {isEditMode ? (
                <>
                  <Eye className="w-4 h-4 mr-2" />
                  Aperçu
                </>
              ) : (
                <>
                  <Edit3 className="w-4 h-4 mr-2" />
                  Modifier
                </>
              )}
            </Button>
          )}
        </header>

        {/* Edit Mode Banner */}
        {isOwner && isEditMode && (
          <div className="fixed top-16 left-0 right-0 z-40 bg-gold/90 text-background text-center py-2 text-sm font-medium">
            Mode édition activé — Vos modifications sont visibles uniquement par vous
          </div>
        )}

        {/* Profile Content */}
        <div className={`pb-24 ${isOwner && isEditMode ? "pt-8" : ""}`}>
          {/* Header with Cover & Avatar */}
          <CreatorProfileHeader
            profile={profile}
            creatorProgression={creatorProgression}
            isLive={isLive}
            isOwner={isOwner}
            isEditMode={isEditMode}
            onProfileUpdate={fetchProfile}
          />

          {/* Action Buttons (Visitors only) - Favori & Notifier */}
          <CreatorActions
            creatorId={profile.id}
            creatorName={profile.username}
            isLive={isLive}
            activeLiveId={activeLiveId}
            isOwner={isOwner}
          />

          {/* Join Live Button (Visitors only) */}
          {!isOwner && isLive && (
            <div className="px-6 pb-2">
              <Button
                onClick={() => navigate("/")}
                className="w-full py-5 bg-rose hover:bg-rose/90 text-white font-semibold shadow-lg shadow-rose/25"
              >
                <Play className="w-5 h-5 mr-2 fill-white" />
                Rejoindre le live
              </Button>
            </div>
          )}

          {/* Send Message Button (Visitors only, if messaging enabled) */}
          {!isOwner && user && messagingEnabled && (
            <div className="px-6 pb-4">
              <Button
                variant="outline"
                onClick={() => setIsMessageModalOpen(true)}
                className="w-full py-4 border-primary/30 hover:border-primary hover:bg-primary/5"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                Envoyer un message
              </Button>
            </div>
          )}

          {/* Description Section */}
          <CreatorDescription
            creatorId={profile.id}
            description={profile.creator_description || null}
            bio={profile.creator_bio}
            tags={profile.creator_tags}
            isOwner={isOwner}
            isEditMode={isEditMode}
            onUpdate={fetchProfile}
          />

          {/* Live Section */}
          <CreatorLiveSection
            isLive={isLive}
            activeLiveId={activeLiveId}
            scheduledLives={scheduledLives}
            isOwner={isOwner}
          />

          {/* Photo Gallery */}
          <CreatorGallery
            creatorId={profile.id}
            isOwner={isOwner}
            isEditMode={isEditMode}
          />

          {/* Stats */}
          <CreatorStats
            creatorId={profile.id}
            createdAt={profile.created_at}
          />

          {/* Moderator Option - visible only to creators during their live */}
          {!isOwner && user && (
            <div className="mx-6 mt-6">
              <ModeratorOption
                targetUserId={profile.id}
                targetUsername={profile.username}
              />
            </div>
          )}

          {/* Report/Block Actions - Bottom of profile */}
          {!isOwner && user && (
            <div className="mx-6 mt-8 pt-6 border-t border-border/30">
              <ProfileActions
                targetUserId={profile.id}
                targetUsername={profile.username}
                targetUserType="creator"
                variant="bottom"
              />
            </div>
          )}
        </div>

        {/* Send Message Modal */}
        <SendMessageModal
          open={isMessageModalOpen}
          onOpenChange={setIsMessageModalOpen}
          creatorId={profile.id}
          creatorName={profile.username}
          creatorAvatar={profile.avatar_url}
        />
      </main>
    </>
  );
};

export default PublicCreatorProfile;
