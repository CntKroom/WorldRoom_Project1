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
  return (
    <TooltipProvider delayDuration={200}>
      <div className="relative inline-block">
        {/* Main Coin Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={onSendGift}
              disabled={disabled}
              className={cn(
                "relative flex items-center justify-center",
                "w-72 h-44 rounded-3xl",
                "bg-gradient-to-br from-gold/90 via-crimson/80 to-plum/90",
                "border-2 border-gold/40",
                "shadow-2xl shadow-gold/25",
                "transition-all duration-300 ease-out",
                "focus:outline-none focus-visible:ring-4 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                "cursor-pointer",
                !disabled && [
                  "hover:shadow-[0_0_60px_rgba(212,175,55,0.4)]",
                  "hover:scale-[1.03] hover:-translate-y-1",
                  "hover:border-gold/60",
                  "active:scale-[0.98] active:translate-y-0",
                  "active:shadow-lg",
                ],
                disabled && "opacity-50 cursor-not-allowed"
              )}
            >
              {/* Glow effect on hover */}
              <div
                className={cn(
                  "absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300",
                  "bg-gradient-to-r from-gold/30 via-transparent to-gold/30",
                  !disabled && "group-hover:opacity-100"
                )}
              />

              {/* Icon container */}
              <div className="relative flex items-center gap-4">
                <div className="relative">
                  <Coins className="w-16 h-16 text-white drop-shadow-lg" />
                  {/* Sparkle effect */}
                  <div className="absolute -top-2 -right-2 w-4 h-4 bg-white rounded-full opacity-90 animate-pulse" />
                  <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-white/80 rounded-full opacity-70 animate-pulse delay-300" />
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

        {/* Embedded Mute Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMuteToggle();
              }}
              className={cn(
                "absolute -bottom-3 -left-3",
                "flex items-center justify-center",
                "w-14 h-14 rounded-2xl",
                "transition-all duration-200 ease-out",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-crimson focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                "cursor-pointer",
                isMuted
                  ? "bg-background/70 backdrop-blur-md border-2 border-border/40"
                  : "bg-background/90 backdrop-blur-md border-2 border-border/60",
                "hover:bg-background hover:scale-110",
                "active:scale-95"
              )}
            >
              {isMuted ? (
                <VolumeX
                  className={cn(
                    "w-6 h-6 transition-colors duration-200",
                    "text-muted-foreground"
                  )}
                />
              ) : (
                <Volume2
                  className={cn(
                    "w-6 h-6 transition-colors duration-200",
                    "text-foreground"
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
