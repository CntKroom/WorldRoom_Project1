import { useState, useRef, useEffect } from "react";
import { Coins, Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

interface DesktopDonationBarProps {
  onSendCoins?: (amount: number) => void;
}

const PRESET_AMOUNTS = [5, 10, 50];

const DesktopDonationBar = ({ onSendCoins }: DesktopDonationBarProps) => {
  const [amount, setAmount] = useState<number>(5);
  const [customValue, setCustomValue] = useState<string>("");
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when switching to custom mode
  useEffect(() => {
    if (isCustomMode && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isCustomMode]);

  const handlePresetClick = (value: number) => {
    setAmount(value);
    setIsCustomMode(false);
    setCustomValue("");
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    setCustomValue(value);
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue) && numValue >= 1) {
      setAmount(numValue);
    } else if (value === "") {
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

    setIsSending(true);
    
    // Simulate sending animation
    await new Promise((resolve) => setTimeout(resolve, 600));
    
    setIsSending(false);
    setShowSuccess(true);
    
    // Callback
    onSendCoins?.(amount);
    
    toast({
      title: "Coins envoyés !",
      description: `${amount} coins ont été envoyés avec succès.`,
    });

    // Reset after success animation
    setTimeout(() => {
      setShowSuccess(false);
    }, 1500);
  };

  const isValidAmount = amount >= 1;

  return (
    <div 
      className={cn(
        "flex items-center gap-3 p-3 rounded-2xl",
        "bg-gradient-to-br from-background/95 via-background/90 to-background/85",
        "backdrop-blur-md border border-gold/30",
        "shadow-lg shadow-gold/10",
        "transition-all duration-300",
        showSuccess && "border-gold/60 shadow-gold/25"
      )}
    >
      {/* Preset Buttons */}
      <div className="flex items-center gap-2">
        {PRESET_AMOUNTS.map((preset) => (
          <button
            key={preset}
            onClick={() => handlePresetClick(preset)}
            className={cn(
              "px-3 py-2 rounded-xl font-medium text-sm",
              "transition-all duration-200 ease-out",
              "outline-none focus:outline-none [-webkit-tap-highlight-color:transparent]",
              "cursor-pointer",
              amount === preset && !isCustomMode
                ? "bg-gradient-to-br from-gold/90 via-crimson/80 to-plum/90 text-white shadow-md shadow-gold/25"
                : "bg-background/60 text-muted-foreground border border-border/50 hover:border-gold/40 hover:text-foreground"
            )}
          >
            {preset}
          </button>
        ))}
      </div>

      {/* Separator */}
      <div className="w-px h-8 bg-border/50" />

      {/* Custom Input */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          placeholder="..."
          value={isCustomMode ? customValue : ""}
          onChange={handleCustomChange}
          onFocus={handleCustomFocus}
          className={cn(
            "w-16 px-3 py-2 rounded-xl text-sm font-medium text-center",
            "bg-background/60 border transition-all duration-200",
            "placeholder:text-muted-foreground/50",
            "outline-none focus:outline-none [-webkit-tap-highlight-color:transparent]",
            isCustomMode && customValue
              ? "border-gold/60 text-foreground"
              : "border-border/50 text-muted-foreground focus:border-gold/40"
          )}
        />
      </div>

      {/* Separator */}
      <div className="w-px h-8 bg-border/50" />

      {/* Total Display */}
      <div className="flex items-center gap-2 px-3">
        <Coins className={cn(
          "w-5 h-5 transition-colors duration-300",
          isValidAmount ? "text-gold" : "text-muted-foreground"
        )} />
        <span className={cn(
          "font-serif text-xl font-semibold transition-all duration-300",
          isValidAmount ? "text-foreground" : "text-muted-foreground",
          showSuccess && "text-gold"
        )}>
          {amount}
        </span>
      </div>

      {/* Send Button */}
      <button
        onClick={handleSend}
        disabled={!isValidAmount || isSending}
        className={cn(
          "relative flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl",
          "font-medium text-sm text-white",
          "transition-all duration-300 ease-out",
          "outline-none focus:outline-none [-webkit-tap-highlight-color:transparent]",
          "cursor-pointer",
          isValidAmount && !isSending
            ? "bg-gradient-to-br from-gold/90 via-crimson/80 to-plum/90 hover:shadow-lg hover:shadow-gold/30 active:scale-95"
            : "bg-muted/50 text-muted-foreground cursor-not-allowed",
          isSending && "animate-pulse",
          showSuccess && "bg-gradient-to-br from-gold via-gold-soft to-gold shadow-lg shadow-gold/40"
        )}
      >
        {showSuccess ? (
          <>
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>Envoyé !</span>
          </>
        ) : isSending ? (
          <>
            <Coins className="w-4 h-4 animate-spin" />
            <span>Envoi...</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            <span>Envoyer</span>
          </>
        )}
      </button>
    </div>
  );
};

export default DesktopDonationBar;
