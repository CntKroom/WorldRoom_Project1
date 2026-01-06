import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface PrivateMessage {
  id: string;
  sender_id: string;
  creator_id: string;
  message: string;
  amount_paid: number;
  is_first_message: boolean;
  is_read: boolean;
  is_creator_reply: boolean;
  created_at: string;
}

export interface Conversation {
  partnerId: string;
  partnerUsername: string;
  partnerAvatarUrl: string | null;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
  hasCreatorReplied: boolean;
  messages: PrivateMessage[];
}

interface MessagingSettings {
  messaging_enabled: boolean;
  message_price: number;
  first_message_price: number;
  first_message_discount_enabled: boolean;
}

export const usePrivateMessages = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch all conversations for creator
  const fetchConversations = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("private_messages")
        .select("*")
        .eq("creator_id", user.id)
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Group messages by sender_id
      const grouped = new Map<string, PrivateMessage[]>();
      (data || []).forEach((msg) => {
        const key = msg.sender_id;
        if (!grouped.has(key)) {
          grouped.set(key, []);
        }
        grouped.get(key)!.push(msg as PrivateMessage);
      });

      // Build conversation objects
      const convs: Conversation[] = [];
      for (const [senderId, messages] of grouped) {
        // Fetch sender info
        const { data: senderData } = await supabase
          .from("profiles")
          .select("username, avatar_url")
          .eq("id", senderId)
          .single();

        const hasCreatorReplied = messages.some((m) => m.is_creator_reply);
        const unreadCount = messages.filter(
          (m) => !m.is_read && !m.is_creator_reply
        ).length;
        const lastMsg = messages[messages.length - 1];

        convs.push({
          partnerId: senderId,
          partnerUsername: senderData?.username || "Utilisateur",
          partnerAvatarUrl: senderData?.avatar_url || null,
          lastMessage: lastMsg.message,
          lastMessageAt: lastMsg.created_at,
          unreadCount,
          hasCreatorReplied,
          messages,
        });
      }

      // Sort by last message date (most recent first)
      convs.sort(
        (a, b) =>
          new Date(b.lastMessageAt).getTime() -
          new Date(a.lastMessageAt).getTime()
      );

      setConversations(convs);
    } catch (error) {
      console.error("Error fetching conversations:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Fetch conversations for user (as sender)
  const fetchUserConversations = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("private_messages")
        .select("*")
        .eq("sender_id", user.id)
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Group messages by creator_id
      const grouped = new Map<string, PrivateMessage[]>();
      (data || []).forEach((msg) => {
        const key = msg.creator_id;
        if (!grouped.has(key)) {
          grouped.set(key, []);
        }
        grouped.get(key)!.push(msg as PrivateMessage);
      });

      // Build conversation objects
      const convs: Conversation[] = [];
      for (const [creatorId, messages] of grouped) {
        // Fetch creator info
        const { data: creatorData } = await supabase
          .from("profiles")
          .select("username, avatar_url")
          .eq("id", creatorId)
          .single();

        const unreadCount = messages.filter(
          (m) => !m.is_read && m.is_creator_reply
        ).length;
        const lastMsg = messages[messages.length - 1];

        convs.push({
          partnerId: creatorId,
          partnerUsername: creatorData?.username || "Créateur",
          partnerAvatarUrl: creatorData?.avatar_url || null,
          lastMessage: lastMsg.message,
          lastMessageAt: lastMsg.created_at,
          unreadCount,
          hasCreatorReplied: messages.some((m) => m.is_creator_reply),
          messages,
        });
      }

      // Sort by last message date (most recent first)
      convs.sort(
        (a, b) =>
          new Date(b.lastMessageAt).getTime() -
          new Date(a.lastMessageAt).getTime()
      );

      setConversations(convs);
    } catch (error) {
      console.error("Error fetching user conversations:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Get new messages (first contact, creator hasn't replied yet)
  const getNewMessages = useCallback(() => {
    return conversations.filter((c) => !c.hasCreatorReplied);
  }, [conversations]);

  // Get ongoing conversations (creator has replied at least once)
  const getOngoingConversations = useCallback(() => {
    return conversations.filter((c) => c.hasCreatorReplied);
  }, [conversations]);

  // Mark all user messages in a conversation as read
  const markConversationAsRead = useCallback(
    async (partnerId: string) => {
      if (!user) return;

      const { error } = await supabase
        .from("private_messages")
        .update({ is_read: true })
        .eq("creator_id", user.id)
        .eq("sender_id", partnerId)
        .eq("is_creator_reply", false)
        .eq("is_read", false);

      if (!error) {
        setConversations((prev) =>
          prev.map((c) =>
            c.partnerId === partnerId
              ? {
                  ...c,
                  unreadCount: 0,
                  messages: c.messages.map((m) =>
                    !m.is_creator_reply ? { ...m, is_read: true } : m
                  ),
                }
              : c
          )
        );
      }
    },
    [user]
  );

  // Mark creator replies as read (for user view)
  const markRepliesAsRead = useCallback(
    async (creatorId: string) => {
      if (!user) return;

      const { error } = await supabase
        .from("private_messages")
        .update({ is_read: true })
        .eq("sender_id", user.id)
        .eq("creator_id", creatorId)
        .eq("is_creator_reply", true)
        .eq("is_read", false);

      if (!error) {
        setConversations((prev) =>
          prev.map((c) =>
            c.partnerId === creatorId
              ? {
                  ...c,
                  unreadCount: 0,
                  messages: c.messages.map((m) =>
                    m.is_creator_reply ? { ...m, is_read: true } : m
                  ),
                }
              : c
          )
        );
      }
    },
    [user]
  );

  // Get price for sending message to a creator
  const getMessagePrice = useCallback(
    async (creatorId: string): Promise<number | null> => {
      if (!user) return null;

      const { data, error } = await supabase.rpc("get_message_price", {
        p_sender_id: user.id,
        p_creator_id: creatorId,
      });

      if (error) {
        console.error("Error getting message price:", error);
        return null;
      }

      return data;
    },
    [user]
  );

  // Check if messaging is enabled for a creator
  const getMessagingSettings = useCallback(
    async (creatorId: string): Promise<MessagingSettings | null> => {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "messaging_enabled, message_price, first_message_price, first_message_discount_enabled"
        )
        .eq("id", creatorId)
        .eq("is_creator", true)
        .single();

      if (error) return null;
      return data as MessagingSettings;
    },
    []
  );

  // Send a paid message (user to creator)
  const sendMessage = useCallback(
    async (
      creatorId: string,
      message: string
    ): Promise<{ success: boolean; error?: string; amountCharged?: number }> => {
      if (!user) {
        return { success: false, error: "Non connecté" };
      }

      try {
        const { data, error } = await supabase.rpc("send_paid_message", {
          p_creator_id: creatorId,
          p_message: message,
        });

        if (error) {
          if (error.message.includes("Insufficient")) {
            return { success: false, error: "Solde Koi Coins insuffisant" };
          }
          if (error.message.includes("Please wait")) {
            return {
              success: false,
              error: "Veuillez patienter avant d'envoyer un autre message",
            };
          }
          if (error.message.includes("does not accept")) {
            return {
              success: false,
              error: "Ce créateur n'accepte pas les messages",
            };
          }
          return { success: false, error: error.message };
        }

        const result = data?.[0];
        return {
          success: true,
          amountCharged: result?.amount_charged,
        };
      } catch (err) {
        console.error("Send message error:", err);
        return { success: false, error: "Erreur inattendue" };
      }
    },
    [user]
  );

  // Creator reply (free)
  const sendCreatorReply = useCallback(
    async (
      senderId: string,
      message: string
    ): Promise<{ success: boolean; error?: string }> => {
      if (!user) {
        return { success: false, error: "Non connecté" };
      }

      try {
        const { error } = await supabase.rpc("creator_reply_message", {
          p_sender_id: senderId,
          p_message: message,
        });

        if (error) {
          return { success: false, error: error.message };
        }

        return { success: true };
      } catch (err) {
        console.error("Reply error:", err);
        return { success: false, error: "Erreur inattendue" };
      }
    },
    [user]
  );

  // Get total unread count
  const getTotalUnreadCount = useCallback(() => {
    return conversations.reduce((acc, c) => acc + c.unreadCount, 0);
  }, [conversations]);

  // Subscribe to new messages in real-time
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("private-messages-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "private_messages",
        },
        (payload) => {
          const newMessage = payload.new as PrivateMessage;

          // Check if this message is relevant to current user
          if (
            newMessage.creator_id === user.id ||
            newMessage.sender_id === user.id
          ) {
            // Refresh conversations
            if (newMessage.creator_id === user.id) {
              fetchConversations();
            } else {
              fetchUserConversations();
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchConversations, fetchUserConversations]);

  return {
    conversations,
    isLoading,
    fetchConversations,
    fetchUserConversations,
    getNewMessages,
    getOngoingConversations,
    markConversationAsRead,
    markRepliesAsRead,
    getMessagePrice,
    getMessagingSettings,
    sendMessage,
    sendCreatorReply,
    getTotalUnreadCount,
  };
};
