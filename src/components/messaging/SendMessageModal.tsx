import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageCircle, Coins, Loader2, Sparkles } from "lucide-react";
import { usePrivateMessages } from "@/hooks/usePrivateMessages";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface SendMessageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  creatorId: string;
  creatorName: string;
  creatorAvatar?: string | null;
}

export const SendMessageModal = ({
  open,
  onOpenChange,
  creatorId,
  creatorName,
  creatorAvatar,
}: SendMessageModalProps) => {
  const { user } = useAuth();
  const { getMessagePrice, getMessagingSettings, sendMessage } = usePrivateMessages();
  
  const [message, setMessage] = useState("");
  const [price, setPrice] = useState<number | null>(null);
  const [isFirstMessage, setIsFirstMessage] = useState(false);
  const [standardPrice, setStandardPrice] = useState<number>(50);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Fetch pricing when modal opens
  useEffect(() => {
    const fetchPricing = async () => {
      if (!open || !user) return;
      
      setIsLoading(true);
      try {
        const [currentPrice, settings] = await Promise.all([
          getMessagePrice(creatorId),
          getMessagingSettings(creatorId),
        ]);
        
        setPrice(currentPrice);
        if (settings) {
          setStandardPrice(settings.message_price);
          setIsFirstMessage(
            settings.first_message_discount_enabled &&
            currentPrice === settings.first_message_price
          );
        }
      } catch (error) {
        console.error("Error fetching pricing:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPricing();
  }, [open, user, creatorId, getMessagePrice, getMessagingSettings]);

  const handleSend = async () => {
    if (!message.trim() || !price) return;

    setIsSending(true);
    const result = await sendMessage(creatorId, message.trim());
    setIsSending(false);

    if (result.success) {
      toast.success(`Message envoyé ! (${result.amountCharged} Koi Coins)`);
      setMessage("");
      onOpenChange(false);
    } else {
      toast.error(result.error || "Erreur lors de l'envoi");
    }
  };

  const charactersLeft = 1000 - message.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={creatorAvatar || undefined} />
              <AvatarFallback>{creatorName[0]?.toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-base font-semibold">Message à {creatorName}</p>
              <p className="text-xs text-muted-foreground font-normal">
                Message privé payant
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : price === null ? (
          <div className="py-6 text-center text-muted-foreground">
            Ce créateur n'accepte pas les messages pour le moment.
          </div>
        ) : (
          <div className="space-y-4">
            {/* Price display */}
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Prix du message
                </span>
                <div className="flex items-center gap-1.5">
                  <Coins className="h-4 w-4 text-amber-500" />
                  <span className="font-bold text-lg">{price}</span>
                  <span className="text-xs text-muted-foreground">Koi Coins</span>
                </div>
              </div>
              
              {isFirstMessage && (
                <div className="flex items-center gap-2 text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 rounded-md px-2 py-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    Tarif premier message ! (Standard: {standardPrice} Koi Coins)
                  </span>
                </div>
              )}
            </div>

            {/* Message input */}
            <div className="space-y-2">
              <Textarea
                placeholder="Écrivez votre message..."
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 1000))}
                className="min-h-[120px] resize-none"
                disabled={isSending}
              />
              <p
                className={`text-xs text-right ${
                  charactersLeft < 100
                    ? "text-amber-500"
                    : "text-muted-foreground"
                }`}
              >
                {charactersLeft} caractères restants
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => onOpenChange(false)}
                disabled={isSending}
              >
                Annuler
              </Button>
              <Button
                className="flex-1 gap-2"
                onClick={handleSend}
                disabled={!message.trim() || isSending}
              >
                {isSending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <MessageCircle className="h-4 w-4" />
                    Envoyer ({price} Coins)
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
