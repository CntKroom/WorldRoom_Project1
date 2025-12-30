import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface FocusModeToggleProps {
  isFocusMode: boolean;
  onToggle: () => void;
  viewers?: number;
}

const FocusModeToggle = ({ isFocusMode, onToggle, viewers }: FocusModeToggleProps) => {
  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-3">
      {/* Viewers count - desktop only */}
      {viewers !== undefined && (
        <div className="hidden lg:flex items-center gap-2 px-3 py-2 rounded-full bg-background/40 backdrop-blur-sm border border-border/50">
          <Eye className="w-4 h-4 text-crimson" />
          <span className="text-sm text-foreground/80">{viewers.toLocaleString()}</span>
        </div>
      )}
      
      <button
        onClick={onToggle}
        className={cn(
          "p-3 rounded-full backdrop-blur-sm border transition-all duration-300",
          isFocusMode 
            ? "bg-crimson/20 border-crimson/50 glow-crimson" 
            : "bg-background/40 border-border/50 hover:bg-background/60"
        )}
      >
        {isFocusMode ? (
          <EyeOff className="w-5 h-5 text-crimson" />
        ) : (
          <Eye className="w-5 h-5" />
        )}
      </button>
    </div>
  );
};

export default FocusModeToggle;
