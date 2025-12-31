import { useState, useRef, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet";
import { ChevronLeft, ChevronRight, Eye, EyeOff, Volume2, VolumeX } from "lucide-react";
import { mockLives } from "@/data/mockLives";
import LiveCard from "@/components/LiveCard";
import DesktopGiftButton from "@/components/DesktopGiftButton";
import DesktopDonationBar from "@/components/DesktopDonationBar";
import FlyingCoins from "@/components/FlyingCoins";
import { KoiCoinsCounter } from "@/components/KoiCoinsCounter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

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
  const containerRef = useRef<HTMLDivElement>(null);

  const handleAgeConfirm = () => {
    sessionStorage.setItem("age-verified", "true");
    setIsAgeVerified(true);
  };


  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollPosition = container.scrollTop;
      const itemHeight = window.innerHeight;
      const newIndex = Math.round(scrollPosition / itemHeight);
      setCurrentLiveIndex(newIndex);
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  // Navigation functions for desktop arrows
  const goToPreviousLive = useCallback(() => {
    if (currentLiveIndex <= 0) return;
    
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
        behavior: "smooth"
      });
    }
  }, [currentLiveIndex]);

  const goToNextLive = useCallback(() => {
    if (currentLiveIndex >= mockLives.length - 1) return;
    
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
        behavior: "smooth"
      });
    }
  }, [currentLiveIndex]);

  const canGoPrevious = currentLiveIndex > 0;
  const canGoNext = currentLiveIndex < mockLives.length - 1;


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
              {mockLives[currentLiveIndex]?.viewers !== undefined && (
                <div className="flex lg:hidden items-center gap-1 text-foreground">
                  <Eye className="w-4 h-4 text-crimson" />
                  <span>{mockLives[currentLiveIndex]?.viewers.toLocaleString()}</span>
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
            "hidden lg:flex absolute left-[calc(50%-28vh-4rem)] top-1/2 -translate-y-1/2 z-20",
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
            "hidden lg:flex absolute right-[calc(50%-28vh-4rem)] top-1/2 -translate-y-1/2 z-20",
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
          {mockLives.map((live, index) => (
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
              creatorId={mockLives[currentLiveIndex]?.id}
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

        {/* Desktop Gift Button - Only if logged in */}
        {!isFocusMode && user && (
          <div className="hidden lg:flex fixed right-4 bottom-4 z-40">
            <DesktopGiftButton
              isMuted={isMuted}
              onMuteToggle={() => setIsMuted(!isMuted)}
              creatorId={mockLives[currentLiveIndex]?.id}
            />
          </div>
        )}

        {/* Desktop Mute Button - Only if NOT logged in */}
        {!isFocusMode && !user && (
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={cn(
              "hidden lg:flex fixed right-4 bottom-4 z-40",
              "w-16 h-16 items-center justify-center rounded-2xl",
              "transition-all duration-200 ease-out",
              "cursor-pointer",
              isMuted
                ? "bg-background/80 backdrop-blur-md border-2 border-border/50"
                : "bg-background/95 backdrop-blur-md border-2 border-gold/40",
              "hover:bg-background hover:border-gold/60",
              "active:scale-95"
            )}
          >
            {isMuted ? (
              <VolumeX className="w-8 h-8 text-muted-foreground" />
            ) : (
              <Volume2 className="w-8 h-8 text-gold" />
            )}
          </button>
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
