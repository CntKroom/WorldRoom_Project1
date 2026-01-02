import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface EndOfLiveInlineProps {
  streamerName: string;
  creatorId: string;
  avatarUrl?: string;
  onTransitionComplete: () => void;
  duration?: number;
}

const EndOfLiveInline = ({ 
  streamerName,
  creatorId,
  avatarUrl,
  onTransitionComplete, 
  duration = 10 
}: EndOfLiveInlineProps) => {
  const [countdown, setCountdown] = useState(duration);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onTransitionComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onTransitionComplete]);

  const initials = streamerName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none animate-fade-in">
      {/* Background overlay - allows touch passthrough */}
      <div className="absolute inset-0 bg-background/95 backdrop-blur-md" />
      
      {/* 9:16 aspect ratio container */}
      <div className="relative w-full h-full lg:w-auto lg:aspect-[9/16] lg:h-full lg:max-w-[56.25vh] flex items-center justify-center">
        {/* Subtle gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-crimson/10 via-background to-plum/10" />
        
        {/* Content - interactive elements only */}
        <div className="relative z-10 text-center px-8 pointer-events-auto">
          {/* Clickable avatar */}
          <Link 
            to={`/profile/${creatorId}`}
            className="block mx-auto mb-6 group"
          >
            <Avatar className={cn(
              "w-24 h-24 mx-auto border-2 border-border/50",
              "transition-all duration-300",
              "group-hover:border-crimson/70 group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-crimson/20"
            )}>
              <AvatarImage src={avatarUrl} alt={streamerName} />
              <AvatarFallback className="bg-muted text-lg">{initials}</AvatarFallback>
            </Avatar>
            <p className="mt-3 text-sm text-muted-foreground group-hover:text-crimson transition-colors">
              Voir le profil
            </p>
          </Link>
          
          {/* Main message */}
          <h2 className="font-serif text-2xl md:text-3xl text-foreground mb-2">
            Le live est terminé
          </h2>
          
          <p className="text-muted-foreground text-base mb-6">
            Merci d'avoir regardé <span className="text-foreground">{streamerName}</span>
          </p>

          {/* Countdown indicator */}
          <div className="flex flex-col items-center gap-1">
            <p className="text-sm text-muted-foreground/70">
              Live suivant dans
            </p>
            <div className="text-3xl font-mono text-foreground/80">
              {countdown}s
            </div>
          </div>

          {/* Swipe hint */}
          <p className="mt-6 text-xs text-muted-foreground/50">
            Swipez pour passer au live suivant
          </p>
        </div>
      </div>
    </div>
  );
};

export default EndOfLiveInline;
