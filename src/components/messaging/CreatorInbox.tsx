import { useEffect, useState } from "react";
import { usePrivateMessages, Conversation } from "@/hooks/usePrivateMessages";
import { ConversationView } from "./ConversationView";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle, Sparkles, Loader2, Inbox, MessagesSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "@/hooks/use-toast";

interface CreatorInboxProps {
  compact?: boolean;
}

export const CreatorInbox = ({ compact = false }: CreatorInboxProps) => {
  const {
    conversations,
    isLoading,
    fetchConversations,
    getNewMessages,
    getOngoingConversations,
    markConversationAsRead,
    sendCreatorReply,
  } = usePrivateMessages();

  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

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
    if (conv.unreadCount > 0) {
      await markConversationAsRead(conv.partnerId);
    }
  };

  const handleSendReply = async (message: string) => {
    if (!selectedConversation) return { success: false, error: "No conversation" };

    setIsSending(true);
    const result = await sendCreatorReply(selectedConversation.partnerId, message);
    setIsSending(false);

    if (result.success) {
      toast({
        title: "Message envoyé",
        description: "Votre réponse a été envoyée",
      });
      // Refresh to get the new message
      await fetchConversations();
    } else {
      toast({
        title: "Erreur",
        description: result.error || "Impossible d'envoyer le message",
        variant: "destructive",
      });
    }

    return result;
  };

  const newMessages = getNewMessages();
  const ongoingConversations = getOngoingConversations();
  const totalUnread =
    newMessages.reduce((acc, c) => acc + c.unreadCount, 0) +
    ongoingConversations.reduce((acc, c) => acc + c.unreadCount, 0);

  // If a conversation is selected, show the conversation view
  if (selectedConversation) {
    return (
      <div className="h-[500px]">
        <ConversationView
          conversation={selectedConversation}
          isCreator={true}
          onBack={() => setSelectedConversation(null)}
          onSendReply={handleSendReply}
          isSending={isSending}
        />
      </div>
    );
  }

  const ConversationItem = ({
    conv,
    showNewBadge = false,
  }: {
    conv: Conversation;
    showNewBadge?: boolean;
  }) => (
    <div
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
            {showNewBadge && (
              <Sparkles className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            )}
            {conv.unreadCount > 0 && (
              <Badge variant="destructive" className="text-[10px] px-1.5 py-0 h-4">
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
      </div>
    </div>
  );

  const isEmpty = !isLoading && conversations.length === 0;

  // Compact mode for dashboard - just show a summary line
  if (compact) {
    return (
      <div className="flex items-center justify-between py-3 px-4">
        <div className="flex items-center gap-3">
          <Inbox className="h-5 w-5 text-rose" />
          <span className="text-sm font-medium">Boîte de réception</span>
        </div>
        <div className="flex items-center gap-2">
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : isEmpty ? (
            <span className="text-xs text-muted-foreground">Aucun message</span>
          ) : (
            <>
              {totalUnread > 0 && (
                <Badge variant="destructive" className="text-xs">
                  {totalUnread} non lu{totalUnread > 1 ? "s" : ""}
                </Badge>
              )}
              <span className="text-xs text-muted-foreground">
                {conversations.length} conversation{conversations.length > 1 ? "s" : ""}
              </span>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-[500px] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Inbox className="h-5 w-5" />
          <span className="font-medium">Boîte de réception</span>
        </div>
        {totalUnread > 0 && (
          <Badge variant="destructive" className="text-xs">
            {totalUnread} non lu{totalUnread > 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : conversations.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-8 text-muted-foreground">
          <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>Aucun message reçu</p>
          <p className="text-xs mt-1">
            Les messages payants de vos fans apparaîtront ici
          </p>
        </div>
      ) : (
        <Tabs defaultValue="new" className="flex-1 flex flex-col pt-4">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="new" className="gap-2">
              <Sparkles className="h-4 w-4" />
              Nouveaux
              {newMessages.length > 0 && (
                <Badge variant="secondary" className="ml-1 text-xs">
                  {newMessages.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="conversations" className="gap-2">
              <MessagesSquare className="h-4 w-4" />
              Conversations
              {ongoingConversations.length > 0 && (
                <Badge variant="secondary" className="ml-1 text-xs">
                  {ongoingConversations.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="new" className="flex-1 mt-0">
            <ScrollArea className="h-[350px]">
              {newMessages.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">Aucun nouveau message</p>
                  <p className="text-xs mt-1">
                    Les premiers messages de nouveaux fans apparaîtront ici
                  </p>
                </div>
              ) : (
                <div className="space-y-2 pr-4">
                  {newMessages.map((conv) => (
                    <ConversationItem
                      key={conv.partnerId}
                      conv={conv}
                      showNewBadge
                    />
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="conversations" className="flex-1 mt-0">
            <ScrollArea className="h-[350px]">
              {ongoingConversations.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">Aucune conversation en cours</p>
                  <p className="text-xs mt-1">
                    Répondez à un nouveau message pour démarrer une conversation
                  </p>
                </div>
              ) : (
                <div className="space-y-2 pr-4">
                  {ongoingConversations.map((conv) => (
                    <ConversationItem key={conv.partnerId} conv={conv} />
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};
