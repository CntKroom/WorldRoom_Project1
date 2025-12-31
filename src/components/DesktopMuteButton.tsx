import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DesktopMuteButtonProps {
  isMuted: boolean;
  onMuteToggle: () => void;
}

const DesktopMuteButton = ({ isMuted, onMuteToggle }: DesktopMuteButtonProps) => {
  const size = 80;
  const borderRadius = 32;

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={onMuteToggle}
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
              width: size,
              height: size,
              borderRadius: borderRadius,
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
    </TooltipProvider>
  );
};

export default DesktopMuteButton;
