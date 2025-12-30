import { useState } from "react";
import { Coins, Volume2, VolumeX, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useKoiCoins } from "@/hooks/useKoiCoins";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

interface DesktopGiftButtonProps {
  isMuted: boolean;
  onMuteToggle: () => void;
  onSendGift?: (amount: number) => void;
  creatorId?: string;
}

const DesktopGiftButton = ({
  isMuted,
  onMuteToggle,
  onSendGift,
  creatorId,
}: DesktopGiftButtonProps) => {
  const { user } = useAuth();
  const { spendCoins, isProcessing } = useKoiCoins();
  const [showSuccess, setShowSuccess] = useState(false);
  // Dimensions
  const mainWidth = 380;
  const mainHeight = 240;
  const muteSize = 80;
  const borderRadius = 32;
  const innerRadius = 24;
  const coinHeight = mainHeight - muteSize;

  // Unique ID for clipPath
  const clipId = "coin-button-clip";

  const handleSendCoin = async () => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour envoyer des coins.",
        variant: "destructive",
      });
      return;
    }

    if (isProcessing) return;

    const result = await spendCoins(1, "tip_sent", {
      creator_id: creatorId,
      tip_amount: 1,
    });

    if (!result.success) {
      toast({
        title: "Erreur",
        description: result.error || "Impossible d'envoyer le coin.",
        variant: "destructive",
      });
      return;
    }

    // Success animation
    setShowSuccess(true);
    onSendGift?.(1);
    setTimeout(() => setShowSuccess(false), 800);
  };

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
              {/* Forme en L inversé avec courbe de Bézier uniquement à l'angle interne */}
              <path d={`
                M ${borderRadius} 0
                L ${mainWidth - borderRadius} 0
                Q ${mainWidth} 0 ${mainWidth} ${borderRadius}
                L ${mainWidth} ${mainHeight - borderRadius}
                Q ${mainWidth} ${mainHeight} ${mainWidth - borderRadius} ${mainHeight}
                L ${muteSize} ${mainHeight}
                L ${muteSize} ${coinHeight + innerRadius}
                Q ${muteSize} ${coinHeight} ${muteSize - innerRadius} ${coinHeight}
                L 0 ${coinHeight}
                L 0 ${borderRadius}
                Q 0 0 ${borderRadius} 0
                Z
              `} />
            </clipPath>
          </defs>
        </svg>

        {/* Conteneur pour le bouton Coin + contour (scale ensemble) */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={handleSendCoin}
              disabled={isProcessing}
              className={cn(
                "absolute flex items-center justify-center",
                "transition-all duration-200 ease-out origin-center",
                "cursor-pointer",
                "outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0",
                "[-webkit-tap-highlight-color:transparent]",
                !isProcessing && "active:scale-[0.97]",
                isProcessing && "opacity-70 cursor-wait",
                showSuccess && "scale-[0.98]"
              )}
              style={{
                top: 0,
                left: 0,
                width: mainWidth,
                height: mainHeight,
                background: 'transparent',
              }}
            >
              {/* Background avec clipPath */}
              <div
                className={cn(
                  "absolute inset-0",
                  "bg-gradient-to-br from-gold/90 via-crimson/80 to-plum/90",
                  "shadow-2xl shadow-gold/25",
                  "transition-all duration-300",
                  !isProcessing && "hover:shadow-[0_0_60px_rgba(212,175,55,0.4)]",
                  showSuccess && "from-gold via-gold-soft to-gold shadow-gold/50"
                )}
                style={{
                  clipPath: `url(#${clipId})`,
                }}
              />

              {/* Contour SVG intégré au bouton */}
              <svg 
                className="absolute inset-0 pointer-events-none"
                style={{ width: mainWidth, height: mainHeight }}
                viewBox={`0 0 ${mainWidth} ${mainHeight}`}
              >
                <path 
                  d={`
                    M ${borderRadius} 0
                    L ${mainWidth - borderRadius} 0
                    Q ${mainWidth} 0 ${mainWidth} ${borderRadius}
                    L ${mainWidth} ${mainHeight - borderRadius}
                    Q ${mainWidth} ${mainHeight} ${mainWidth - borderRadius} ${mainHeight}
                    L ${muteSize} ${mainHeight}
                    L ${muteSize} ${coinHeight + innerRadius}
                    Q ${muteSize} ${coinHeight} ${muteSize - innerRadius} ${coinHeight}
                    L 0 ${coinHeight}
                    L 0 ${borderRadius}
                    Q 0 0 ${borderRadius} 0
                    Z
                  `}
                  fill="none"
                  stroke="hsl(var(--gold) / 0.4)"
                  strokeWidth="2"
                />
              </svg>

              {/* Icon container */}
              <div 
                className="relative flex items-center justify-center pointer-events-none"
                style={{ 
                  marginRight: -muteSize / 4,
                  marginTop: -muteSize / 4 
                }}
              >
                <div className="relative">
                  {isProcessing ? (
                    <Loader2 className="w-24 h-24 text-white drop-shadow-lg animate-spin" />
                  ) : (
                    <>
                      <Coins className={cn(
                        "w-24 h-24 text-white drop-shadow-lg transition-transform duration-200",
                        showSuccess && "scale-110"
                      )} />
                      <div className="absolute -top-3 -right-3 w-6 h-6 bg-white rounded-full opacity-90 animate-pulse" />
                      <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-white/80 rounded-full opacity-70 animate-pulse" style={{ animationDelay: '300ms' }} />
                    </>
                  )}
                </div>
              </div>
            </button>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            className="bg-background/95 backdrop-blur-sm border-border/50 text-foreground"
          >
            <p>Envoyer 1 coin</p>
          </TooltipContent>
        </Tooltip>

        {/* Mute Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMuteToggle();
              }}
              className={cn(
                "absolute flex items-center justify-center z-10",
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
