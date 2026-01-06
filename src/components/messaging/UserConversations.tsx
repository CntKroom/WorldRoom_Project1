import { useEffect, useState } from "react";
import { usePrivateMessages, Conversation } from "@/hooks/usePrivateMessages";
import { ConversationView } from "./ConversationView";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Loader2, MessagesSquare, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "@/hooks/use-toast";

export const UserConversations = () => {
  const {
    conversations,
    isLoading,
    fetchUserConversations,
    markRepliesAsRead,
    sendMessage,
    getMessagePrice,
  } = usePrivateMessages();

  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [messagePrice, setMessagePrice] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchUserConversations();
  }, [fetchUserConversations]);

  // Update selected conversation when conversations change
  useEffect(() => {
    if (selectedConversation) {
      const updated = conversations.find(
        (c) => c.partnerId === selectedConversation.partnerId
      );
      if (updated) {
        setSelectedConversation(updated);
      }
    }
  }, [conversations, selectedConversation?.partnerId]);

  const handleSelectConversation = async (conv: Conversation) => {
    setSelectedConversation(conv);
    
    // Fetch message price
    const price = await getMessagePrice(conv.partnerId);
    setMessagePrice(price);
    
    if (conv.unreadCount > 0) {
      await markRepliesAsRead(conv.partnerId);
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!selectedConversation) return { success: false, error: "No conversation" };

    setIsSending(true);
    const result = await sendMessage(selectedConversation.partnerId, message);
    setIsSending(false);

    if (result.success) {
      toast({
        title: "Message envoyé",
        description: `${result.amountCharged} Koi Coins dépensés`,
      });
      // Refresh to get the new message
      await fetchUserConversations();
      // Update price (might have changed from first message to regular)
      const newPrice = await getMessagePrice(selectedConversation.partnerId);
      setMessagePrice(newPrice);
    } else {
      toast({
        title: "Erreur",
        description: result.error || "Impossible d'envoyer le message",
        variant: "destructive",
      });
    }

    return result;
  };

  const totalUnread = conversations.reduce((acc, c) => acc + c.unreadCount, 0);

  // If a conversation is selected, show the conversation view
  if (selectedConversation) {
    return (
      <Card className="bg-card/30 backdrop-blur-sm border-primary/20">
        <CardContent className="p-0 h-[500px]">
          <ConversationView
            conversation={selectedConversation}
            isCreator={false}
            onBack={() => setSelectedConversation(null)}
            onSendReply={async () => ({ success: false })}
            onSendMessage={handleSendMessage}
            messagePrice={messagePrice}
            isSending={isSending}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/30 backdrop-blur-sm border-primary/20">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base">
            <MessagesSquare className="h-5 w-5" />
            Mes conversations
          </div>
          {totalUnread > 0 && (
            <Badge variant="destructive" className="text-xs">
              {totalUnread} non lu{totalUnread > 1 ? "s" : ""}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : conversations.length === 0 ? (
          <div className="text-center py-4 text-muted-foreground">
            <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Aucune conversation</p>
            <p className="text-xs mt-0.5">
              Envoyez un message à un créateur pour démarrer
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              {(showAll ? conversations : conversations.slice(0, 3)).map((conv) => (
                <div
                  key={conv.partnerId}
                  className="flex items-start gap-3 p-3 rounded-lg border border-rose/40 hover:border-rose hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => handleSelectConversation(conv)}
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={conv.partnerAvatarUrl || undefined} />
                    <AvatarFallback>
                      {conv.partnerUsername[0]?.toUpperCase() || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-medium text-sm truncate">
                          {conv.partnerUsername}
                        </span>
                        {conv.unreadCount > 0 && (
                          <Badge
                            variant="destructive"
                            className="text-[10px] px-1.5 py-0 h-4"
                          >
                            {conv.unreadCount}
                          </Badge>
                        )}
                      </div>
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(new Date(conv.lastMessageAt), {
                          addSuffix: true,
                          locale: fr,
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {conv.lastMessage}
                    </p>
                    {conv.hasCreatorReplied && conv.unreadCount > 0 && (
                      <Badge
                        variant="secondary"
                        className="text-[10px] mt-1 px-1.5 py-0"
                      >
                        Message reçu
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {!showAll && conversations.length > 3 && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full mt-3 text-xs text-muted-foreground"
                onClick={() => setShowAll(true)}
              >
                <ChevronDown className="h-4 w-4 mr-1" />
                Voir plus ({conversations.length - 3})
              </Button>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};
