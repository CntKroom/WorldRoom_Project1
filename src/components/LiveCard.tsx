import { useState } from "react";
import { Heart, MessageCircle, Share2, Eye, Volume2, VolumeX } from "lucide-react";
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
  const [isMuted, setIsMuted] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [showReaction, setShowReaction] = useState(false);

  const handleDoubleTap = () => {
    setIsLiked(true);
    setShowReaction(true);
    setTimeout(() => setShowReaction(false), 1000);
  };

  return (
    <div className="relative h-screen w-full snap-start overflow-hidden flex">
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

        {/* Top Bar */}
        {!isFocusMode && (
          <div className="absolute top-0 left-0 right-16 p-4 flex items-center justify-between z-10">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img 
                  src={live.avatar} 
                  alt={live.streamerName}
                  className="w-12 h-12 rounded-full border-2 border-crimson object-cover"
                />
                <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-crimson rounded-full border-2 border-background animate-pulse" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-medium">{live.streamerName}</h3>
                <div className="flex items-center gap-2">
                  <p className="text-sm text-muted-foreground">{live.title}</p>
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Eye className="w-3 h-3 text-crimson" />
                    {live.viewers.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tags */}
        {!isFocusMode && (
          <div className="absolute top-20 left-0 right-0 px-4 flex gap-2 overflow-x-auto hide-scrollbar">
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

        {/* Right Side Actions */}
        <div className="absolute right-4 bottom-32 flex flex-col items-center gap-6 z-10 lg:bottom-20">
          {!isFocusMode && (
            <>
              <ReactionButton
                icon={Heart}
                count={Math.floor(Math.random() * 1000) + 100}
                isActive={isLiked}
                onClick={() => setIsLiked(!isLiked)}
                activeColor="text-crimson-glow"
              />
              <ReactionButton
                icon={MessageCircle}
                count={Math.floor(Math.random() * 500) + 50}
                onClick={onToggleFocus}
              />
            </>
          )}
          <ReactionButton
            icon={Share2}
            onClick={() => {}}
          />
          {!isFocusMode && (
            <button 
              onClick={() => setIsMuted(!isMuted)}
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

        {/* Chat Overlay - Mobile only */}
        {!isFocusMode && <ChatOverlay isActive={isActive} variant="mobile" />}

        {/* Bottom Gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-40 gradient-fade-up pointer-events-none" />
      </div>

      {/* Desktop Chat Panel */}
      {!isFocusMode && (
        <div className="hidden lg:flex absolute right-0 top-0 bottom-0 w-80 xl:w-96">
          <ChatOverlay isActive={isActive} variant="desktop" />
        </div>
      )}
    </div>
  );
};

export default LiveCard;
