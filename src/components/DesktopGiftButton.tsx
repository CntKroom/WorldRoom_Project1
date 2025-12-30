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
  // Dimensions
  const mainWidth = 380;
  const mainHeight = 240;
  const muteSize = 80;
  const borderRadius = 32;
  const innerRadius = 24;
  const coinHeight = mainHeight - muteSize;

  // Unique ID for clipPath
  const clipId = "coin-button-clip";

  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="relative"
        style={{ width: mainWidth, height: mainHeight }}
      >
        {/* SVG pour le clipPath avec courbe de Bézier */}
        <svg width="0" height="0" className="absolute">
          <defs>
            <clipPath id={clipId}>
              {/* Forme en L inversé avec courbe de Bézier à l'angle interne */}
              <path d={`
                M ${borderRadius} 0
                L ${mainWidth - borderRadius} 0
                Q ${mainWidth} 0 ${mainWidth} ${borderRadius}
                L ${mainWidth} ${mainHeight - borderRadius}
                Q ${mainWidth} ${mainHeight} ${mainWidth - borderRadius} ${mainHeight}
                L ${muteSize + borderRadius} ${mainHeight}
                Q ${muteSize} ${mainHeight} ${muteSize} ${mainHeight - borderRadius}
                L ${muteSize} ${coinHeight + innerRadius}
                Q ${muteSize} ${coinHeight} ${muteSize - innerRadius} ${coinHeight}
                L ${borderRadius} ${coinHeight}
                Q 0 ${coinHeight} 0 ${coinHeight - borderRadius}
                L 0 ${borderRadius}
                Q 0 0 ${borderRadius} 0
                Z
              `} />
            </clipPath>
          </defs>
        </svg>

        {/* Main Coin Button avec clipPath SVG */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={onSendGift}
              disabled={disabled}
              className={cn(
                "absolute flex items-center justify-center",
                "bg-gradient-to-br from-gold/90 via-crimson/80 to-plum/90",
                "shadow-2xl shadow-gold/25",
                "transition-all duration-300 ease-out",
                "focus:outline-none focus-visible:ring-4 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                "cursor-pointer",
                !disabled && [
                  "hover:shadow-[0_0_60px_rgba(212,175,55,0.4)]",
                ],
                disabled && "opacity-50 cursor-not-allowed"
              )}
              style={{
                top: 0,
                left: 0,
                width: mainWidth,
                height: mainHeight,
                clipPath: `url(#${clipId})`,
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
              <div 
                className="relative flex items-center justify-center"
                style={{ 
                  marginRight: -muteSize / 4,
                  marginTop: -muteSize / 4 
                }}
              >
                <div className="relative">
                  <Coins className="w-24 h-24 text-white drop-shadow-lg" />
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

        {/* Contour SVG continu pour le bouton Coin */}
        <svg 
          className="absolute pointer-events-none"
          style={{ top: 0, left: 0, width: mainWidth, height: mainHeight }}
          viewBox={`0 0 ${mainWidth} ${mainHeight}`}
        >
          <path 
            d={`
              M ${borderRadius} 0
              L ${mainWidth - borderRadius} 0
              Q ${mainWidth} 0 ${mainWidth} ${borderRadius}
              L ${mainWidth} ${mainHeight - borderRadius}
              Q ${mainWidth} ${mainHeight} ${mainWidth - borderRadius} ${mainHeight}
              L ${muteSize + borderRadius} ${mainHeight}
              Q ${muteSize} ${mainHeight} ${muteSize} ${mainHeight - borderRadius}
              L ${muteSize} ${coinHeight + innerRadius}
              Q ${muteSize} ${coinHeight} ${muteSize - innerRadius} ${coinHeight}
              L ${borderRadius} ${coinHeight}
              Q 0 ${coinHeight} 0 ${coinHeight - borderRadius}
              L 0 ${borderRadius}
              Q 0 0 ${borderRadius} 0
              Z
            `}
            fill="none"
            stroke="hsl(var(--gold) / 0.4)"
            strokeWidth="2"
          />
        </svg>

        {/* Mute Button */}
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
                width: muteSize,
                height: muteSize,
                left: 0,
                bottom: 0,
                borderRadius: `0 ${innerRadius}px 0 ${borderRadius}px`,
              }}
            >
              {isMuted ? (
                <VolumeX className="w-8 h-8 text-muted-foreground transition-colors duration-200" />
              ) : (
                <Volume2 className="w-8 h-8 text-gold transition-colors duration-200" />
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
