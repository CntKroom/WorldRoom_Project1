import { useState, useEffect } from "react";
import { MessageSquareHeart, Loader2, Globe, Lock, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useKoiCoins } from "@/hooks/useKoiCoins";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface TipNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  liveId: string;
  creatorId: string;
}

const TipNoteModal = ({ isOpen, onClose, liveId, creatorId }: TipNoteModalProps) => {
  const { user } = useAuth();
  const { spendCoins, isProcessing } = useKoiCoins();
  const [message, setMessage] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [publicPrice, setPublicPrice] = useState(50);
  const [privatePrice, setPrivatePrice] = useState(100);
  const [tipNotesEnabled, setTipNotesEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userBalance, setUserBalance] = useState(0);

  useEffect(() => {
    const fetchSettings = async () => {
      if (!creatorId || !user) return;
      setIsLoading(true);

      // Fetch creator's tip note settings
      const { data: creatorProfile } = await supabase
        .from("profiles")
        .select("tip_notes_enabled, tip_note_public_price, tip_note_private_price")
        .eq("id", creatorId)
        .maybeSingle();

      if (creatorProfile) {
        setTipNotesEnabled(creatorProfile.tip_notes_enabled ?? false);
        setPublicPrice(creatorProfile.tip_note_public_price ?? 50);
        setPrivatePrice(creatorProfile.tip_note_private_price ?? 100);
      }

      // Fetch user's balance
      const { data: userProfile } = await supabase
        .from("profiles")
        .select("koi_coins")
        .eq("id", user.id)
        .maybeSingle();

      if (userProfile) {
        setUserBalance(userProfile.koi_coins ?? 0);
      }

      setIsLoading(false);
    };

    if (isOpen) {
      fetchSettings();
    }
  }, [creatorId, user, isOpen]);

  const currentPrice = isPrivate ? privatePrice : publicPrice;
  const hasEnoughBalance = userBalance >= currentPrice;

  const handleSend = async () => {
    if (!user || !message.trim() || !hasEnoughBalance) return;

    // Spend coins
    const result = await spendCoins(currentPrice, "tip_sent", {
      creator_id: creatorId,
      tip_note: true,
      is_private: isPrivate,
    });

    if (!result.success) {
      toast({
        title: "Erreur",
        description: result.error || "Impossible d'envoyer la tip note",
        variant: "destructive",
      });
      return;
    }

    // Insert tip note
    const { error } = await supabase.from("tip_notes").insert({
      live_id: liveId,
      sender_id: user.id,
      creator_id: creatorId,
      amount: currentPrice,
      message: message.trim(),
      is_private: isPrivate,
    });

    if (error) {
      console.error("Error inserting tip note:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer la tip note",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Tip Note envoyée !",
      description: isPrivate ? "Le créateur verra votre message privé" : "Votre message est visible par tous",
    });

    setMessage("");
    onClose();
  };

  if (!tipNotesEnabled) {
    return (
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquareHeart className="w-5 h-5 text-crimson" />
              Tip Notes
            </DialogTitle>
          </DialogHeader>
          <div className="text-center py-6 text-muted-foreground">
            Ce créateur n'a pas activé les Tip Notes.
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquareHeart className="w-5 h-5 text-crimson" />
            Envoyer une Tip Note
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Type selection */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setIsPrivate(false)}
                className={cn(
                  "flex flex-col items-center gap-2 p-4 rounded-lg border transition-all",
                  !isPrivate 
                    ? "border-gold bg-gold/10 text-gold" 
                    : "border-border/50 hover:border-border"
                )}
              >
                <Globe className="w-5 h-5" />
                <span className="text-sm font-medium">Publique</span>
                <span className="text-xs text-muted-foreground">{publicPrice} KoiCoins</span>
              </button>
              <button
                onClick={() => setIsPrivate(true)}
                className={cn(
                  "flex flex-col items-center gap-2 p-4 rounded-lg border transition-all",
                  isPrivate 
                    ? "border-plum-light bg-plum/10 text-plum-light" 
                    : "border-border/50 hover:border-border"
                )}
              >
                <Lock className="w-5 h-5" />
                <span className="text-sm font-medium">Privée</span>
                <span className="text-xs text-muted-foreground">{privatePrice} KoiCoins</span>
              </button>
            </div>

            {/* Message */}
            <div className="space-y-2">
              <Label htmlFor="tip-message" className="text-sm text-muted-foreground">
                Votre message
              </Label>
              <Textarea
                id="tip-message"
                placeholder={isPrivate ? "Message privé pour le créateur..." : "Message visible par tous..."}
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 200))}
                className="resize-none bg-background/50"
                rows={3}
              />
              <p className="text-xs text-muted-foreground text-right">
                {message.length}/200
              </p>
            </div>

            {/* Balance warning */}
            {!hasEnoughBalance && (
              <p className="text-sm text-destructive">
                Solde insuffisant ({userBalance} KoiCoins disponibles)
              </p>
            )}

            {/* Send button */}
            <Button
              onClick={handleSend}
              disabled={!message.trim() || !hasEnoughBalance || isProcessing}
              className="w-full bg-gradient-to-r from-crimson to-crimson-glow hover:from-crimson-glow hover:to-crimson"
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Send className="w-4 h-4 mr-2" />
              )}
              Envoyer ({currentPrice} KoiCoins)
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TipNoteModal;
