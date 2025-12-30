import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Coins, Eye, Volume2, VolumeX } from "lucide-react";
import { Live } from "@/data/mockLives";
import { cn } from "@/lib/utils";
import ChatOverlay from "./ChatOverlay";
import ReactionButton from "./ReactionButton";

interface LiveCardProps {
  live: Live;
  isActive: boolean;
  isFocusMode: boolean;
  onToggleFocus: () => void;
}

const LiveCard = ({ live, isActive, isFocusMode, onToggleFocus }: LiveCardProps) => {
  const navigate = useNavigate();
  const [isMuted, setIsMuted] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [showReaction, setShowReaction] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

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

  const handleDoubleTap = () => {
    setIsLiked(true);
    setShowReaction(true);
    setTimeout(() => setShowReaction(false), 1000);
  };

  const handleTap = () => {
    setShowOverlay(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setShowOverlay(false), 5000);
  };

  return (
    <div className="relative h-screen w-full snap-start overflow-hidden flex" onClick={handleTap}>
      {/* Video Container - Centered on desktop */}
      <div 
        className="relative h-full w-full lg:w-auto lg:aspect-[9/16] lg:mx-auto lg:max-h-screen"
        onDoubleClick={handleDoubleTap}
      >
        {/* Background Image/Video */}
        <div className="absolute inset-0">
          <img 
            src={live.thumbnail} 
            alt={live.title}
            className="h-full w-full object-cover"
          />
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

        {/* Double tap reaction */}
        {showReaction && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Heart 
              className="w-32 h-32 text-crimson-glow fill-crimson-glow animate-pulse-soft"
              style={{ filter: 'drop-shadow(0 0 20px hsl(350 60% 45% / 0.8))' }}
            />
          </div>
        )}

        {/* Top Bar - Mobile/Tablet only */}
        {!isFocusMode && (
          <div className="absolute top-0 left-0 right-16 p-4 flex items-center justify-between z-10 lg:hidden">
            <div className="flex items-center gap-3">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/profile');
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
                <h3 className="font-serif text-lg font-medium">{live.streamerName}</h3>
                <p className="text-sm text-muted-foreground">{live.title}</p>
              </div>
            </div>
            {/* Viewers count - always visible on mobile */}
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Eye className="w-4 h-4 text-crimson" />
              {live.viewers.toLocaleString()}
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

        {/* Right Side Actions - Mobile/Tablet only */}
        <div className="absolute right-4 bottom-32 flex flex-col items-center gap-6 z-10 lg:hidden">
          <ReactionButton
            icon={Coins}
            onClick={() => {}}
          />
          {!isFocusMode && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsMuted(!isMuted);
              }}
              className="p-3 rounded-full bg-background/40 backdrop-blur-sm border border-border/50 transition-all hover:bg-background/60"
            >
              {isMuted ? (
                <VolumeX className="w-6 h-6" />
              ) : (
                <Volume2 className="w-6 h-6 text-gold" />
              )}
            </button>
          )}
        </div>

        {/* Desktop Right Side Actions only */}
        <div className="hidden lg:flex absolute right-4 bottom-20 flex-col items-center gap-4 z-10">
          {!isFocusMode && (
            <>
              <ReactionButton
                icon={Coins}
                onClick={() => {}}
              />
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMuted(!isMuted);
                }}
                className="p-3 rounded-full bg-background/40 backdrop-blur-sm border border-border/50 transition-all hover:bg-background/60"
              >
                {isMuted ? (
                  <VolumeX className="w-6 h-6" />
                ) : (
                  <Volume2 className="w-6 h-6 text-gold" />
                )}
              </button>
            </>
          )}
          {/* Eye button for focus mode toggle */}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onToggleFocus();
            }}
            className="p-3 rounded-full bg-background/40 backdrop-blur-sm border border-border/50 transition-all hover:bg-background/60"
          >
            <Eye className={cn("w-6 h-6", isFocusMode ? "text-muted-foreground" : "text-gold")} />
          </button>
          {/* Viewers count below eye button */}
          <div className="flex flex-col items-center gap-1 text-muted-foreground">
            <span className="text-xs">{live.viewers.toLocaleString()}</span>
          </div>
        </div>

        {/* Chat Overlay - Mobile only */}
        {!isFocusMode && <ChatOverlay isActive={isActive} variant="mobile" />}

        {/* Bottom Gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-40 gradient-fade-up pointer-events-none" />
      </div>

      {/* Desktop Right Panel - Profile, Info, Tags in black area */}
      {!isFocusMode && (
        <div className="hidden lg:flex absolute right-[calc(50%-45vh+1.5rem)] xl:right-[calc(50%-45vh+1rem)] top-4 flex-col items-start gap-3 z-10 translate-x-full">
          {/* Profile row: avatar + name/title */}
          <div className="flex items-center gap-3">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                navigate('/profile');
              }}
              className="relative cursor-pointer transition-transform hover:scale-105 shrink-0"
            >
              <img 
                src={live.avatar} 
                alt={live.streamerName}
                className="w-12 h-12 rounded-full border-2 border-crimson object-cover"
              />
            </button>
            <div>
              <h3 className="font-serif text-base font-medium">{live.streamerName}</h3>
              <p className="text-sm text-muted-foreground">{live.title}</p>
            </div>
          </div>

          {/* Tags - horizontal wrap */}
          <div className="flex flex-wrap gap-2 max-w-48">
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

      {/* Desktop Chat Panel - Left side */}
      {!isFocusMode && (
        <div className="hidden lg:flex absolute left-0 top-0 bottom-16 w-80 xl:w-96">
          <ChatOverlay isActive={isActive} variant="desktop" liveId={live.id} />
        </div>
      )}
    </div>
  );
};

export default LiveCard;
