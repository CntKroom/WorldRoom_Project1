import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface EndOfLiveOverlayProps {
  streamerName?: string;
  onTransitionComplete: () => void;
  duration?: number; // Duration in seconds before auto-transition
}

const EndOfLiveOverlay = ({ 
  streamerName,
  onTransitionComplete, 
  duration = 10 
}: EndOfLiveOverlayProps) => {
  const [countdown, setCountdown] = useState(duration);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsExiting(true);
          setTimeout(() => {
            onTransitionComplete();
          }, 300); // Wait for exit animation
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onTransitionComplete]);

  return (
    <div 
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-300",
        "bg-background/95 backdrop-blur-md",
        isExiting ? "opacity-0" : "opacity-100 animate-fade-in"
      )}
    >
      {/* 9:16 aspect ratio container - matches live video format */}
      <div className="relative w-full h-full lg:w-auto lg:aspect-[9/16] lg:h-full lg:max-w-[56.25vh] flex items-center justify-center">
        {/* Subtle gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-crimson/10 via-background to-plum/10" />
        
        {/* Content */}
        <div className="relative z-10 text-center px-8">
          {/* Pulsing indicator */}
          <div className="w-20 h-20 mx-auto mb-8 rounded-full bg-muted/30 border border-border/50 flex items-center justify-center">
            <div className="w-4 h-4 rounded-full bg-muted-foreground/50" />
          </div>
          
          {/* Main message */}
          <h2 className="font-serif text-2xl md:text-3xl text-foreground mb-3">
            Le live est terminé
          </h2>
          
          {/* Thank you message */}
          <p className="text-muted-foreground text-base md:text-lg mb-8">
            Merci d'avoir regardé
          </p>

          {/* Countdown indicator */}
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm text-muted-foreground/70">
              Passage au live suivant dans
            </p>
            <div className="text-3xl font-mono text-foreground/80">
              {countdown}s
            </div>
          </div>

          {/* Swipe hint */}
          <p className="mt-8 text-xs text-muted-foreground/50">
            Swipez ou utilisez les flèches pour passer au live suivant
          </p>
        </div>
      </div>
    </div>
  );
};

export default EndOfLiveOverlay;
