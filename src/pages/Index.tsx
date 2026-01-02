import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Helmet } from "react-helmet";
import { ChevronLeft, ChevronRight, Eye, EyeOff } from "lucide-react";
import { mockLives, type Live } from "@/data/mockLives";
import LiveCard from "@/components/LiveCard";
import DesktopGiftButton from "@/components/DesktopGiftButton";
import DesktopMuteButton from "@/components/DesktopMuteButton";
import DesktopDonationBar from "@/components/DesktopDonationBar";
import FlyingCoins from "@/components/FlyingCoins";
import DonationPopup from "@/components/live/DonationPopup";
import EndOfLiveInline from "@/components/live/EndOfLiveInline";
import { KoiCoinsCounter } from "@/components/KoiCoinsCounter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useActiveLives } from "@/hooks/useActiveLives";
import BottomNav from "@/components/BottomNav";
import RulesModal from "@/components/RulesModal";
import AgeVerificationModal from "@/components/AgeVerificationModal";

const Index = () => {
  const { user } = useAuth();
  const [currentLiveIndex, setCurrentLiveIndex] = useState(0);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isLayoutInverted, setIsLayoutInverted] = useState(false);
  const [flyingCoinsAmount, setFlyingCoinsAmount] = useState<number | null>(null);
  
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isAgeVerified, setIsAgeVerified] = useState(() => {
    return sessionStorage.getItem("age-verified") === "true";
  });
  
  // End of live state
  const [endedLiveInfo, setEndedLiveInfo] = useState<{ id: string; creatorId: string; streamerName: string; avatar?: string } | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);

  // Callback when a live ends - show inline message if user was watching it
  const handleLiveEnded = useCallback((endedLiveId: string, streamerName: string, creatorId: string, avatar?: string) => {
    // Show end-of-live inline message
    setEndedLiveInfo({ id: endedLiveId, creatorId, streamerName, avatar });
  }, []);

  const { activeLives, isLoading: livesLoading } = useActiveLives(handleLiveEnded);

  // Convert active lives to Live format, fallback to mock lives if no active lives
  const displayLives: Live[] = useMemo(() => {
    if (activeLives.length > 0) {
      return activeLives.map((live): Live => ({
        id: live.id,
        creatorId: live.creatorId,
        streamerName: live.streamerName,
        title: live.title,
        viewers: live.viewers,
        tags: live.tags,
        isLive: true,
        thumbnail: live.avatar || `https://images.unsplash.com/photo-1557683316-973673baf926?w=400&h=700&fit=crop`,
        avatar: live.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(live.streamerName)}&background=8b1538&color=fff&size=100`,
        creatorTier: live.creatorTier,
        suggestion: live.description || undefined,
      }));
    }
    return mockLives;
  }, [activeLives]);

  // Track if user manually navigated (to clear overlay only on manual navigation)
  const userNavigatedRef = useRef(false);
  const isTouchingRef = useRef(false);
  const lastScrollIndexRef = useRef(0);

  // Keep scroll index ref in sync with state (prevents stale closure issues)
  useEffect(() => {
    lastScrollIndexRef.current = currentLiveIndex;
  }, [currentLiveIndex]);

  // Handle transition after end-of-live message countdown
  const handleEndOfLiveTransition = useCallback(() => {
    setEndedLiveInfo(null);

    // Ensure we remain on a valid index after the ended live is removed from activeLives
    if (activeLives.length > 0 && currentLiveIndex >= activeLives.length) {
      setCurrentLiveIndex(0);
      const isDesktop = window.innerWidth >= 1024;
      if (!isDesktop && containerRef.current) {
        containerRef.current.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
    // If no more active lives, displayLives will fall back to mockLives
  }, [currentLiveIndex, activeLives.length]);

  // Clear end-of-live message only if user manually navigates (via arrows or swipe)
  const prevIndexRef = useRef(currentLiveIndex);
  useEffect(() => {
    if (endedLiveInfo && prevIndexRef.current !== currentLiveIndex && userNavigatedRef.current) {
      setEndedLiveInfo(null);
      userNavigatedRef.current = false;
    }
    prevIndexRef.current = currentLiveIndex;
  }, [currentLiveIndex, endedLiveInfo]);

  const handleAgeConfirm = () => {
    sessionStorage.setItem("age-verified", "true");
    setIsAgeVerified(true);
    setIsMuted(false); // Activer le son après confirmation
  };


  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleTouchStart = () => {
      isTouchingRef.current = true;
    };
    const handleTouchEnd = () => {
      isTouchingRef.current = false;
    };

    const handleScroll = () => {
      const scrollPosition = container.scrollTop;
      const itemHeight = window.innerHeight;
      const newIndex = Math.round(scrollPosition / itemHeight);

      if (newIndex !== lastScrollIndexRef.current) {
        // Treat as user navigation ONLY if we are actively touching (prevents layout/auto scroll
        // from dismissing the end-of-live message on mobile/tablet).
        if (isTouchingRef.current) {
          userNavigatedRef.current = true;
          setEndedLiveInfo(null);
        }

        lastScrollIndexRef.current = newIndex;
        setCurrentLiveIndex(newIndex);
      }
    };

    container.addEventListener("touchstart", handleTouchStart, { passive: true });
    container.addEventListener("touchend", handleTouchEnd, { passive: true });
    container.addEventListener("touchcancel", handleTouchEnd, { passive: true });
    container.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchend", handleTouchEnd);
      container.removeEventListener("touchcancel", handleTouchEnd);
      container.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Navigation functions for desktop arrows
  const goToPreviousLive = useCallback(() => {
    if (currentLiveIndex <= 0) return;

    // Mark as user navigation to clear end-of-live message
    userNavigatedRef.current = true;
    setEndedLiveInfo(null);

    // On desktop, just change the index (lives are shown/hidden based on index)
    // On mobile, scroll to the previous live
    const isDesktop = window.innerWidth >= 1024;
    if (isDesktop) {
      setCurrentLiveIndex(currentLiveIndex - 1);
    } else {
      const container = containerRef.current;
      if (!container) return;
      container.scrollTo({
        top: (currentLiveIndex - 1) * window.innerHeight,
        behavior: "smooth",
      });
    }
  }, [currentLiveIndex]);

  const goToNextLive = useCallback(() => {
    if (currentLiveIndex >= displayLives.length - 1) return;

    // Mark as user navigation to clear end-of-live message
    userNavigatedRef.current = true;
    setEndedLiveInfo(null);

    // On desktop, just change the index (lives are shown/hidden based on index)
    // On mobile, scroll to the next live
    const isDesktop = window.innerWidth >= 1024;
    if (isDesktop) {
      setCurrentLiveIndex(currentLiveIndex + 1);
    } else {
      const container = containerRef.current;
      if (!container) return;
      container.scrollTo({
        top: (currentLiveIndex + 1) * window.innerHeight,
        behavior: "smooth",
      });
    }
  }, [currentLiveIndex, displayLives.length]);

  const canGoPrevious = currentLiveIndex > 0;
  const canGoNext = currentLiveIndex < displayLives.length - 1;


  return (
    <>
      <Helmet>
        <title>Velours - Lives intimistes et élégants</title>
        <meta name="description" content="Découvrez des lives intimistes dans une atmosphère élégante et respectueuse. Navigation fluide, ambiance coquine et suggestive." />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#0d0d0d" />
      </Helmet>

      <main className="fixed inset-0 bg-background">
        {/* Header with Viewers + Koi Coins + Focus Toggle (right) */}
        <div className="fixed top-4 left-4 right-4 z-50 flex items-center justify-end pointer-events-none">
          {/* Empty left spacer */}
          <div className="flex-1" />
          {/* Right side - Viewers + Koi Coins Counter with Focus Toggle underneath */}
          <div className="pointer-events-auto flex flex-col items-end gap-2">
            {/* Top row: Viewers (mobile/tablet only) + Koi Coins */}
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              {/* Viewers count - mobile/tablet only (inline style) */}
              {displayLives[currentLiveIndex]?.viewers !== undefined && (
                <div className="flex lg:hidden items-center gap-1 text-foreground">
                  <Eye className="w-4 h-4 text-crimson" />
                  <span>{displayLives[currentLiveIndex]?.viewers.toLocaleString()}</span>
                </div>
              )}
              
              {/* Koi Coins Counter - inline for mobile/tablet, styled for desktop */}
              <div className="block lg:hidden">
                <KoiCoinsCounter variant="inline" />
              </div>
              <div className="hidden lg:block">
                <KoiCoinsCounter variant="default" />
              </div>
            </div>
            
            {/* Focus Toggle Button - under the coins counter */}
            <button
              onClick={() => setIsFocusMode(!isFocusMode)}
              className={cn(
                "rounded-full transition-all duration-300",
                // Mobile/tablet: simple border only
                "p-2 sm:p-2.5 border border-border/50",
                // Desktop: with background
                "lg:p-3 lg:backdrop-blur-sm",
                isFocusMode 
                  ? "border-crimson/50 lg:bg-crimson/20 lg:glow-crimson" 
                  : "lg:bg-background/40 hover:lg:bg-background/60"
              )}
            >
              {isFocusMode ? (
                <EyeOff className="w-4 h-4 sm:w-4.5 sm:h-4.5 lg:w-5 lg:h-5 text-crimson" />
              ) : (
                <Eye className="w-4 h-4 sm:w-4.5 sm:h-4.5 lg:w-5 lg:h-5 text-foreground lg:text-muted-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Desktop Navigation Arrows - positioned just outside the video (9/16 aspect = ~28vh half-width) */}
        <button
          onClick={goToPreviousLive}
          disabled={!canGoPrevious}
          className={cn(
            "hidden lg:flex absolute left-[calc(50%-28vh-4rem)] top-1/2 -translate-y-1/2 z-[60]",
            "w-12 h-12 items-center justify-center rounded-full",
            "bg-background/60 backdrop-blur-sm border border-border/30",
            "transition-all duration-300",
            canGoPrevious
              ? "hover:bg-background/80 hover:border-border/60 hover:scale-110 cursor-pointer"
              : "opacity-30 cursor-not-allowed"
          )}
          aria-label="Live précédent"
        >
          <ChevronLeft className="w-6 h-6 text-foreground/80" />
        </button>

        <button
          onClick={goToNextLive}
          disabled={!canGoNext}
          className={cn(
            "hidden lg:flex absolute right-[calc(50%-28vh-4rem)] top-1/2 -translate-y-1/2 z-[60]",
            "w-12 h-12 items-center justify-center rounded-full",
            "bg-background/60 backdrop-blur-sm border border-border/30",
            "transition-all duration-300",
            canGoNext
              ? "hover:bg-background/80 hover:border-border/60 hover:scale-110 cursor-pointer"
              : "opacity-30 cursor-not-allowed"
          )}
          aria-label="Live suivant"
        >
          <ChevronRight className="w-6 h-6 text-foreground/80" />
        </button>

        {/* Lives Container - Mobile: scroll through all, Desktop: show only active */}
        <div 
          ref={containerRef}
          className="h-full overflow-y-auto snap-mandatory hide-scrollbar lg:overflow-hidden"
        >
          {displayLives.map((live, index) => (
            <div 
              key={live.id}
              className={`lg:absolute lg:inset-0 ${index === currentLiveIndex ? 'lg:block' : 'lg:hidden'}`}
            >
              {/* Show end-of-live message if this live just ended */}
              {endedLiveInfo && endedLiveInfo.id === live.id ? (
                <div className="h-screen w-full snap-start snap-always flex items-center justify-center bg-background">
                  <EndOfLiveInline
                    streamerName={endedLiveInfo.streamerName}
                    creatorId={endedLiveInfo.creatorId}
                    avatarUrl={endedLiveInfo.avatar}
                    onTransitionComplete={handleEndOfLiveTransition}
                    duration={10}
                  />
                </div>
              ) : (
                <LiveCard
                  live={live}
                  isActive={index === currentLiveIndex}
                  isFocusMode={isFocusMode}
                  isLayoutInverted={isLayoutInverted}
                  onLayoutInvertedChange={setIsLayoutInverted}
                  isMuted={isMuted}
                  onMuteChange={setIsMuted}
                />
              )}
            </div>
          ))}
        </div>

        {/* Desktop Donation Bar - Only if logged in */}
        {!isFocusMode && user && (
          <div className="hidden lg:flex fixed right-[135px] bottom-[280px] z-40">
            <DesktopDonationBar 
              onSendCoins={(amount) => {
                setFlyingCoinsAmount(amount);
              }}
              creatorId={displayLives[currentLiveIndex]?.creatorId}
            />
          </div>
        )}

        {/* Flying Coins Animation */}
        {flyingCoinsAmount !== null && (
          <FlyingCoins 
            amount={flyingCoinsAmount} 
            onComplete={() => setFlyingCoinsAmount(null)}
          />
        )}

        {/* Donation Popup - Show for real lives */}
        {activeLives.length > 0 && displayLives[currentLiveIndex] && (
          <DonationPopup liveId={displayLives[currentLiveIndex].id} />
        )}

        {/* Desktop Gift Button - Only if logged in */}
        {!isFocusMode && user && (
          <div className="hidden lg:flex fixed right-4 bottom-4 z-40">
            <DesktopGiftButton
              isMuted={isMuted}
              onMuteToggle={() => setIsMuted(!isMuted)}
              creatorId={displayLives[currentLiveIndex]?.creatorId}
            />
          </div>
        )}

        {/* Desktop Mute Button - Always visible when not logged in (same position as in DesktopGiftButton) */}
        {!isFocusMode && !user && (
          <div className="hidden lg:flex fixed right-[316px] bottom-4 z-40">
            <DesktopMuteButton
              isMuted={isMuted}
              onMuteToggle={() => setIsMuted(!isMuted)}
            />
          </div>
        )}

        {/* Bottom Navigation */}
        <BottomNav onRulesClick={() => setIsRulesOpen(true)} />

        {/* Rules Modal */}
        <RulesModal 
          isOpen={isRulesOpen} 
          onClose={() => setIsRulesOpen(false)} 
        />

        {/* Age Verification Modal */}
        {!isAgeVerified && (
          <AgeVerificationModal onConfirm={handleAgeConfirm} />
        )}
      </main>
    </>
  );
};

export default Index;
