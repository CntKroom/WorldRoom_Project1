import { useState, useRef, useEffect } from "react";
import { Conversation, PrivateMessage } from "@/hooks/usePrivateMessages";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Send, Coins, Loader2, Crown } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface ConversationViewProps {
  conversation: Conversation;
  isCreator: boolean;
  onBack: () => void;
  onSendReply: (message: string) => Promise<{ success: boolean; error?: string }>;
  onSendMessage?: (message: string) => Promise<{ success: boolean; error?: string; amountCharged?: number }>;
  messagePrice?: number | null;
  isSending?: boolean;
}

export const ConversationView = ({
  conversation,
  isCreator,
  onBack,
  onSendReply,
  onSendMessage,
  messagePrice,
  isSending = false,
}: ConversationViewProps) => {
  const [newMessage, setNewMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation.messages]);

  const handleSend = async () => {
    if (!newMessage.trim() || isSending) return;

    const message = newMessage.trim();
    setNewMessage("");

    if (isCreator) {
      await onSendReply(message);
    } else if (onSendMessage) {
      await onSendMessage(message);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border/50">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="shrink-0"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <Avatar className="h-10 w-10">
          <AvatarImage src={conversation.partnerAvatarUrl || undefined} />
          <AvatarFallback>
            {conversation.partnerUsername[0]?.toUpperCase() || "?"}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate">{conversation.partnerUsername}</p>
          {!isCreator && (
            <p className="text-xs text-muted-foreground">Créateur</p>
          )}
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-4">
          {conversation.messages.map((msg) => {
            const isFromCreator = msg.is_creator_reply;
            const isMyMessage = isCreator ? isFromCreator : !isFromCreator;

            return (
              <div
                key={msg.id}
                className={cn(
                  "flex flex-col max-w-[80%]",
                  isMyMessage ? "ml-auto items-end" : "mr-auto items-start"
                )}
              >
                <div
                  className={cn(
                    "rounded-2xl px-4 py-2 overflow-hidden",
                    isMyMessage
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-muted rounded-bl-md"
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap break-all">
                    {msg.message}
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-1 px-1">
                  {msg.is_creator_reply && (
                    <Crown className="h-3 w-3 text-gold" />
                  )}
                  {!msg.is_creator_reply && msg.amount_paid > 0 && (
                    <Badge
                      variant="secondary"
                      className="text-[10px] px-1.5 py-0 h-4"
                    >
                      <Coins className="h-2.5 w-2.5 mr-0.5 text-amber-500" />
                      {msg.amount_paid}
                    </Badge>
                  )}
                  <span className="text-[10px] text-muted-foreground">
                    {formatDistanceToNow(new Date(msg.created_at), {
                      addSuffix: true,
                      locale: fr,
                    })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t border-border/50">
        {!isCreator && messagePrice !== null && messagePrice !== undefined && (
          <div className="flex items-center gap-1.5 mb-2 text-xs text-muted-foreground">
            <Coins className="h-3.5 w-3.5 text-amber-500" />
            <span>
              L'envoi coûte <strong>{messagePrice} Koi Coins</strong>
            </span>
          </div>
        )}
        <div className="flex gap-2">
          <Textarea
            placeholder={
              isCreator ? "Répondre gratuitement..." : "Écrire un message..."
            }
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            className="min-h-[44px] max-h-[120px] resize-none"
            disabled={isSending}
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!newMessage.trim() || isSending}
            className="shrink-0"
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        {isCreator && (
          <p className="text-[10px] text-muted-foreground mt-1.5">
            Vos réponses sont gratuites
          </p>
        )}
      </div>
    </div>
  );
};
