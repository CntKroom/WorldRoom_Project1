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

export const KoiCoinsCounter = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [balance, setBalance] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [previousBalance, setPreviousBalance] = useState<number | null>(null);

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
        setPreviousBalance(data.koi_coins);
      }
    };

    fetchBalance();
  }, [user]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("koi-coins-updates")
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
          
          // Trigger animation if balance changed
          if (previousBalance !== null && newBalance !== previousBalance) {
            setIsAnimating(true);
            setTimeout(() => setIsAnimating(false), 600);
          }
          
          setPreviousBalance(balance);
          setBalance(newBalance);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, balance, previousBalance]);

  // Trigger animation when balance changes locally
  useEffect(() => {
    if (previousBalance !== null && balance !== null && balance !== previousBalance) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 600);
      return () => clearTimeout(timer);
    }
  }, [balance, previousBalance]);

  if (!user || balance === null) {
    return null;
  }

  const handleClick = () => {
    navigate("/shop");
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={handleClick}
            className={cn(
              "inline-flex items-center gap-2 bg-background/30 backdrop-blur-sm rounded-full px-3 py-1.5 max-w-full",
              "border border-gold-soft/30 hover:border-gold-soft/50 transition-all duration-300",
              "hover:bg-background/40 cursor-pointer group",
              isAnimating && "animate-pulse"
            )}
          >
            <div
              className={cn(
                "relative",
                isAnimating && "animate-bounce"
              )}
            >
              <Coins 
                className={cn(
                  "w-5 h-5 text-gold-soft transition-all duration-300",
                  "group-hover:scale-110",
                  isAnimating && "text-gold-bright"
                )} 
              />
              {isAnimating && (
                <div className="absolute inset-0 animate-ping">
                  <Coins className="w-5 h-5 text-gold-soft opacity-50" />
                </div>
              )}
            </div>
            <span
              className={cn(
                "text-sm font-medium text-foreground/90 transition-all duration-300",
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
