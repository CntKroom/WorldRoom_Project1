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
  const innerRadius = 24; // Rayon pour les coins internes de l'encastrement

  // Génère un ID unique pour le clipPath
  const clipPathId = "coin-button-clip";

  return (
    <TooltipProvider delayDuration={200}>
      <div 
        className="relative"
        style={{ width: mainWidth, height: mainHeight }}
      >
        {/* SVG pour définir le clipPath avec coins arrondis */}
        <svg width="0" height="0" className="absolute">
          <defs>
            <clipPath id={clipPathId}>
              {/* Path avec encastrement arrondi en bas à gauche */}
              <path
                d={`
                  M ${borderRadius} 0
                  L ${mainWidth - borderRadius} 0
                  Q ${mainWidth} 0 ${mainWidth} ${borderRadius}
                  L ${mainWidth} ${mainHeight - borderRadius}
                  Q ${mainWidth} ${mainHeight} ${mainWidth - borderRadius} ${mainHeight}
                  L ${muteSize + innerRadius} ${mainHeight}
                  Q ${muteSize} ${mainHeight} ${muteSize} ${mainHeight - innerRadius}
                  L ${muteSize} ${mainHeight - muteSize + innerRadius}
                  Q ${muteSize} ${mainHeight - muteSize} ${muteSize - innerRadius} ${mainHeight - muteSize}
                  L 0 ${mainHeight - muteSize}
                  L 0 ${borderRadius}
                  Q 0 0 ${borderRadius} 0
                  Z
                `}
              />
            </clipPath>
          </defs>
        </svg>

        {/* Main Coin Button avec découpe arrondie */}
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
                clipPath: `url(#${clipPathId})`,
                borderRadius: `${borderRadius}px`,
              }}
            >
              {/* Glow effect layer */}
              <div
                className={cn(
                  "absolute inset-0 opacity-0 transition-opacity duration-300 pointer-events-none",
                  "bg-gradient-to-r from-gold/30 via-transparent to-gold/30"
                )}
              />

              {/* Icon container - décalé légèrement vers le haut et la droite pour compenser l'encastrement */}
              <div className="relative flex items-center justify-center" style={{ marginLeft: muteSize / 4, marginBottom: muteSize / 6 }}>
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

        {/* Mute Button - encastré dans l'angle bas gauche */}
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
                borderRadius: `${innerRadius}px ${innerRadius}px ${borderRadius}px ${innerRadius}px`,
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
