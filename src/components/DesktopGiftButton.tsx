import { Coins, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DesktopGiftButtonProps {
  isMuted: boolean;
  onMuteToggle: () => void;
  onSendGift: () => void;
  disabled?: boolean;
}

const DesktopGiftButton = ({
  isMuted,
  onMuteToggle,
  onSendGift,
  disabled = false,
}: DesktopGiftButtonProps) => {
  // Dimensions - even larger
  const mainWidth = 380;
  const mainHeight = 240;
  const muteWidth = 80;
  const muteHeight = 80;
  const borderRadius = 32;

  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="relative"
        style={{ width: mainWidth, height: mainHeight }}
      >
        {/* Main Coin Button - full size with notch bottom-left */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={onSendGift}
              disabled={disabled}
              className={cn(
                "absolute inset-0 flex items-center justify-center",
                "bg-gradient-to-br from-gold/90 via-crimson/80 to-plum/90",
                "border-2 border-gold/40",
                "shadow-2xl shadow-gold/25",
                "transition-all duration-300 ease-out",
                "focus:outline-none focus-visible:ring-4 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                "cursor-pointer",
                !disabled && [
                  "hover:shadow-[0_0_60px_rgba(212,175,55,0.4)]",
                  "hover:border-gold/60",
                ],
                disabled && "opacity-50 cursor-not-allowed"
              )}
              style={{
                // Notch cut in bottom-left corner
                clipPath: `polygon(
                  0 0,
                  100% 0,
                  100% 100%,
                  ${muteWidth}px 100%,
                  ${muteWidth}px calc(100% - ${muteHeight}px),
                  0 calc(100% - ${muteHeight}px)
                )`,
                borderRadius: `${borderRadius}px ${borderRadius}px ${borderRadius}px 0`,
              }}
            >
              {/* Glow effect layer */}
              <div
                className={cn(
                  "absolute inset-0 opacity-0 transition-opacity duration-300 pointer-events-none",
                  "bg-gradient-to-r from-gold/30 via-transparent to-gold/30"
                )}
              />

              {/* Icon container */}
              <div className="relative flex items-center justify-center">
                <div className="relative">
                  <Coins className="w-24 h-24 text-white drop-shadow-lg" />
                  {/* Sparkle effects */}
                  <div className="absolute -top-3 -right-3 w-6 h-6 bg-white rounded-full opacity-90 animate-pulse" />
                  <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-white/80 rounded-full opacity-70 animate-pulse" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </button>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            className="bg-background/95 backdrop-blur-sm border-border/50 text-foreground"
          >
            <p>Envoyer un cadeau</p>
          </TooltipContent>
        </Tooltip>

        {/* Mute Button - embedded in bottom-left notch */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMuteToggle();
              }}
              className={cn(
                "absolute flex items-center justify-center",
                "transition-all duration-200 ease-out",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-crimson focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                "cursor-pointer",
                isMuted
                  ? "bg-background/80 backdrop-blur-md border-2 border-border/50"
                  : "bg-background/95 backdrop-blur-md border-2 border-gold/40",
                "hover:bg-background hover:border-gold/60",
                "active:scale-95"
              )}
              style={{
                width: muteWidth,
                height: muteHeight,
                left: 0,
                bottom: 0,
                borderRadius: `0 0 ${borderRadius}px 0`,
              }}
            >
              {isMuted ? (
                <VolumeX
                  className={cn(
                    "w-8 h-8 transition-colors duration-200",
                    "text-muted-foreground"
                  )}
                />
              ) : (
                <Volume2
                  className={cn(
                    "w-8 h-8 transition-colors duration-200",
                    "text-gold"
                  )}
                />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent
            side="left"
            className="bg-background/95 backdrop-blur-sm border-border/50 text-foreground"
          >
            <p>{isMuted ? "Activer le son" : "Couper le son"}</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
};

export default DesktopGiftButton;
