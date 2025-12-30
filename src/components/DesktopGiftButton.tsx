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
  // Dimensions - larger size
  const mainWidth = 340;
  const mainHeight = 200;
  const muteWidth = 72;
  const muteHeight = 72;
  const borderRadius = 28;
  const muteRadius = 20;
  const gap = 2;

  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="relative flex items-end"
        style={{ width: mainWidth + muteWidth + gap, height: mainHeight }}
      >
        {/* Mute Button - LEFT side, bottom-aligned */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMuteToggle();
              }}
              className={cn(
                "flex items-center justify-center",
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
                borderRadius: `${borderRadius}px 0 0 ${borderRadius}px`,
                marginRight: -gap,
              }}
            >
              {isMuted ? (
                <VolumeX
                  className={cn(
                    "w-7 h-7 transition-colors duration-200",
                    "text-muted-foreground"
                  )}
                />
              ) : (
                <Volume2
                  className={cn(
                    "w-7 h-7 transition-colors duration-200",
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

        {/* Main Coin Button - with notch cutout on bottom-left */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={onSendGift}
              disabled={disabled}
              className={cn(
                "relative flex items-center justify-center",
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
                width: mainWidth,
                height: mainHeight,
                // Custom clip-path to create notch in bottom-left for mute button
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
                style={{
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
              />

              {/* Icon container - offset slightly to account for notch */}
              <div className="relative flex items-center justify-center translate-x-4 translate-y-2">
                <div className="relative">
                  <Coins className="w-20 h-20 text-white drop-shadow-lg" />
                  {/* Sparkle effects */}
                  <div className="absolute -top-2 -right-2 w-5 h-5 bg-white rounded-full opacity-90 animate-pulse" />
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
      </div>
    </TooltipProvider>
  );
};

export default DesktopGiftButton;
