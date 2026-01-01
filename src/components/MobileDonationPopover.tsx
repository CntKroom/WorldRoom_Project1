import { useState, useEffect, useRef } from "react";
import { Gift, X, Sparkles, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useKoiCoins } from "@/hooks/useKoiCoins";
import { DONATION_PRESET_AMOUNTS, MAX_DONATION_AMOUNT } from "@/lib/constants";

interface MobileDonationPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  creatorId?: string;
}

const MobileDonationPopover = ({ isOpen, onClose, creatorId }: MobileDonationPopoverProps) => {
  const { user } = useAuth();
  const { spendCoins, isProcessing } = useKoiCoins();
  const [amount, setAmount] = useState<number>(5);
  const [customValue, setCustomValue] = useState<string>("");
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [userBalance, setUserBalance] = useState<number>(0);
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
      }
    };

    fetchBalance();
  }, [user]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("mobile-donation-coins")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `id=eq.${user.id}`,
        },
        (payload) => {
          setUserBalance(payload.new.koi_coins as number);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handlePresetClick = (value: number) => {
    if (amount === value && !isCustomMode) {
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
      const cappedValue = Math.min(numValue, MAX_DONATION_AMOUNT);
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
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour envoyer des coins.",
        variant: "destructive",
      });
      return;
    }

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

    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      onClose();
    }, 1200);
  };

  const isValidAmount = amount >= 1 && amount <= userBalance && !isProcessing;

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
        onClick={onClose}
      />
      
      {/* Popover */}
      <div className="fixed bottom-24 left-4 right-4 z-50 lg:hidden animate-scale-in">
        <div className={cn(
          "bg-background/95 backdrop-blur-md rounded-2xl border border-gold/30",
          "shadow-xl shadow-gold/10 p-4",
          "transition-all duration-300",
          showSuccess && "border-gold/60 shadow-gold/25"
        )}>
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-gold" />
              <span className="font-serif text-lg font-medium text-foreground">Envoyer des Koi coins</span>
            </div>
            <button 
              onClick={onClose}
              className="p-1.5 rounded-full bg-background/60 hover:bg-background/80 transition-colors"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          {/* Custom Input */}
          <div className="relative mb-4">
            <input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              placeholder="Montant personnalisé..."
              value={isCustomMode ? customValue : ""}
              onChange={handleCustomChange}
              onFocus={handleCustomFocus}
              className={cn(
                "w-full px-4 py-3 rounded-xl text-sm font-medium text-center",
                "bg-background/60 border transition-all duration-200",
                "placeholder:text-muted-foreground/50",
                "outline-none focus:outline-none",
                isCustomMode && customValue
                  ? "border-gold/60 text-foreground"
                  : "border-border/50 text-muted-foreground focus:border-gold/40"
              )}
            />
          </div>

          {/* Preset Buttons */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {DONATION_PRESET_AMOUNTS.map((preset) => (
              <button
                key={preset}
                onClick={() => handlePresetClick(preset)}
                className={cn(
                  "px-3 py-3 rounded-xl font-medium text-sm",
                  "transition-all duration-200 ease-out active:scale-95",
                  "outline-none focus:outline-none",
                  amount === preset && !isCustomMode
                    ? "bg-gradient-to-br from-gold/90 via-crimson/80 to-plum/90 text-white shadow-md shadow-gold/25"
                    : "bg-background/60 text-muted-foreground border border-border/50 hover:border-gold/40 hover:text-foreground"
                )}
              >
                {preset}
              </button>
            ))}
          </div>

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={!isValidAmount}
            className={cn(
              "w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl",
              "font-medium text-sm text-white",
              "transition-all duration-300 ease-out active:scale-95",
              "outline-none focus:outline-none",
              isValidAmount
                ? "bg-gradient-to-br from-gold/90 via-crimson/80 to-plum/90 shadow-lg shadow-gold/20"
                : "bg-muted/50 text-muted-foreground cursor-not-allowed",
              showSuccess && "bg-gradient-to-br from-gold via-gold-soft to-gold shadow-lg shadow-gold/40"
            )}
          >
            {showSuccess ? (
              <>
                <Sparkles className="w-5 h-5 animate-pulse" />
                <span>Envoyé !</span>
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                <span>Envoyer {amount} coins</span>
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
};

export default MobileDonationPopover;
