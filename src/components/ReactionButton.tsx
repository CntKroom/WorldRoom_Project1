import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReactionButtonProps {
  icon: LucideIcon;
  count?: number;
  isActive?: boolean;
  activeColor?: string;
  onClick: () => void;
}

const ReactionButton = ({ 
  icon: Icon, 
  count, 
  isActive = false, 
  activeColor = "text-gold",
  onClick 
}: ReactionButtonProps) => {
  return (
    <button 
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="flex flex-col items-center gap-1 group"
    >
      <div 
        className={cn(
          "p-3 rounded-full bg-background/40 backdrop-blur-sm border border-border/50 transition-all duration-300",
          "group-hover:bg-background/60 group-hover:scale-110",
          isActive && "glow-crimson"
        )}
      >
        <Icon 
          className={cn(
            "w-6 h-6 transition-colors duration-300",
            isActive ? activeColor : "text-foreground",
            isActive && "fill-current"
          )} 
        />
      </div>
      {count !== undefined && (
        <span className="text-xs font-medium text-foreground/70">
          {count >= 1000 ? `${(count / 1000).toFixed(1)}k` : count}
        </span>
      )}
    </button>
  );
};

export default ReactionButton;
