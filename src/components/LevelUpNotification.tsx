import { useEffect, useState, useRef } from "react";
import { ArrowUp } from "lucide-react";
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
    if (previousLevelRef.current === null) {
      previousLevelRef.current = level;
      return;
    }

    if (level > previousLevelRef.current) {
      setNewLevel(level);
      setShowNotification(true);
      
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
    <div 
      className={cn(
        "fixed top-[6.5rem] right-4 z-[100]",
        "flex items-center gap-2 px-3 py-1.5 rounded-lg",
        "bg-background/90 backdrop-blur-md border",
        rank.borderColor,
        "shadow-lg",
        "animate-fade-in"
      )}
      style={{
        animation: "fade-in 0.2s ease-out, fade-out 0.2s ease-in 2.3s forwards"
      }}
    >
      <ArrowUp className={cn("w-4 h-4", rank.color)} />
      <span className={cn("text-sm font-semibold", rank.color, rank.textGlow)}>
        Niveau {newLevel}
      </span>
    </div>
  );
};
