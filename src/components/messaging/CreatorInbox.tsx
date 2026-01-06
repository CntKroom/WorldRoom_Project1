import { useEffect } from "react";
import { usePrivateMessages } from "@/hooks/usePrivateMessages";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Coins, Sparkles, Loader2, Inbox } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

export const CreatorInbox = () => {
  const { messages, unreadCount, isLoading, fetchMessages, markAsRead } =
    usePrivateMessages();

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base">
            <Inbox className="h-5 w-5" />
            Boîte de réception
          </div>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="text-xs">
              {unreadCount} nouveau{unreadCount > 1 ? "x" : ""}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>Aucun message reçu</p>
            <p className="text-xs mt-1">
              Les messages payants de vos fans apparaîtront ici
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-4 rounded-lg border transition-colors cursor-pointer ${
                    msg.is_read
                      ? "bg-background hover:bg-muted/50"
                      : "bg-primary/5 border-primary/20 hover:bg-primary/10"
                  }`}
                  onClick={() => !msg.is_read && markAsRead(msg.id)}
                >
                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={msg.sender?.avatar_url || undefined} />
                      <AvatarFallback>
                        {msg.sender?.username[0]?.toUpperCase() || "?"}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm truncate">
                            {msg.sender?.username || "Utilisateur"}
                          </span>
                          {!msg.is_read && (
                            <Badge
                              variant="secondary"
                              className="text-[10px] px-1.5 py-0"
                            >
                              Nouveau
                            </Badge>
                          )}
                          {msg.is_first_message && (
                            <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDistanceToNow(new Date(msg.created_at), {
                            addSuffix: true,
                            locale: fr,
                          })}
                        </span>
                      </div>

                      <p className="text-sm text-foreground/90 whitespace-pre-wrap break-words">
                        {msg.message}
                      </p>

                      <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                        <Coins className="h-3.5 w-3.5 text-amber-500" />
                        <span>+{msg.amount_paid} Koi Credits</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};
