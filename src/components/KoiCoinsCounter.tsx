import { useState, useEffect } from "react";
import { Coins } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface KoiCoinsCounterProps {
  variant?: "default" | "compact" | "minimal" | "inline";
  className?: string;
}

export const KoiCoinsCounter = ({ variant = "default", className }: KoiCoinsCounterProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [balance, setBalance] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // Fetch initial balance
  useEffect(() => {
    if (!user) {
      setBalance(null);
      return;
    }

    const fetchBalance = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("koi_coins")
        .eq("id", user.id)
        .maybeSingle();

      if (!error && data) {
        setBalance(data.koi_coins);
      }
    };

    fetchBalance();
  }, [user]);

  // Subscribe to realtime updates (unique channel per instance to avoid collisions on responsive duplicates)
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`koi-coins-updates-${user.id}-${variant}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `id=eq.${user.id}`,
        },
        (payload) => {
          const newBalance = payload.new.koi_coins as number;

          setBalance((prev) => {
            if (prev !== null && newBalance !== prev) {
              setIsAnimating(true);
              window.setTimeout(() => setIsAnimating(false), 600);
            }
            return newBalance;
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, variant]);

  if (!user || balance === null) {
    return null;
  }

  const handleClick = () => {
    navigate("/shop");
  };

  // Size variants for responsive design
  const sizeClasses = {
    default: "px-3 py-1.5 gap-2",
    compact: "px-2.5 py-1 gap-1.5",
    minimal: "px-2 py-1 gap-1",
    inline: "gap-1"
  };

  const iconSizes = {
    default: "w-5 h-5",
    compact: "w-4 h-4",
    minimal: "w-3.5 h-3.5",
    inline: "w-4 h-4"
  };

  const textSizes = {
    default: "text-sm",
    compact: "text-xs",
    minimal: "text-[11px]",
    inline: "text-sm"
  };

  const isInline = variant === "inline";

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={handleClick}
            className={cn(
              "inline-flex items-center transition-all duration-300 cursor-pointer group active:scale-95",
              !isInline && "bg-background/30 backdrop-blur-sm rounded-full max-w-full border border-gold-soft/30 hover:border-gold-soft/50 hover:bg-background/40",
              sizeClasses[variant],
              isAnimating && !isInline && "animate-pulse border-gold-soft/60 bg-gold/10",
              className
            )}
          >
            <div
              className={cn(
                "relative flex-shrink-0",
                isAnimating && "animate-bounce"
              )}
            >
              <Coins 
                className={cn(
                  "text-gold-soft transition-all duration-300",
                  iconSizes[variant],
                  "group-hover:scale-110",
                  isAnimating && "text-gold-bright"
                )} 
              />
              {isAnimating && (
                <div className="absolute inset-0 animate-ping">
                  <Coins className={cn(iconSizes[variant], "text-gold-soft opacity-50")} />
                </div>
              )}
            </div>
            <span
              className={cn(
                "font-medium text-foreground/90 transition-all duration-300 tabular-nums",
                textSizes[variant],
                isAnimating && "text-gold-soft scale-105"
              )}
            >
              {balance.toLocaleString("fr-FR")}
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="bg-background/95 border-gold-soft/30">
          <p className="text-sm">Votre solde de Koi Coins</p>
          <p className="text-xs text-muted-foreground">Cliquez pour acheter des coins</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
