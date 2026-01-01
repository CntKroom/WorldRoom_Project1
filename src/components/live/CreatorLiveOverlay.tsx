import { useState, useEffect, useCallback } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  MessageSquare,
  MessageSquareOff,
  Radio,
  Users,
  Fish,
  PhoneOff,
  Loader2,
  List,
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
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import type { LiveSession, LiveStats } from "@/hooks/useLive";
import DonationsHistory from "./DonationsHistory";

interface CreatorLiveOverlayProps {
  live: LiveSession;
  koiCredits: number;
  onEndLive: () => Promise<LiveStats | null>;
  onToggleMute: () => void;
  onToggleAudioReturn: () => void;
  onToggleChat: () => void;
  isMuted: boolean;
  isAudioReturnMuted: boolean;
  isChatEnabled: boolean;
  isLoading: boolean;
}

const CreatorLiveOverlay = ({
  live,
  koiCredits,
  onEndLive,
  onToggleMute,
  onToggleAudioReturn,
  onToggleChat,
  isMuted,
  isAudioReturnMuted,
  isChatEnabled,
  isLoading,
}: CreatorLiveOverlayProps) => {
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [showDonationsHistory, setShowDonationsHistory] = useState(false);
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
      {/* Tap area to show overlay */}
      <div
        className="absolute inset-0 z-10"
        onClick={handleTap}
      />

      {/* Overlay container */}
      <div
        className={cn(
          "absolute inset-0 z-20 pointer-events-none transition-opacity duration-300",
          isOverlayVisible ? "opacity-100" : "opacity-0"
        )}
      >
        {/* Top stats bar */}
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-background/80 to-transparent pointer-events-auto">
          <div className="flex items-center justify-between gap-2">
            {/* Live indicator with duration */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-crimson text-foreground">
              <Radio className="w-4 h-4 animate-pulse" />
              <span className="text-sm font-mono">
                {formatDuration(duration)}
              </span>
            </div>

            {/* Viewers count */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/60 backdrop-blur-sm">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-foreground">{live.viewerCount}</span>
            </div>
          </div>

          {/* Stats row */}
          <div className="flex items-center justify-center gap-3 mt-4">
            {/* Total donations received since live start */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gold/20 backdrop-blur-sm">
              <Fish className="w-4 h-4 text-gold" />
              <span className="text-sm font-semibold text-gold">{totalDonations}</span>
            </div>
            {/* Donations history button */}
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
          </div>
        </div>

        {/* Bottom control bar */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background/80 to-transparent pointer-events-auto">
          <div className="flex items-center justify-center gap-4">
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
                "w-14 h-14 rounded-full p-0 bg-background/60 backdrop-blur-sm border-border/50",
                isMuted && "border-destructive bg-destructive/20"
              )}
            >
              {isMuted ? (
                <MicOff className="w-6 h-6 text-destructive" />
              ) : (
                <Mic className="w-6 h-6" />
              )}
            </Button>

            {/* Audio return toggle */}
            <Button
              variant="outline"
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                onToggleAudioReturn();
                resetHideTimer();
              }}
              className={cn(
                "w-14 h-14 rounded-full p-0 bg-background/60 backdrop-blur-sm border-border/50",
                isAudioReturnMuted && "border-muted-foreground bg-muted/40"
              )}
            >
              {isAudioReturnMuted ? (
                <VolumeX className="w-6 h-6 text-muted-foreground" />
              ) : (
                <Volume2 className="w-6 h-6" />
              )}
            </Button>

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
                "w-14 h-14 rounded-full p-0 bg-background/60 backdrop-blur-sm border-border/50",
                !isChatEnabled && "border-muted-foreground bg-muted/40"
              )}
            >
              {isChatEnabled ? (
                <MessageSquare className="w-6 h-6" />
              ) : (
                <MessageSquareOff className="w-6 h-6 text-muted-foreground" />
              )}
            </Button>

            {/* End live button */}
            <Button
              variant="destructive"
              size="lg"
              onClick={(e) => {
                e.stopPropagation();
                setShowEndConfirm(true);
              }}
              disabled={isLoading}
              className="w-14 h-14 rounded-full p-0"
            >
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <PhoneOff className="w-6 h-6" />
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
    </>
  );
};

export default CreatorLiveOverlay;
