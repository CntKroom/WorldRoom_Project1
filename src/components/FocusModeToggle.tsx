import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface FocusModeToggleProps {
  isFocusMode: boolean;
  onToggle: () => void;
}

const FocusModeToggle = ({ isFocusMode, onToggle }: FocusModeToggleProps) => {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "fixed top-4 right-4 z-50 p-3 rounded-full backdrop-blur-sm border transition-all duration-300",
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
  );
};

export default FocusModeToggle;
