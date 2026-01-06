import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface PrivateMessage {
  id: string;
  sender_id: string;
  creator_id: string;
  message: string;
  amount_paid: number;
  is_first_message: boolean;
  is_read: boolean;
  created_at: string;
  sender?: {
    username: string;
    avatar_url: string | null;
  };
}

interface MessagingSettings {
  messaging_enabled: boolean;
  message_price: number;
  first_message_price: number;
  first_message_discount_enabled: boolean;
}

export const usePrivateMessages = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<PrivateMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch messages for creator
  const fetchMessages = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("private_messages")
        .select("*")
        .eq("creator_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Enrich with sender info
      const enrichedMessages = await Promise.all(
        (data || []).map(async (msg) => {
          const { data: senderData } = await supabase
            .from("profiles")
            .select("username, avatar_url")
            .eq("id", msg.sender_id)
            .single();

          return {
            ...msg,
            sender: senderData || { username: "Utilisateur", avatar_url: null },
          };
        })
      );

      setMessages(enrichedMessages);
      setUnreadCount(enrichedMessages.filter((m) => !m.is_read).length);
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Mark message as read
  const markAsRead = useCallback(async (messageId: string) => {
    const { error } = await supabase
      .from("private_messages")
      .update({ is_read: true })
      .eq("id", messageId);

    if (!error) {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, is_read: true } : m))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  }, []);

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

  // Send a paid message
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

  // Subscribe to new messages in real-time
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("private-messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "private_messages",
          filter: `creator_id=eq.${user.id}`,
        },
        async (payload) => {
          const newMessage = payload.new as PrivateMessage;

          // Enrich with sender info
          const { data: senderData } = await supabase
            .from("profiles")
            .select("username, avatar_url")
            .eq("id", newMessage.sender_id)
            .single();

          const enriched = {
            ...newMessage,
            sender: senderData || { username: "Utilisateur", avatar_url: null },
          };

          setMessages((prev) => [enriched, ...prev]);
          setUnreadCount((prev) => prev + 1);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return {
    messages,
    unreadCount,
    isLoading,
    fetchMessages,
    markAsRead,
    getMessagePrice,
    getMessagingSettings,
    sendMessage,
  };
};
