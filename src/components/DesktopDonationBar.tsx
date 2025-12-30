import { useState, useRef, useEffect } from "react";
import { Coins, Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useKoiCoins } from "@/hooks/useKoiCoins";

interface DesktopDonationBarProps {
  onSendCoins?: (amount: number) => void;
  creatorId?: string;
}
const PRESET_AMOUNTS = [5, 10, 20, 50, 100, 500];
const MAX_AMOUNT = 99999;

const DesktopDonationBar = ({ onSendCoins, creatorId }: DesktopDonationBarProps) => {
  const { user } = useAuth();
  const { spendCoins, isProcessing } = useKoiCoins();
  const [amount, setAmount] = useState<number>(5);
  const [customValue, setCustomValue] = useState<string>("");
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [userBalance, setUserBalance] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [previousBalance, setPreviousBalance] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch initial balance
  useEffect(() => {
    if (!user) {
      setUserBalance(0);
      return;
    }

    const fetchBalance = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("koi_coins")
        .eq("id", user.id)
        .maybeSingle();

      if (!error && data) {
        setUserBalance(data.koi_coins);
        setPreviousBalance(data.koi_coins);
      }
    };

    fetchBalance();
  }, [user]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("donation-bar-coins")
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
          if (previousBalance !== newBalance) {
            setIsAnimating(true);
            setTimeout(() => setIsAnimating(false), 600);
          }
          
          setPreviousBalance(userBalance);
          setUserBalance(newBalance);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, userBalance, previousBalance]);

  // Focus input when switching to custom mode
  useEffect(() => {
    if (isCustomMode && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isCustomMode]);

  const handlePresetClick = (value: number) => {
    if (amount === value && !isCustomMode) {
      // Deselect if clicking the same preset
      setAmount(0);
    } else {
      setAmount(value);
      setIsCustomMode(false);
      setCustomValue("");
    }
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    const numValue = parseInt(value, 10);
    
    if (!isNaN(numValue)) {
      const cappedValue = Math.min(numValue, MAX_AMOUNT);
      setCustomValue(cappedValue.toString());
      setAmount(cappedValue);
      setIsCustomMode(true);
    } else if (value === "") {
      setCustomValue("");
      setAmount(0);
    }
  };

  const handleCustomFocus = () => {
    setIsCustomMode(true);
  };

  const handleSend = async () => {
    if (amount < 1) {
      toast({
        title: "Montant invalide",
        description: "Le montant minimum est de 1 coin.",
        variant: "destructive",
      });
      return;
    }

    if (amount > userBalance) {
      toast({
        title: "Solde insuffisant",
        description: `Vous n'avez que ${userBalance} coins disponibles.`,
        variant: "destructive",
      });
      return;
    }

    // Use secure server-side function for spending coins
    const result = await spendCoins(amount, "tip_sent", {
      creator_id: creatorId,
      tip_amount: amount,
    });

    if (!result.success) {
      toast({
        title: "Erreur",
        description: result.error || "L'envoi a échoué. Veuillez réessayer.",
        variant: "destructive",
      });
      return;
    }

    // Success
    setShowSuccess(true);
    onSendCoins?.(amount);

    // Reset after success animation
    setTimeout(() => {
      setShowSuccess(false);
    }, 1500);
  };

  const isValidAmount = amount >= 1 && amount <= userBalance && !isProcessing;

  return (
    <div 
      className={cn(
        "flex flex-col gap-3 p-4 rounded-xl",
        "bg-background/95 backdrop-blur-md border border-gold/30",
        "shadow-lg shadow-gold/10",
        "transition-all duration-300",
        "w-[200px]",
        showSuccess && "border-gold/60 shadow-gold/25"
      )}
    >
      {/* Preset Buttons - 2 columns layout */}
      <div className="grid grid-cols-2 gap-2">
        {PRESET_AMOUNTS.map((preset) => (
          <button
            key={preset}
            onClick={() => handlePresetClick(preset)}
            className={cn(
              "px-3 py-2.5 rounded-lg font-medium text-sm",
              "transition-all duration-200 ease-out",
              "outline-none focus:outline-none [-webkit-tap-highlight-color:transparent]",
              "cursor-pointer",
              amount === preset && !isCustomMode
                ? "bg-gradient-to-br from-gold/90 via-crimson/80 to-plum/90 text-white shadow-sm shadow-gold/25"
                : "bg-background/60 text-muted-foreground border border-border/50 hover:border-gold/40 hover:text-foreground"
            )}
          >
            {preset}
          </button>
        ))}
      </div>

      {/* Custom Input */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          placeholder="Montant personnalisé..."
          value={isCustomMode ? customValue : ""}
          onChange={handleCustomChange}
          onFocus={handleCustomFocus}
          className={cn(
            "w-full px-3 py-2.5 rounded-lg text-sm font-medium",
            "bg-background/60 border transition-all duration-200",
            "placeholder:text-muted-foreground/50",
            "outline-none focus:outline-none [-webkit-tap-highlight-color:transparent]",
            isCustomMode && customValue
              ? "border-gold/60 text-foreground"
              : "border-border/50 text-muted-foreground focus:border-gold/40"
          )}
        />
      </div>

      {/* Balance Display */}
      <div 
        className={cn(
          "flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-background/40 border border-border/30 transition-all duration-300",
          isAnimating && "border-gold/50 bg-gold/10"
        )}
      >
        <Coins 
          className={cn(
            "w-4 h-4 text-gold transition-all duration-300",
            isAnimating && "animate-bounce text-gold-bright"
          )} 
        />
        <span 
          className={cn(
            "font-medium text-sm text-muted-foreground transition-all duration-300",
            isAnimating && "text-gold-soft scale-105"
          )}
        >
          {userBalance.toLocaleString("fr-FR")} coins
        </span>
      </div>

      {/* Send Button */}
      <button
        onClick={handleSend}
        disabled={!isValidAmount}
        className={cn(
          "relative flex items-center justify-center gap-2 px-4 py-3 rounded-lg",
          "font-medium text-sm text-white",
          "transition-all duration-300 ease-out",
          "outline-none focus:outline-none [-webkit-tap-highlight-color:transparent]",
          "cursor-pointer",
          isValidAmount
            ? "bg-gradient-to-br from-gold/90 via-crimson/80 to-plum/90 hover:shadow-lg hover:shadow-gold/30 active:scale-95"
            : "bg-muted/50 text-muted-foreground cursor-not-allowed",
          showSuccess && "bg-gradient-to-br from-gold via-gold-soft to-gold shadow-lg shadow-gold/40"
        )}
      >
        {showSuccess ? (
          <>
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>Envoyé !</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            <span>Envoyer {Math.min(amount, MAX_AMOUNT).toLocaleString()}</span>
          </>
        )}
      </button>
    </div>
  );
};

export default DesktopDonationBar;
