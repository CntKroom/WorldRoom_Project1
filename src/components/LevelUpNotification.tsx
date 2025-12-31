import { useEffect, useState, useRef } from "react";
import { Trophy, Star, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUserProgression, getRankFromLevel } from "@/hooks/useUserProgression";

interface LevelUpNotificationProps {
  totalXp: number;
}

export const LevelUpNotification = ({ totalXp }: LevelUpNotificationProps) => {
  const [showNotification, setShowNotification] = useState(false);
  const [newLevel, setNewLevel] = useState<number | null>(null);
  const previousLevelRef = useRef<number | null>(null);
  const { level } = useUserProgression(totalXp);

  useEffect(() => {
    // Initialize previous level on first render
    if (previousLevelRef.current === null) {
      previousLevelRef.current = level;
      return;
    }

    // Check if level increased
    if (level > previousLevelRef.current) {
      setNewLevel(level);
      setShowNotification(true);
      
      // Hide notification after 2.5 seconds
      const timer = setTimeout(() => {
        setShowNotification(false);
        setNewLevel(null);
      }, 2500);

      previousLevelRef.current = level;
      return () => clearTimeout(timer);
    }

    previousLevelRef.current = level;
  }, [level]);

  if (!showNotification || newLevel === null) return null;

  const rank = getRankFromLevel(newLevel);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
      <div 
        className={cn(
          "flex flex-col items-center gap-3 p-6 rounded-2xl",
          "bg-background/95 backdrop-blur-xl border-2",
          rank.borderColor,
          "shadow-2xl",
          "animate-scale-in"
        )}
        style={{
          animation: "scale-in 0.3s ease-out, fade-out 0.3s ease-in 2.2s forwards"
        }}
      >
        <div className="flex items-center gap-2">
          <Sparkles className={cn("w-6 h-6", rank.color)} />
          <span className="text-lg font-bold text-foreground">LEVEL UP!</span>
          <Sparkles className={cn("w-6 h-6", rank.color)} />
        </div>
        
        <div className={cn(
          "flex items-center gap-3 px-4 py-2 rounded-xl",
          rank.bgColor
        )}>
          <Trophy className={cn("w-8 h-8", rank.color)} />
          <span className={cn("text-4xl font-black", rank.color, rank.textGlow)}>
            {newLevel}
          </span>
        </div>
        
        <span className={cn("text-sm font-medium", rank.color)}>
          {rank.name}
        </span>
      </div>
    </div>
  );
};
