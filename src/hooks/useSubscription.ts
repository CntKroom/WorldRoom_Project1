import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export const useSubscription = (creatorId: string) => {
  const { user } = useAuth();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSubscription = async () => {
      if (!user || !creatorId) {
        setIsSubscribed(false);
        setIsLoading(false);
        return;
      }

      // Owner is always "subscribed" to their own content
      if (user.id === creatorId) {
        setIsSubscribed(true);
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("creator_subscriptions")
        .select("id")
        .eq("subscriber_id", user.id)
        .eq("creator_id", creatorId)
        .eq("is_active", true)
        .maybeSingle();

      if (!error && data) {
        setIsSubscribed(true);
      } else {
        setIsSubscribed(false);
      }
      setIsLoading(false);
    };

    checkSubscription();

    // Subscribe to changes
    const channel = supabase
      .channel(`subscription-${creatorId}-${user?.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "creator_subscriptions",
          filter: `creator_id=eq.${creatorId}`,
        },
        () => {
          checkSubscription();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, creatorId]);

  const subscribe = async () => {
    if (!user) return false;

    const { error } = await supabase
      .from("creator_subscriptions")
      .insert({
        subscriber_id: user.id,
        creator_id: creatorId,
      });

    if (error) {
      console.error("Error subscribing:", error);
      return false;
    }

    setIsSubscribed(true);
    return true;
  };

  const unsubscribe = async () => {
    if (!user) return false;

    const { error } = await supabase
      .from("creator_subscriptions")
      .delete()
      .eq("subscriber_id", user.id)
      .eq("creator_id", creatorId);

    if (error) {
      console.error("Error unsubscribing:", error);
      return false;
    }

    setIsSubscribed(false);
    return true;
  };

  return { isSubscribed, isLoading, subscribe, unsubscribe };
};
