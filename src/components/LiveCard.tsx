import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Coins, Volume2, VolumeX, ArrowLeftRight, Send, Gift, Radio, MessageSquareHeart } from "lucide-react";
import { Live } from "@/data/mockLives";
import { cn } from "@/lib/utils";
import ChatOverlay, { ChatOverlayRef } from "./ChatOverlay";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import MobileDonationPopover from "./MobileDonationPopover";
import { CreatorLevelBadge } from "@/components/creator";
import { CREATOR_TIERS } from "@/lib/creatorLevels";
import EndOfLiveOverlay from "./live/EndOfLiveOverlay";
import TipNoteModal from "./live/TipNoteModal";
import TipNoteDisplay from "./live/TipNoteDisplay";

interface LiveCardProps {
  live: Live;
  isActive: boolean;
  isFocusMode: boolean;
  isLayoutInverted?: boolean;
  onLayoutInvertedChange?: (inverted: boolean) => void;
  isMuted?: boolean;
  onMuteChange?: (muted: boolean) => void;
  isEnded?: boolean;
  onEndOfLiveTransition?: () => void;
}

const LiveCard = ({ live, isActive, isFocusMode, isLayoutInverted: externalLayoutInverted, onLayoutInvertedChange, isMuted: externalMuted, onMuteChange, isEnded = false, onEndOfLiveTransition }: LiveCardProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [internalMuted, setInternalMuted] = useState(true);
  
  // Use external mute state if provided, otherwise use internal
  const isMuted = externalMuted !== undefined ? externalMuted : internalMuted;
  const setIsMuted = onMuteChange || setInternalMuted;
  const [showOverlay, setShowOverlay] = useState(true);
  const [internalLayoutInverted, setInternalLayoutInverted] = useState(false);
  const [showDonationPopover, setShowDonationPopover] = useState(false);
  const [showTipNoteModal, setShowTipNoteModal] = useState(false);

  // Live settings (viewer-side) — polled + realtime so it updates without leaving the live
  const [chatEnabled, setChatEnabled] = useState(true);
  const [slowChatEnabled, setSlowChatEnabled] = useState(false);

  const chatOverlayRef = useRef<ChatOverlayRef>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Use external state if provided, otherwise use internal
  const isLayoutInverted = externalLayoutInverted !== undefined ? externalLayoutInverted : internalLayoutInverted;
  const setIsLayoutInverted = onLayoutInvertedChange || setInternalLayoutInverted;

  const handleSendCoin = () => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour envoyer des coins.",
        variant: "destructive",
      });
      return;
    }

    supabase.rpc("spend_koi_coins", {
      p_user_id: user.id,
      p_amount: 1,
      p_type: "tip_sent",
      p_metadata: { creator_id: live.creatorId, tip_amount: 1 },
    }).then(({ error }) => {
      if (error?.message?.includes("Insufficient")) {
        toast({
          title: "Solde insuffisant",
          description: "Vous n'avez plus assez de coins.",
          variant: "destructive",
        });
      }
    });
  };

  // Hide overlay after 5 seconds when card becomes active
  useEffect(() => {
    if (isActive) {
      setShowOverlay(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setShowOverlay(false);
      }, 5000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isActive]);

  // Keep live moderation settings updated while watching this live
  useEffect(() => {
    if (!isActive) return;
    if (!live?.id) return;

    let cancelled = false;

    const fetchSettings = async () => {
      const { data, error } = await supabase
        .from("lives")
        .select("chat_enabled, slow_chat_enabled")
        .eq("id", live.id)
        .maybeSingle();

      if (error) {
        console.warn("[LiveCard] fetchSettings error", error);
        return;
      }

      if (!cancelled && data) {
        setChatEnabled(data.chat_enabled);
        setSlowChatEnabled(data.slow_chat_enabled);
      }
    };

    fetchSettings();
    const pollId = setInterval(fetchSettings, 2000);

    const channel = supabase
      .channel(`livecard-settings-${live.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "lives", filter: `id=eq.${live.id}` },
        (payload) => {
          const row = payload.new as any;
          if (row.chat_enabled !== undefined) setChatEnabled(row.chat_enabled);
          if (row.slow_chat_enabled !== undefined) setSlowChatEnabled(row.slow_chat_enabled);
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      clearInterval(pollId);
      supabase.removeChannel(channel);
    };
  }, [isActive, live?.id]);


  const handleTap = () => {
    setShowOverlay(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setShowOverlay(false), 5000);
  };

  return (
    <div className="relative h-screen w-full snap-start lg:snap-none overflow-hidden flex" onClick={handleTap}>
      {/* Video Container - Centered on desktop */}
      <div 
        className="relative h-full w-full lg:w-auto lg:aspect-[9/16] lg:mx-auto lg:max-h-screen"
      >
        {/* Background Image/Video */}
        <div className="absolute inset-0">
          {/* Placeholder gradient for real lives without video stream */}
          {live.isLive && !live.thumbnail?.includes('unsplash') ? (
            <div className="h-full w-full bg-gradient-to-br from-crimson/30 via-background to-plum/30 flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-crimson/20 border-2 border-crimson/50 flex items-center justify-center animate-pulse">
                  <Radio className="w-12 h-12 text-crimson" />
                </div>
                <p className="text-lg font-serif text-foreground/80">{live.streamerName}</p>
                <p className="text-sm text-muted-foreground mt-1">{live.title}</p>
              </div>
            </div>
          ) : (
            <img 
              src={live.thumbnail} 
              alt={live.title}
              className="h-full w-full object-cover"
            />
          )}
          {/* Gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-transparent to-transparent" />
        </div>

        {/* Suggestion Text */}
        {live.suggestion && isActive && !isFocusMode && (
          <div className="absolute top-1/3 left-0 right-0 px-8 animate-fade-in-up">
            <p className="text-center font-serif text-2xl italic text-foreground/90 text-glow">
              "{live.suggestion}"
            </p>
          </div>
        )}


        {/* Top Bar - Mobile/Tablet only */}
        {!isFocusMode && (
          <div className="absolute top-0 left-0 right-16 p-4 flex items-center z-10 lg:hidden">
            <div className="flex items-center gap-3">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  if (live.creatorId) {
                    navigate(`/creator/${live.creatorId}`);
                  }
                }}
                className="relative cursor-pointer transition-transform hover:scale-105"
              >
                <img 
                  src={live.avatar} 
                  alt={live.streamerName}
                  className="w-12 h-12 rounded-full border-2 border-crimson object-cover"
                />
              </button>
              <div className={cn(
                "transition-opacity duration-500",
                showOverlay ? "opacity-100" : "opacity-0"
              )}>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-lg font-medium">{live.streamerName}</h3>
                  {live.creatorTier && (
                    <CreatorLevelBadge 
                      tier={live.creatorTier} 
                      level={CREATOR_TIERS[live.creatorTier]} 
                      size="sm"
                      showLabel={false}
                    />
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{live.title}</p>
              </div>
            </div>
          </div>
        )}

        {/* Tags - Mobile/Tablet only with fade */}
        {!isFocusMode && (
          <div className={cn(
            "absolute top-20 left-0 right-0 px-4 flex gap-2 overflow-x-auto hide-scrollbar transition-opacity duration-500 lg:hidden",
            showOverlay ? "opacity-100" : "opacity-0"
          )}>
            {live.tags.map((tag) => (
              <span 
                key={tag}
                className="shrink-0 px-3 py-1 rounded-full bg-plum/60 backdrop-blur-sm text-xs font-medium text-gold-soft border border-gold/20"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Side Actions - Mobile/Tablet only */}
        <div className={cn(
          "absolute bottom-36 flex flex-col items-center gap-3 z-20 lg:hidden transition-all duration-300",
          isLayoutInverted ? "left-4" : "right-4"
        )}>
          {/* Coin Button - Only if logged in */}
          {user && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                handleSendCoin();
              }}
              className="p-4 rounded-full bg-gold/20 backdrop-blur-sm border border-gold/50 transition-all active:scale-90 active:bg-gold/40 glow-gold"
            >
              <Coins className="w-8 h-8 text-gold-bright" />
            </button>
          )}
          {/* Tip Note Button - Only if logged in */}
          {user && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowTipNoteModal(true);
              }}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-crimson/30 to-plum/30 backdrop-blur-sm border border-crimson/40 transition-all hover:bg-crimson/40 active:scale-90"
            >
              <MessageSquareHeart className="w-5 h-5 text-crimson" />
            </button>
          )}
          {/* Donation Button - Only if logged in */}
          {user && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowDonationPopover(true);
              }}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-gold/30 to-crimson/30 backdrop-blur-sm border border-gold/40 transition-all hover:bg-gold/40 active:scale-90"
            >
              <Gift className="w-5 h-5 text-gold" />
            </button>
          )}
          {/* Toggle Layout Button - Only if logged in */}
          {user && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsLayoutInverted(!isLayoutInverted);
              }}
              className="px-4 py-2 rounded-full bg-background/40 backdrop-blur-sm border border-border/50 transition-all hover:bg-background/60 active:scale-90"
            >
              <ArrowLeftRight className="w-5 h-5 text-muted-foreground" />
            </button>
          )}
          {/* Mute Button - Oval */}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setIsMuted(!isMuted);
            }}
            className="px-4 py-2 rounded-full bg-background/40 backdrop-blur-sm border border-border/50 transition-all hover:bg-background/60"
          >
            {isMuted ? (
              <VolumeX className="w-6 h-6" />
            ) : (
              <Volume2 className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Donation Popover */}
        <MobileDonationPopover 
          isOpen={showDonationPopover} 
          onClose={() => setShowDonationPopover(false)}
          creatorId={live.creatorId}
        />

        {/* Tip Note Modal */}
        <TipNoteModal
          isOpen={showTipNoteModal}
          onClose={() => setShowTipNoteModal(false)}
          liveId={live.id}
          creatorId={live.creatorId}
        />

        {/* Tip Note Display */}
        {isActive && (
          <TipNoteDisplay
            liveId={live.id}
            creatorId={live.creatorId}
            variant="viewer"
          />
        )}

        {/* Send Button - Fixed position next to input bar when inverted */}
        {isLayoutInverted && (
          <div className="absolute bottom-20 left-8 z-20 lg:hidden transition-all duration-300">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                chatOverlayRef.current?.handleSend();
              }}
              className="p-2.5 rounded-full bg-crimson/80 hover:bg-crimson transition-colors glow-crimson active:scale-90"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        )}


        {/* Chat Overlay - Mobile only, only render when active */}
        {!isFocusMode && isActive && (
          <ChatOverlay 
            ref={chatOverlayRef}
            isActive={isActive} 
            variant="mobile" 
            liveId={live.id} 
            isInverted={isLayoutInverted}
            hideSendButton={isLayoutInverted}
            chatEnabled={chatEnabled}
            slowChatEnabled={slowChatEnabled}
            creatorId={live.creatorId}
          />
        )}

        {/* Bottom Gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-40 gradient-fade-up pointer-events-none" />
      </div>

      {/* Desktop Right Panel - Top positioned, profile info */}
      {!isFocusMode && (
        <div className="hidden lg:flex absolute left-[calc(50%+28vh+1rem)] top-6 flex-col items-start gap-3 z-10 w-56 xl:w-64">
          {/* Profile row: avatar + name/title */}
          <div className="flex items-start gap-3">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                if (live.creatorId) {
                  navigate(`/creator/${live.creatorId}`);
                }
              }}
              className="relative cursor-pointer transition-transform hover:scale-105 shrink-0"
            >
              <img 
                src={live.avatar} 
                alt={live.streamerName}
                className="w-12 h-12 rounded-full border-2 border-crimson object-cover"
              />
            </button>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg font-medium text-foreground">{live.streamerName}</h3>
                {live.creatorTier && (
                  <CreatorLevelBadge 
                    tier={live.creatorTier} 
                    level={CREATOR_TIERS[live.creatorTier]} 
                    size="sm"
                    showLabel={false}
                  />
                )}
              </div>
              <p className="text-sm text-muted-foreground">{live.title}</p>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {live.tags.map((tag) => (
              <span 
                key={tag}
                className="px-3 py-1 rounded-full bg-plum/60 backdrop-blur-sm text-xs font-medium text-gold-soft border border-gold/20"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Desktop Chat Panel - Left side, extends to bottom */}
      {!isFocusMode && !isEnded && (
        <div className="hidden lg:flex absolute left-0 top-0 bottom-0 w-80 xl:w-96">
          <ChatOverlay
            isActive={isActive}
            variant="desktop"
            liveId={live.id}
            viewers={live.viewers}
            chatEnabled={chatEnabled}
            slowChatEnabled={slowChatEnabled}
            creatorId={live.creatorId}
          />
        </div>
      )}

      {/* End of Live Overlay - displayed on top of the player when live ends */}
      {isEnded && onEndOfLiveTransition && (
        <div className="absolute inset-0 lg:left-1/2 lg:-translate-x-1/2 lg:w-auto lg:aspect-[9/16] lg:h-full z-50">
          <EndOfLiveOverlay
            streamerName={live.streamerName}
            creatorId={live.creatorId}
            avatarUrl={live.avatar}
            onTransitionComplete={onEndOfLiveTransition}
            duration={10}
          />
        </div>
      )}
    </div>
  );
};

export default LiveCard;
