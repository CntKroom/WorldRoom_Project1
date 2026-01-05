import { useState, useEffect, useCallback } from "react";
import {
  Mic,
  MicOff,
  VolumeX,
  MessageSquare,
  MessageSquareOff,
  Radio,
  Users,
  Fish,
  PhoneOff,
  Loader2,
  List,
  Ban,
  Settings2,
  Timer,
  TimerOff,
  FlipHorizontal2,
  Camera,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import type { LiveSession, LiveStats } from "@/hooks/useLive";
import DonationsHistory from "./DonationsHistory";
import EditLiveModal from "./EditLiveModal";
import ViewersList from "./ViewersList";
import MutedUsersList from "./MutedUsersList";
import BlockedUsersList from "./BlockedUsersList";

interface CreatorLiveOverlayProps {
  live: LiveSession;
  koiCredits: number;
  onEndLive: () => Promise<LiveStats | null>;
  onToggleMute: () => void;
  onToggleAudioReturn: () => void;
  onToggleChat: () => void;
  onToggleSlowChat: () => void;
  onToggleMirror: () => void;
  onSwitchCamera: () => void;
  onSelectCamera: (deviceId: string) => void;
  onUpdateLive: (title: string, tags: string[]) => Promise<boolean>;
  isMuted: boolean;
  isAudioReturnMuted: boolean;
  isChatEnabled: boolean;
  isSlowChatEnabled: boolean;
  isMirrored: boolean;
  availableCameras: MediaDeviceInfo[];
  isLoading: boolean;
  isUpdating: boolean;
}

const CreatorLiveOverlay = ({
  live,
  koiCredits,
  onEndLive,
  onToggleMute,
  onToggleAudioReturn,
  onToggleChat,
  onToggleSlowChat,
  onToggleMirror,
  onSwitchCamera,
  onSelectCamera,
  onUpdateLive,
  isMuted,
  isAudioReturnMuted,
  isChatEnabled,
  isSlowChatEnabled,
  isMirrored,
  availableCameras,
  isLoading,
  isUpdating,
}: CreatorLiveOverlayProps) => {
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDonationsHistory, setShowDonationsHistory] = useState(false);
  const [showViewersList, setShowViewersList] = useState(false);
  const [showMutedUsers, setShowMutedUsers] = useState(false);
  const [showBlockedUsers, setShowBlockedUsers] = useState(false);
  const [duration, setDuration] = useState(0);
  const [isOverlayVisible, setIsOverlayVisible] = useState(true);
  const [hideTimeout, setHideTimeout] = useState<NodeJS.Timeout | null>(null);
  const [totalDonations, setTotalDonations] = useState(0);

  // Fetch and subscribe to donations since live started
  useEffect(() => {
    if (!live.creatorId || !live.startedAt) return;

    const fetchInitialDonations = async () => {
      const { data } = await supabase
        .from("koi_transactions")
        .select("amount")
        .eq("user_id", live.creatorId)
        .eq("type", "tip_received")
        .gte("created_at", live.startedAt);

      if (data) {
        const total = data.reduce((sum, tx) => sum + tx.amount, 0);
        setTotalDonations(total);
      }
    };

    fetchInitialDonations();

    // Subscribe to new donations in real-time
    const channel = supabase
      .channel(`creator-donations-${live.creatorId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "koi_transactions",
          filter: `user_id=eq.${live.creatorId}`,
        },
        (payload) => {
          const tx = payload.new as any;
          if (tx.type === "tip_received") {
            setTotalDonations((prev) => prev + tx.amount);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [live.creatorId, live.startedAt]);

  // Format duration as HH:MM:SS
  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Timer for duration
  useEffect(() => {
    if (live.status !== "live") return;

    const interval = setInterval(() => {
      if (live.startedAt) {
        const startTime = new Date(live.startedAt).getTime();
        const now = Date.now();
        setDuration(Math.floor((now - startTime) / 1000));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [live.status, live.startedAt]);

  // Auto-hide overlay after inactivity
  const resetHideTimer = useCallback(() => {
    if (hideTimeout) {
      clearTimeout(hideTimeout);
    }
    setIsOverlayVisible(true);
    const timeout = setTimeout(() => {
      setIsOverlayVisible(false);
    }, 4000);
    setHideTimeout(timeout);
  }, [hideTimeout]);

  useEffect(() => {
    resetHideTimer();
    return () => {
      if (hideTimeout) {
        clearTimeout(hideTimeout);
      }
    };
  }, []);

  const handleTap = () => {
    if (!isOverlayVisible) {
      setIsOverlayVisible(true);
    }
    resetHideTimer();
  };

  const handleEndLive = async () => {
    setShowEndConfirm(false);
    await onEndLive();
  };

  return (
    <>
      {/* Tap area to show overlay - positioned above the comments area (top 55% of screen) */}
      <div
        className="absolute inset-x-0 top-0 bottom-[45%] z-10"
        onClick={handleTap}
      />

      {/* Permanent stats - always visible (only viewers and coins) */}
      <div className="absolute top-0 left-0 right-0 p-4 z-30 pointer-events-none">
        <div className="flex items-center justify-between gap-2">
          {/* Koi Coins received - left */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/60 backdrop-blur-sm">
            <Fish className="w-4 h-4 text-gold" />
            <span className="text-sm font-semibold text-gold">{totalDonations}</span>
          </div>

          {/* Viewers count - right - clickable */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowViewersList(true);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/60 backdrop-blur-sm hover:bg-background/80 transition-colors pointer-events-auto"
          >
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-foreground">{live.viewerCount}</span>
          </button>
        </div>
      </div>

      {/* Overlay container - for controls that hide */}
      <div
        className={cn(
          "absolute inset-0 z-20 pointer-events-none transition-opacity duration-300",
          isOverlayVisible ? "opacity-100" : "opacity-0"
        )}
      >
        {/* Top bar with donations history and duration */}
        <div className="absolute top-14 left-0 right-0 px-4 pointer-events-auto">
          <div className="flex items-center justify-between">
            {/* Donations history button - left */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowDonationsHistory(true);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/60 backdrop-blur-sm hover:bg-background/80 transition-colors"
            >
              <List className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-foreground">Dons</span>
            </button>

            {/* Live indicator with duration - right */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-crimson text-foreground">
              <Radio className="w-4 h-4 animate-pulse" />
              <span className="text-sm font-mono">
                {formatDuration(duration)}
              </span>
            </div>
          </div>

          {/* Row 1: Modifier (sous Dons) à gauche, Bloqués à droite */}
          <div className="flex justify-between mt-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowEditModal(true);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/60 backdrop-blur-sm hover:bg-background/80 transition-colors"
            >
              <Settings2 className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-foreground">Modifier</span>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowBlockedUsers(true);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/60 backdrop-blur-sm hover:bg-background/80 transition-colors"
            >
              <Ban className="w-4 h-4 text-crimson" />
              <span className="text-sm text-foreground">Bloqués</span>
            </button>
          </div>
          
          {/* Row 2: Commenter à gauche, Muets à droite */}
          <div className="flex justify-between mt-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                window.dispatchEvent(new CustomEvent('toggle-creator-chat-input'));
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/60 backdrop-blur-sm hover:bg-background/80 transition-colors"
            >
              <MessageSquare className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-foreground">Commenter</span>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMutedUsers(true);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/60 backdrop-blur-sm hover:bg-background/80 transition-colors"
            >
              <VolumeX className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-foreground">Muets</span>
            </button>
          </div>
          
          {/* Row 3: Activer/Désactiver commentaires à gauche */}
          <div className="flex justify-start mt-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleChat();
                resetHideTimer();
              }}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-sm transition-colors",
                isChatEnabled 
                  ? "bg-background/60 hover:bg-background/80" 
                  : "bg-destructive/20 border border-destructive"
              )}
            >
              {isChatEnabled ? (
                <MessageSquare className="w-4 h-4 text-muted-foreground" />
              ) : (
                <MessageSquareOff className="w-4 h-4 text-destructive" />
              )}
              <span className="text-sm text-foreground">
                {isChatEnabled ? "Désactiver chat" : "Activer chat"}
              </span>
            </button>
          </div>
          
          {/* Row 4: Activer/Désactiver slow chat à gauche */}
          <div className="flex justify-start mt-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleSlowChat();
                resetHideTimer();
              }}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-sm transition-colors",
                isSlowChatEnabled 
                  ? "bg-gold/20 border border-gold" 
                  : "bg-background/60 hover:bg-background/80"
              )}
            >
              {isSlowChatEnabled ? (
                <Timer className="w-4 h-4 text-gold" />
              ) : (
                <TimerOff className="w-4 h-4 text-muted-foreground" />
              )}
              <span className="text-sm text-foreground">
                {isSlowChatEnabled ? "Désactiver slow" : "Activer slow"}
              </span>
            </button>
          </div>
        </div>
        {/* Right side vertical control bar */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-auto">
          <div className="flex flex-col items-center gap-3">
            {/* Chat toggle */}
            <Button
              variant="outline"
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                onToggleChat();
                resetHideTimer();
              }}
              className={cn(
                "w-12 h-12 rounded-full p-0 bg-background/60 backdrop-blur-sm border-border/50",
                !isChatEnabled && "border-destructive bg-destructive/20"
              )}
            >
              {isChatEnabled ? (
                <MessageSquare className="w-5 h-5" />
              ) : (
                <MessageSquareOff className="w-5 h-5 text-destructive" />
              )}
            </Button>

            {/* Slow chat toggle */}
            <Button
              variant="outline"
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSlowChat();
                resetHideTimer();
              }}
              className={cn(
                "w-12 h-12 rounded-full p-0 bg-background/60 backdrop-blur-sm border-border/50",
                isSlowChatEnabled && "border-gold bg-gold/20"
              )}
            >
              {isSlowChatEnabled ? (
                <Timer className="w-5 h-5 text-gold" />
              ) : (
                <TimerOff className="w-5 h-5" />
              )}
            </Button>

            {/* Mic toggle */}
            <Button
              variant="outline"
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMute();
                resetHideTimer();
              }}
              className={cn(
                "w-12 h-12 rounded-full p-0 bg-background/60 backdrop-blur-sm border-border/50",
                isMuted && "border-destructive bg-destructive/20"
              )}
            >
              {isMuted ? (
                <MicOff className="w-5 h-5 text-destructive" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </Button>

            {/* Mirror toggle */}
            <Button
              variant="outline"
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMirror();
                resetHideTimer();
              }}
              className={cn(
                "w-12 h-12 rounded-full p-0 bg-background/60 backdrop-blur-sm border-border/50",
                isMirrored && "border-primary bg-primary/20"
              )}
            >
              <FlipHorizontal2 className={cn("w-5 h-5", isMirrored && "text-primary")} />
            </Button>

            {/* Camera switch with dropdown overlay */}
            <div className="relative">
              <Button
                variant="outline"
                size="lg"
                onClick={(e) => {
                  e.stopPropagation();
                  onSwitchCamera();
                  resetHideTimer();
                }}
                className="w-12 h-12 rounded-full p-0 bg-background/60 backdrop-blur-sm border-border/50"
              >
                <Camera className="w-5 h-5" />
              </Button>
              
              {/* Camera selector - small button overlapping top-right */}
              {availableCameras.length > 1 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => e.stopPropagation()}
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-background/80 backdrop-blur-sm border border-border/50 p-0 hover:bg-background"
                    >
                      <ChevronDown className="w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent 
                    align="end" 
                    side="left"
                    className="bg-card border-border z-50"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {availableCameras.map((camera, index) => (
                      <DropdownMenuItem
                        key={camera.deviceId}
                        onClick={() => {
                          onSelectCamera(camera.deviceId);
                          resetHideTimer();
                        }}
                        className="text-sm"
                      >
                        {camera.label || `Caméra ${index + 1}`}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            {/* End live button */}
            <Button
              variant="destructive"
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                setShowEndConfirm(true);
              }}
              disabled={isLoading}
              className="w-12 h-12 rounded-full p-0 mt-2"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <PhoneOff className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* End Live Confirmation */}
      <AlertDialog open={showEndConfirm} onOpenChange={setShowEndConfirm}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Terminer le live ?</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir terminer votre live ? Cette action est
              irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border">Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleEndLive}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Terminer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Donations History Panel */}
      <DonationsHistory
        liveId={live.id}
        creatorId={live.creatorId}
        liveStartedAt={live.startedAt}
        isOpen={showDonationsHistory}
        onClose={() => setShowDonationsHistory(false)}
      />

      {/* Edit Live Modal */}
      <EditLiveModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        currentTitle={live.title}
        currentTags={live.tags}
        onSave={onUpdateLive}
        isLoading={isUpdating}
      />

      {/* Viewers List Panel */}
      <ViewersList
        liveId={live.id}
        isOpen={showViewersList}
        onClose={() => setShowViewersList(false)}
      />

      {/* Muted Users Panel */}
      <MutedUsersList
        liveId={live.id}
        isOpen={showMutedUsers}
        onClose={() => setShowMutedUsers(false)}
      />

      {/* Blocked Users Panel */}
      <BlockedUsersList
        isOpen={showBlockedUsers}
        onClose={() => setShowBlockedUsers(false)}
      />
    </>
  );
};

export default CreatorLiveOverlay;
