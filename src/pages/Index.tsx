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
import { KoiCoinsCounter } from "@/components/KoiCoinsCounter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useActiveLives } from "@/hooks/useActiveLives";
import { useContentPreference } from "@/hooks/useContentPreference";
import { useViewerTracking } from "@/hooks/useViewerTracking";
import BottomNav from "@/components/BottomNav";
import RulesModal from "@/components/RulesModal";
import AgeVerificationModal from "@/components/AgeVerificationModal";

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

const Index = () => {
  const { user } = useAuth();
  const { matchesPreference } = useContentPreference();
  const [currentLiveIndex, setCurrentLiveIndex] = useState(0);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isLayoutInverted, setIsLayoutInverted] = useState(false);
  const [flyingCoinsAmount, setFlyingCoinsAmount] = useState<number | null>(null);

  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isAgeVerified, setIsAgeVerified] = useState(() => {
    return sessionStorage.getItem("age-verified") === "true";
  });

  // End of live state (MUST stay tied to the ended live ID)
  const [endedLiveInfo, setEndedLiveInfo] = useState<{
    id: string;
    creatorId: string;
    streamerName: string;
    avatar?: string;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Track if user manually navigated
  const userNavigatedRef = useRef(false);
  const isTouchingRef = useRef(false);
  const lastScrollIndexRef = useRef(0);

  // Keep scroll index ref in sync with state
  useEffect(() => {
    lastScrollIndexRef.current = currentLiveIndex;
  }, [currentLiveIndex]);

  const { activeLives } = useActiveLives((endedLive) => {
    // Only show the overlay if the user is currently watching THIS live
    const current = displayLivesRef.current[currentLiveIndexRef.current];
    if (!current || current.id !== endedLive.id) return;

    setEndedLiveInfo({
      id: endedLive.id,
      creatorId: endedLive.creatorId,
      streamerName: endedLive.streamerName,
      avatar: endedLive.avatar || undefined,
    });
  });

  // Convert active lives to Live format, filter by preference, fallback to mock lives if none
  const mappedLivesFromActive: Live[] = useMemo(() => {
    if (activeLives.length > 0) {
      // Filter by user's content preference
      const filteredLives = activeLives.filter((live) => 
        matchesPreference(live.creatorGender)
      );

      if (filteredLives.length > 0) {
        return filteredLives.map((live): Live => ({
          id: live.id,
          creatorId: live.creatorId,
          streamerName: live.streamerName,
          title: live.title,
          viewers: live.viewers,
          tags: live.tags,
          isLive: true,
          thumbnail:
            live.avatar ||
            `https://images.unsplash.com/photo-1557683316-973673baf926?w=400&h=700&fit=crop`,
          avatar:
            live.avatar ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
              live.streamerName
            )}&background=8b1538&color=fff&size=100`,
          creatorTier: live.creatorTier,
          suggestion: live.description || undefined,
        }));
      }
    }
    return mockLives;
  }, [activeLives, matchesPreference]);

  // Local display list that can be "frozen" during end-of-live overlay
  const [displayLives, setDisplayLives] = useState<Live[]>(mappedLivesFromActive);
  const mappedLivesRef = useRef<Live[]>(mappedLivesFromActive);
  const currentLiveIndexRef = useRef(0);
  const displayLivesRef = useRef<Live[]>(mappedLivesFromActive);

  // Get live ID to track - only for real lives (UUID format), not mocks
  const currentLive = displayLives[currentLiveIndex];
  const trackedLiveId = useMemo(() => {
    if (!currentLive) return undefined;
    if (endedLiveInfo) return undefined;
    // Must be a valid UUID (real live from DB)
    if (!isUuid(currentLive.id)) return undefined;
    // Don't count creator watching their own live
    if (user?.id && currentLive.creatorId === user.id) return undefined;
    return currentLive.id;
  }, [currentLive?.id, currentLive?.creatorId, endedLiveInfo, user?.id]);

  // Track viewer when watching a real live
  useViewerTracking(trackedLiveId, Boolean(trackedLiveId));

  useEffect(() => {
    mappedLivesRef.current = mappedLivesFromActive;
  }, [mappedLivesFromActive]);

  useEffect(() => {
    currentLiveIndexRef.current = currentLiveIndex;
  }, [currentLiveIndex]);

  useEffect(() => {
    displayLivesRef.current = displayLives;
  }, [displayLives]);

  // Sync displayLives with backend, BUT NEVER while the end-of-live overlay is visible.
  // Important: preserve the currently watched live by ID even if the list reorders (e.g. due to viewer_count sorting).
  // CRITICAL: Only update state if something actually changed to prevent unnecessary re-renders and scroll jumps.
  useEffect(() => {
    if (endedLiveInfo) return;

    const currentId = displayLivesRef.current[currentLiveIndexRef.current]?.id;
    const nextIndex = currentId
      ? mappedLivesFromActive.findIndex((l) => l.id === currentId)
      : -1;

    // Check if the list content actually changed (compare IDs)
    const prevIds = displayLivesRef.current.map((l) => l.id).join(",");
    const nextIds = mappedLivesFromActive.map((l) => l.id).join(",");
    const listChanged = prevIds !== nextIds;

    // Only update displayLives if the list actually changed
    if (listChanged) {
      setDisplayLives(mappedLivesFromActive);
    }

    // If the list reordered and the current live moved, update index silently (no scroll)
    if (nextIndex >= 0 && nextIndex !== currentLiveIndexRef.current) {
      lastScrollIndexRef.current = nextIndex;
      setCurrentLiveIndex(nextIndex);
      // DON'T scroll - just update the index to stay on the same live
    }

    // Keep index valid when the list shrinks (normal behavior)
    if (
      mappedLivesFromActive.length > 0 &&
      currentLiveIndexRef.current >= mappedLivesFromActive.length
    ) {
      setCurrentLiveIndex(0);
      lastScrollIndexRef.current = 0;

      const isDesktop = window.innerWidth >= 1024;
      if (!isDesktop && containerRef.current) {
        containerRef.current.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }, [mappedLivesFromActive, endedLiveInfo]);

  const handleAgeConfirm = () => {
    sessionStorage.setItem("age-verified", "true");
    setIsAgeVerified(true);
    setIsMuted(false);
  };

  // After 10 seconds with no user action: transition to next available live
  const handleEndOfLiveTransition = useCallback(() => {
    if (!endedLiveInfo) return;

    const frozenLives = displayLivesRef.current;
    const nextLives = mappedLivesRef.current;

    const endedIndex = frozenLives.findIndex((l) => l.id === endedLiveInfo.id);
    const nextTargetId = endedIndex >= 0 ? frozenLives[endedIndex + 1]?.id : undefined;

    let nextIndex = 0;
    if (nextTargetId) {
      const idx = nextLives.findIndex((l) => l.id === nextTargetId);
      if (idx >= 0) nextIndex = idx;
    } else if (endedIndex >= 0) {
      nextIndex = Math.min(endedIndex, Math.max(nextLives.length - 1, 0));
    }

    setEndedLiveInfo(null);
    setDisplayLives(nextLives);

    lastScrollIndexRef.current = nextIndex;
    setCurrentLiveIndex(nextIndex);

    const isDesktop = window.innerWidth >= 1024;
    if (!isDesktop && containerRef.current) {
      containerRef.current.scrollTo({
        top: nextIndex * window.innerHeight,
        behavior: "smooth",
      });
    }
  }, [endedLiveInfo]);

  // Clear end-of-live message only if user manually navigates (via arrows or swipe)
  const prevIndexRef = useRef(currentLiveIndex);
  useEffect(() => {
    if (endedLiveInfo && prevIndexRef.current !== currentLiveIndex && userNavigatedRef.current) {
      setEndedLiveInfo(null);
      userNavigatedRef.current = false;
    }
    prevIndexRef.current = currentLiveIndex;
  }, [currentLiveIndex, endedLiveInfo]);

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

      if (newIndex === lastScrollIndexRef.current) return;

      // If end-of-live overlay is visible, ignore any automatic scroll/index changes.
      // Only accept index changes that come from an actual touch gesture.
      if (endedLiveInfo && !isTouchingRef.current) return;

      if (isTouchingRef.current) {
        userNavigatedRef.current = true;
      }

      // If user swipes while overlay is visible: sync list to current backend lives
      // while preserving the intended target (by live ID).
      if (endedLiveInfo && isTouchingRef.current) {
        const targetId = displayLivesRef.current[newIndex]?.id;
        const nextLives = mappedLivesRef.current;

        setEndedLiveInfo(null);
        setDisplayLives(nextLives);

        const mappedIndex = targetId ? nextLives.findIndex((l) => l.id === targetId) : -1;
        const finalIndex =
          mappedIndex >= 0
            ? mappedIndex
            : Math.min(newIndex, Math.max(nextLives.length - 1, 0));

        lastScrollIndexRef.current = finalIndex;
        setCurrentLiveIndex(finalIndex);

        container.scrollTo({
          top: finalIndex * window.innerHeight,
          behavior: "auto",
        });

        return;
      }

      lastScrollIndexRef.current = newIndex;
      setCurrentLiveIndex(newIndex);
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
  }, [endedLiveInfo]);

  // Navigation functions for desktop arrows
  const goToPreviousLive = useCallback(() => {
    if (currentLiveIndex <= 0) return;

    userNavigatedRef.current = true;

    const isDesktop = window.innerWidth >= 1024;

    // If overlay is visible, we must preserve the target live by ID after resync
    if (endedLiveInfo) {
      const targetId = displayLives[currentLiveIndex - 1]?.id;
      const nextLives = mappedLivesRef.current;

      setEndedLiveInfo(null);
      setDisplayLives(nextLives);

      const mappedIndex = targetId ? nextLives.findIndex((l) => l.id === targetId) : -1;
      const finalIndex = mappedIndex >= 0 ? mappedIndex : Math.max(currentLiveIndex - 1, 0);

      lastScrollIndexRef.current = finalIndex;
      setCurrentLiveIndex(finalIndex);

      if (!isDesktop && containerRef.current) {
        containerRef.current.scrollTo({
          top: finalIndex * window.innerHeight,
          behavior: "smooth",
        });
      }
      return;
    }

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
  }, [currentLiveIndex, endedLiveInfo, displayLives]);

  const goToNextLive = useCallback(() => {
    if (currentLiveIndex >= displayLives.length - 1) return;

    userNavigatedRef.current = true;

    const isDesktop = window.innerWidth >= 1024;

    // If overlay is visible, we must preserve the target live by ID after resync
    if (endedLiveInfo) {
      const targetId = displayLives[currentLiveIndex + 1]?.id;
      const nextLives = mappedLivesRef.current;

      setEndedLiveInfo(null);
      setDisplayLives(nextLives);

      const mappedIndex = targetId ? nextLives.findIndex((l) => l.id === targetId) : -1;
      const finalIndex =
        mappedIndex >= 0
          ? mappedIndex
          : Math.min(currentLiveIndex + 1, Math.max(nextLives.length - 1, 0));

      lastScrollIndexRef.current = finalIndex;
      setCurrentLiveIndex(finalIndex);

      if (!isDesktop && containerRef.current) {
        containerRef.current.scrollTo({
          top: finalIndex * window.innerHeight,
          behavior: "smooth",
        });
      }
      return;
    }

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
  }, [currentLiveIndex, displayLives.length, endedLiveInfo, displayLives]);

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
              <LiveCard
                live={live}
                isActive={index === currentLiveIndex}
                isFocusMode={isFocusMode}
                isLayoutInverted={isLayoutInverted}
                onLayoutInvertedChange={setIsLayoutInverted}
                isMuted={isMuted}
                onMuteChange={setIsMuted}
                isEnded={endedLiveInfo?.id === live.id}
                onEndOfLiveTransition={handleEndOfLiveTransition}
              />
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
