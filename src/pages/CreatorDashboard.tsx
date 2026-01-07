import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import {
  Video,
  Calendar,
  Settings,
  Settings2,
  Eye,
  Users,
  User,
  Coins,
  Heart,
  Radio,
  ChevronRight,
  ChevronDown,
  AlertCircle,
  ArrowLeft,
  LogOut,
  Shield,
  Lock,
  History,
  CalendarPlus,
  Ban,
  Crown,
  Inbox,
  HelpCircle,
  MessageSquareOff,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import BottomNav from "@/components/BottomNav";
import RulesModal from "@/components/RulesModal";
import { CreatorLevelBadge, CreatorProgressCard, CreatorLongTermStats } from "@/components/creator";
import { useCreatorLevel } from "@/hooks/useCreatorLevel";
import { useLive, LiveConfig, LiveStats } from "@/hooks/useLive";
import { useLiveSummary, LiveSummaryData } from "@/hooks/useLiveSummary";
import { useScheduledLives } from "@/hooks/useScheduledLives";
import BlockedUsersSection from "@/components/profile/BlockedUsersSection";
import ModeratorsSection from "@/components/profile/ModeratorsSection";
import ForbiddenWordsSection from "@/components/profile/ForbiddenWordsSection";
import ContentPreference from "@/components/profile/ContentPreference";
import CreatorDonationsHistory from "@/components/profile/CreatorDonationsHistory";
import SubscriptionSettings from "@/components/profile/creator/SubscriptionSettings";
import TipNoteSettings from "@/components/profile/creator/TipNoteSettings";
import { MessagingSettings, CreatorInbox } from "@/components/messaging";
import { usePrivateMessages } from "@/hooks/usePrivateMessages";
import {
  PreLiveSetup,
  TechnicalCheck,
  LiveSummary,
  FullscreenLive,
  ScheduledLivesManager,
} from "@/components/live";
import LivesHistory from "@/components/profile/LivesHistory";

interface CreatorProfile {
  username: string;
  avatar_url: string | null;
  koi_coins: number;
  koi_credits: number;
  total_coins_received: number;
  total_xp: number;
  created_at: string;
  creator_country: string | null;
}


type LiveFlowStep = "dashboard" | "setup" | "check" | "live" | "summary" | "schedule";

const CreatorDashboard = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [showDonationsHistory, setShowDonationsHistory] = useState(false);
  const [showLivesHistory, setShowLivesHistory] = useState(false);
  const [showInbox, setShowInbox] = useState(false);

  // Private messages for unread count
  const { conversations, fetchConversations } = usePrivateMessages();
  const totalUnreadMessages = conversations.reduce((acc, c) => acc + c.unreadCount, 0);

  // Fetch conversations on mount and listen for new messages in realtime
  useEffect(() => {
    fetchConversations();

    // Subscribe to new private messages in realtime
    const channel = supabase
      .channel('dashboard-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'private_messages'
        },
        () => {
          // Refresh conversations when a new message arrives
          fetchConversations();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'private_messages'
        },
        () => {
          // Refresh when message is marked as read
          fetchConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchConversations]);
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [livesCount, setLivesCount] = useState(0);

  // Live flow state
  const [liveStep, setLiveStep] = useState<LiveFlowStep>("dashboard");
  const [pendingConfig, setPendingConfig] = useState<LiveConfig | null>(null);
  const [liveSummaryData, setLiveSummaryData] = useState<LiveSummaryData | null>(null);
  const [lastEndedLiveId, setLastEndedLiveId] = useState<string | null>(null);

  // Live hook
  const {
    currentLive,
    hasActiveLive,
    isLoading: liveLoading,
    createLive,
    startLive,
    endLive,
    cancelLive,
    updateLive,
  } = useLive();

  // Separate updating state for edit modal
  const [isUpdating, setIsUpdating] = useState(false);

  // Live summary hook
  const { generateSummary } = useLiveSummary(lastEndedLiveId);

  // Scheduled lives hook
  const {
    scheduledLives,
    isLoading: scheduledLoading,
    scheduleLive,
    updateScheduledLive,
    cancelScheduledLive,
    launchScheduledLive,
  } = useScheduledLives();


  // Creator level progression
  const creatorProgression = useCreatorLevel(profile?.total_coins_received || 0);

  // Sync live state with step - only on mount/initial load
  useEffect(() => {
    if (currentLive && liveStep === "dashboard") {
      if (currentLive.status === "live") {
        setLiveStep("live");
      } else if (currentLive.status === "preparing") {
        setLiveStep("check");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLive?.id]);

  // Fetch profile and check creator status
  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select(
          "username, avatar_url, koi_coins, koi_credits, is_creator, total_coins_received, total_xp, created_at, creator_country"
        )
        .eq("id", user.id)
        .maybeSingle();

      if (data) {
        // SECURITY NOTE: This is_creator check is for UX only (redirect non-creators).
        // Actual security is enforced server-side via RLS policies and database functions:
        // - RLS on 'lives' table requires is_creator=true for INSERT
        // - Functions start_live/end_live verify auth.uid() = creator_id
        // Client-side checks can be bypassed but RLS protects all operations.
        if (!data.is_creator) {
          navigate("/profile");
          return;
        }
        setProfile(data as CreatorProfile);
      }
    };

    const fetchStats = async () => {
      // Fetch favorite count
      const { count: favorites } = await supabase
        .from("user_favorites")
        .select("*", { count: "exact", head: true })
        .eq("creator_id", user.id);

      setFavoriteCount(favorites || 0);

      // Fetch completed lives count (duration > 5 minutes = 300 seconds)
      const { count: lives } = await supabase
        .from("lives")
        .select("*", { count: "exact", head: true })
        .eq("creator_id", user.id)
        .eq("status", "ended")
        .gt("duration_seconds", 300);

      setLivesCount(lives || 0);
    };

    fetchProfile();
    fetchStats();
  }, [user, navigate]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const handleStartLiveFlow = () => {
    setLiveStep("setup");
  };

  const handleScheduleFlow = () => {
    setLiveStep("schedule");
  };

  const handleLaunchScheduledLive = async (liveId: string): Promise<boolean> => {
    const success = await launchScheduledLive(liveId);
    if (success) {
      // Refresh to get the preparing live and go to check step
      setLiveStep("check");
    }
    return success;
  };

  const handleSetupComplete = async (config: LiveConfig) => {
    setPendingConfig(config);
    const liveId = await createLive(config);
    if (liveId) {
      setLiveStep("check");
    }
  };

  const handleTechnicalCheckReady = async (mirrorEnabled: boolean) => {
    // Update mirror setting in database before starting
    if (currentLive) {
      await supabase
        .from("lives")
        .update({ mirror_enabled: mirrorEnabled })
        .eq("id", currentLive.id);
    }
    const success = await startLive();
    if (success) {
      setLiveStep("live");
    }
  };

  const handleCancelLive = async () => {
    await cancelLive();
    setPendingConfig(null);
    setLiveStep("dashboard");
  };

  const handleEndLive = async (): Promise<LiveStats | null> => {
    const liveId = currentLive?.id;
    const stats = await endLive();
    if (stats && liveId) {
      setLastEndedLiveId(liveId);
      // Generate comprehensive summary
      const summaryData = await generateSummary(liveId);
      if (summaryData) {
        setLiveSummaryData(summaryData);
        setLiveStep("summary");
      }
    }
    return stats;
  };

  const handleUpdateLive = async (title: string, tags: string[]): Promise<boolean> => {
    setIsUpdating(true);
    const success = await updateLive(title, tags);
    setIsUpdating(false);
    return success;
  };

  const handleSummaryClose = () => {
    setLiveSummaryData(null);
    setLastEndedLiveId(null);
    setLiveStep("dashboard");
  };

  const handleSignOut = async () => {
    await signOut();
    toast({
      title: "Déconnexion réussie",
      description: "À bientôt !",
    });
    navigate("/");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Chargement...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const isLive = currentLive?.status === "live";

  // Fullscreen live mode - render outside normal layout
  if (liveStep === "live" && currentLive) {
    return (
      <>
        <Helmet>
          <title>En direct - Velours</title>
          <meta name="description" content="Vous êtes en direct sur Velours." />
        </Helmet>
        <FullscreenLive
          live={currentLive}
          isCreator={true}
          koiCredits={profile?.koi_credits || 0}
          onEndLive={handleEndLive}
          onUpdateLive={handleUpdateLive}
          isLoading={liveLoading}
          isUpdating={isUpdating}
        />
      </>
    );
  }

  // Technical check mode - render fullscreen outside normal layout
  if (liveStep === "check" && currentLive) {
    return (
      <>
        <Helmet>
          <title>Vérification technique - Velours</title>
          <meta name="description" content="Vérifiez votre équipement avant de lancer votre live." />
        </Helmet>
        <TechnicalCheck
          videoEnabled={currentLive.videoEnabled}
          audioEnabled={currentLive.audioEnabled}
          mirrorEnabled={currentLive.mirrorEnabled}
          onReady={handleTechnicalCheckReady}
          onCancel={handleCancelLive}
          isLoading={liveLoading}
        />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Tableau de bord créateur - Velours</title>
        <meta
          name="description"
          content="Gérez votre profil, préparez et lancez vos lives sur Velours."
        />
      </Helmet>

      <div className="min-h-screen bg-background pb-24 lg:pb-8">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-lg border-b border-border/50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  if (liveStep !== "dashboard") {
                    if (liveStep === "schedule") {
                      setLiveStep("dashboard");
                    } else {
                      handleCancelLive();
                    }
                  } else {
                    navigate("/");
                  }
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl sm:text-2xl font-serif text-foreground">
                  {liveStep === "check"
                    ? "Vérifications"
                    : liveStep === "setup"
                    ? "Préparer le live"
                    : liveStep === "summary"
                    ? "Résumé"
                    : liveStep === "schedule"
                    ? "Planning"
                    : "Tableau de bord"}
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  {liveStep === "check"
                    ? "Vérifiez votre équipement"
                    : liveStep === "setup"
                    ? "Configurez votre live"
                    : liveStep === "summary"
                    ? "Votre live est terminé"
                    : liveStep === "schedule"
                    ? "Gérez vos lives programmés"
                    : "Gérez votre profil et vos lives"}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-16 sm:pb-6 space-y-6">
          {/* Live Summary Screen */}
          {liveStep === "summary" && liveSummaryData && (
            <LiveSummary 
              summary={liveSummaryData} 
              onClose={handleSummaryClose} 
              creatorTotalCoins={profile?.total_coins_received}
            />
          )}

          {/* Technical Check Screen - now rendered fullscreen above */}

          {/* Setup Screen */}
          {liveStep === "setup" && (
            <PreLiveSetup
              onStartLive={handleSetupComplete}
              onOpenRules={() => setIsRulesOpen(true)}
              isLoading={liveLoading}
            />
          )}

          {/* Schedule Manager Screen */}
          {liveStep === "schedule" && (
            <ScheduledLivesManager
              scheduledLives={scheduledLives}
              isLoading={scheduledLoading}
              onSchedule={scheduleLive}
              onUpdate={updateScheduledLive}
              onCancel={cancelScheduledLive}
              onLaunch={handleLaunchScheduledLive}
              onClose={() => setLiveStep("dashboard")}
            />
          )}

          {/* Dashboard View */}
          {liveStep === "dashboard" && (
            <>
              {/* 1. Identity & Status Header */}
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-start gap-6">
                    {/* Avatar */}
                    <div className="relative shrink-0">
                      <Avatar className="w-20 h-20 sm:w-24 sm:h-24 border-2 border-gold/30">
                        <AvatarImage src={profile?.avatar_url || undefined} />
                        <AvatarFallback className="bg-plum text-foreground text-2xl font-serif">
                          {profile?.username?.charAt(0).toUpperCase() || "C"}
                        </AvatarFallback>
                      </Avatar>
                      {/* Live indicator */}
                      <div
                        className={cn(
                          "absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-card flex items-center justify-center",
                          isLive ? "bg-crimson animate-pulse" : "bg-muted"
                        )}
                      >
                        <Radio className="w-3 h-3 text-foreground" />
                      </div>
                    </div>

                    {/* Stats column - right of avatar */}
                    <div className="flex flex-col gap-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Heart className="w-4 h-4 text-crimson" />
                        <span className="font-medium text-foreground">{favoriteCount}</span>
                        <span className="text-muted-foreground">followers</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Video className="w-4 h-4 text-gold" />
                        <span className="font-medium text-foreground">{livesCount}</span>
                        <span className="text-muted-foreground">lives</span>
                      </div>
                      {profile?.creator_country && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-plum-light" />
                          <span className="text-muted-foreground">{profile.creator_country}</span>
                        </div>
                      )}
                      {profile?.created_at && (
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-rose" />
                          <span className="text-muted-foreground">
                            {formatDistanceToNow(new Date(profile.created_at), { addSuffix: false, locale: fr })}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Spacer */}
                    <div className="flex-1" />

                    {/* Name & Badge + CTA */}
                    <div className="hidden sm:flex flex-col items-end gap-3">
                      <div className="flex items-center gap-2">
                        <h2 className="text-2xl font-serif text-foreground">
                          {profile?.username || "Créateur"}
                        </h2>
                        <CreatorLevelBadge
                          tier={creatorProgression.currentTier.tier}
                          level={creatorProgression.currentTier}
                          size="md"
                        />
                      </div>
                      <Button
                        onClick={handleStartLiveFlow}
                        disabled={hasActiveLive}
                        size="lg"
                        className={cn(
                          "bg-gradient-to-r from-crimson to-crimson-glow hover:from-crimson-glow hover:to-crimson",
                          "text-foreground font-medium px-8 glow-crimson",
                          "disabled:opacity-50 disabled:cursor-not-allowed"
                        )}
                      >
                        <Video className="w-5 h-5 mr-2" />
                        Lancer un live
                      </Button>
                    </div>
                  </div>

                  {/* Mobile: Name & Badge below */}
                  <div className="sm:hidden mt-4 flex items-center gap-2">
                    <h2 className="text-xl font-serif text-foreground">
                      {profile?.username || "Créateur"}
                    </h2>
                    <CreatorLevelBadge
                      tier={creatorProgression.currentTier.tier}
                      level={creatorProgression.currentTier}
                      size="sm"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* 2. Quick Actions */}
              <div className="grid grid-cols-4 gap-3">
                <Button
                  variant="outline"
                  className="h-auto py-4 flex-col gap-2 border-border/50 hover:border-gold/50 hover:bg-gold/5"
                  onClick={handleScheduleFlow}
                >
                  <Calendar className="w-5 h-5 text-gold" />
                  <span className="text-xs">Planning</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto py-4 flex-col gap-2 border-border/50 hover:border-plum/50 hover:bg-plum/5"
                  onClick={() => navigate("/personal-space")}
                >
                  <Coins className="w-5 h-5 text-plum-light" />
                  <span className="text-xs">Espace perso</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto py-4 flex-col gap-2 border-border/50 hover:border-crimson/50 hover:bg-crimson/5"
                  onClick={() => {
                    if (user?.id) {
                      navigate(`/creator/${user.id}`);
                    } else {
                      toast({
                        title: "Erreur",
                        description: "Impossible d'accéder au profil public",
                        variant: "destructive",
                      });
                    }
                  }}
                >
                  <Eye className="w-5 h-5 text-gold" />
                  <span className="text-xs">Profil public</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-auto py-4 flex-col gap-2 border-border/50 hover:border-rose/50 hover:bg-rose/5 relative"
                  onClick={() => setShowInbox(true)}
                >
                  {totalUnreadMessages > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-1 -left-1 h-5 min-w-5 px-1.5 text-[10px] flex items-center justify-center"
                    >
                      {totalUnreadMessages > 99 ? "99+" : totalUnreadMessages}
                    </Badge>
                  )}
                  <Inbox className="w-5 h-5 text-rose" />
                  <span className="text-xs">Messages</span>
                </Button>
              </div>

              {/* 4. Creator Level Progression & Wallet */}
              <CreatorProgressCard
                progression={creatorProgression}
                koiCredits={profile?.koi_credits || 0}
              />

              <Separator className="my-2" />

              {/* 4. Long-Term Statistics */}
              <CreatorLongTermStats />

              <Separator className="my-2" />

              {/* 5. Subscription & Tip Note Settings & Messaging */}
              <SubscriptionSettings />
              <TipNoteSettings />
              <MessagingSettings />

              {/* 6. Creator Inbox */}
              <div id="creator-inbox">
                <CreatorInbox />
              </div>

              {/* 6. Moderation Section */}
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="font-serif text-lg flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Modération
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 p-0">
                  {/* Moderators subsection */}
                  <Collapsible>
                    <CollapsibleTrigger className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors group">
                      <div className="flex items-center gap-3">
                        <Shield className="w-5 h-5 text-gold" />
                        <span className="text-sm font-medium">Modérateurs</span>
                      </div>
                      <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="px-4 pb-4">
                      <ModeratorsSection compact />
                    </CollapsibleContent>
                  </Collapsible>

                  <div className="px-4">
                    <Separator />
                  </div>

                  {/* Blocked users subsection */}
                  <Collapsible>
                    <CollapsibleTrigger className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors group">
                      <div className="flex items-center gap-3">
                        <Ban className="w-5 h-5 text-muted-foreground" />
                        <span className="text-sm font-medium">Utilisateurs bloqués</span>
                      </div>
                      <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="px-4 pb-4">
                      <BlockedUsersSection compact />
                    </CollapsibleContent>
                  </Collapsible>

                  <div className="px-4">
                    <Separator />
                  </div>

                  {/* Forbidden words subsection */}
                  <Collapsible>
                    <CollapsibleTrigger className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors group">
                      <div className="flex items-center gap-3">
                        <MessageSquareOff className="w-5 h-5 text-crimson" />
                        <span className="text-sm font-medium">Mots interdits</span>
                      </div>
                      <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="px-4 pb-4">
                      <ForbiddenWordsSection compact />
                    </CollapsibleContent>
                  </Collapsible>
                </CardContent>
              </Card>

              {/* 6. Account Management */}
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="font-serif text-lg flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Gestion du compte
                  </CardTitle>
                </CardHeader>
                <CardContent className="divide-y divide-border/10 p-0">
                  <button 
                    onClick={() => setShowDonationsHistory(true)}
                    className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <History className="w-5 h-5 text-primary" />
                      <span className="text-sm font-semibold text-foreground">Historique des dons</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </button>

                  <button 
                    onClick={() => setShowLivesHistory(true)}
                    className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Video className="w-5 h-5 text-crimson" />
                      <span className="text-sm font-semibold text-foreground">Historique des lives</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </button>

                  <div className="py-2 px-4">
                    <Separator />
                  </div>

                  <button 
                    onClick={() => navigate("/settings/account")}
                    className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-primary" />
                      <span className="text-sm font-semibold text-foreground">Compte</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </button>

                  <button 
                    onClick={() => navigate("/settings/preferences")}
                    className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Settings2 className="w-5 h-5 text-primary" />
                      <span className="text-sm font-semibold text-foreground">Préférences</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </button>

                  <button 
                    onClick={() => navigate("/settings/security")}
                    className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Lock className="w-5 h-5 text-primary" />
                      <span className="text-sm font-semibold text-foreground">Sécurité & confidentialité</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </button>

                  <button 
                    onClick={() => navigate("/settings/help")}
                    className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <HelpCircle className="w-5 h-5 text-primary" />
                      <span className="text-sm font-semibold text-foreground">Aide</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </button>
                </CardContent>
              </Card>
            </>
          )}
        </main>

        {/* Sticky CTA Button - Mobile (only on dashboard) */}
        {liveStep === "dashboard" && (
          <div className="fixed bottom-20 left-4 right-4 sm:hidden z-30">
            <Button
              onClick={handleStartLiveFlow}
              disabled={hasActiveLive}
              size="lg"
              className={cn(
                "w-full bg-gradient-to-r from-crimson to-crimson-glow hover:from-crimson-glow hover:to-crimson",
                "text-foreground font-medium glow-crimson",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              <Video className="w-5 h-5 mr-2" />
              Lancer un live
            </Button>
          </div>
        )}

        {/* Bottom Navigation */}
        <BottomNav onRulesClick={() => setIsRulesOpen(true)} />

        {/* Rules Modal */}
        <RulesModal
          isOpen={isRulesOpen}
          onClose={() => setIsRulesOpen(false)}
        />

        {/* Donations History Modal */}
        <CreatorDonationsHistory
          isOpen={showDonationsHistory}
          onClose={() => setShowDonationsHistory(false)}
        />

        {/* Lives History Modal */}
        <LivesHistory
          isOpen={showLivesHistory}
          onClose={() => setShowLivesHistory(false)}
        />

        {/* Inbox Modal */}
        <Dialog open={showInbox} onOpenChange={(open) => {
          setShowInbox(open);
          if (!open) {
            // Refresh conversations when closing to update unread count
            fetchConversations();
          }
        }}>
          <DialogContent className="max-w-lg max-h-[80vh] overflow-hidden p-0">
            <div className="px-6 py-6 overflow-y-auto max-h-[calc(80vh-20px)]">
              <CreatorInbox />
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default CreatorDashboard;
