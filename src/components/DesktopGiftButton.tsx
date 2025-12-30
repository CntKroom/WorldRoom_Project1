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
                "w-48 h-16 rounded-2xl",
                "bg-gradient-to-r from-gold/90 via-crimson/80 to-plum/90",
                "border border-gold/30",
                "shadow-lg shadow-gold/20",
                "transition-all duration-300 ease-out",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                "cursor-pointer",
                !disabled && [
                  "hover:shadow-xl hover:shadow-gold/30",
                  "hover:scale-[1.02] hover:-translate-y-0.5",
                  "hover:border-gold/50",
                  "active:scale-[0.98] active:translate-y-0",
                  "active:shadow-md",
                ],
                disabled && "opacity-50 cursor-not-allowed"
              )}
            >
              {/* Glow effect on hover */}
              <div
                className={cn(
                  "absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300",
                  "bg-gradient-to-r from-gold/20 via-transparent to-gold/20",
                  !disabled && "group-hover:opacity-100"
                )}
              />

              {/* Icon container */}
              <div className="relative flex items-center gap-3">
                <div className="relative">
                  <Coins className="w-7 h-7 text-white drop-shadow-md" />
                  {/* Sparkle effect */}
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full opacity-80 animate-pulse" />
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
                "absolute -bottom-2 -left-2",
                "flex items-center justify-center",
                "w-10 h-10 rounded-xl",
                "transition-all duration-200 ease-out",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-crimson focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                "cursor-pointer",
                isMuted
                  ? "bg-background/60 backdrop-blur-md border border-border/30"
                  : "bg-background/80 backdrop-blur-md border border-border/50",
                "hover:bg-background/90 hover:scale-105",
                "active:scale-95"
              )}
            >
              {isMuted ? (
                <VolumeX
                  className={cn(
                    "w-4 h-4 transition-colors duration-200",
                    "text-muted-foreground"
                  )}
                />
              ) : (
                <Volume2
                  className={cn(
                    "w-4 h-4 transition-colors duration-200",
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
