import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Radio, CheckCircle2 } from "lucide-react";

interface LiveNotificationBubbleProps {
  message: string;
  description?: string;
  type: "start" | "end";
  duration?: number;
  onComplete?: () => void;
}

const LiveNotificationBubble = ({
  message,
  description,
  type,
  duration = 2500,
  onComplete,
}: LiveNotificationBubbleProps) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onComplete?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] animate-fade-in pointer-events-none">
      <div
        className={cn(
          "flex items-center gap-3 px-5 py-3 rounded-full backdrop-blur-md shadow-lg",
          "border transition-all duration-300",
          type === "start"
            ? "bg-crimson/90 border-crimson-glow/50 text-foreground"
            : "bg-card/90 border-border/50 text-foreground"
        )}
      >
        {type === "start" ? (
          <Radio className="w-5 h-5 animate-pulse" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-green-400" />
        )}
        <div className="flex flex-col">
          <span className="text-sm font-medium">{message}</span>
          {description && (
            <span className="text-xs opacity-80">{description}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveNotificationBubble;
