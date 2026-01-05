import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

interface SubscriptionDetails {
  id: string;
  status: string;
  started_at: string;
  expires_at: string | null;
  cancelled_at: string | null;
}

interface CreatorSubscriptionSettings {
  subscription_price: number;
  subscriptions_enabled: boolean;
}

export const useSubscription = (creatorId: string) => {
  const { user } = useAuth();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriptionDetails, setSubscriptionDetails] = useState<SubscriptionDetails | null>(null);
  const [creatorSettings, setCreatorSettings] = useState<CreatorSubscriptionSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSubscription = async () => {
      if (!creatorId) {
        setIsSubscribed(false);
        setIsLoading(false);
        return;
      }

      // Fetch creator subscription settings
      const { data: profileData } = await supabase
        .from("profiles")
        .select("subscription_price, subscriptions_enabled")
        .eq("id", creatorId)
        .maybeSingle();

      if (profileData) {
        setCreatorSettings({
          subscription_price: profileData.subscription_price ?? 500,
          subscriptions_enabled: profileData.subscriptions_enabled ?? false,
        });
      }

      if (!user) {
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

      // Check active subscription
      const { data, error } = await supabase
        .from("creator_subscriptions")
        .select("id, status, started_at, expires_at, cancelled_at")
        .eq("subscriber_id", user.id)
        .eq("creator_id", creatorId)
        .eq("is_active", true)
        .maybeSingle();

      if (!error && data) {
        // Check if subscription is still valid
        const isValid = data.status === "active" && 
          (!data.expires_at || new Date(data.expires_at) > new Date());
        
        setIsSubscribed(isValid);
        setSubscriptionDetails(data as SubscriptionDetails);
      } else {
        setIsSubscribed(false);
        setSubscriptionDetails(null);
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

  const subscribe = async (): Promise<{ success: boolean; expiresAt?: string }> => {
    if (!user) return { success: false };

    try {
      const { data, error } = await supabase
        .rpc("subscribe_to_creator", { p_creator_id: creatorId });

      if (error) {
        console.error("Error subscribing:", error);
        return { success: false };
      }

      if (data && data.length > 0) {
        setIsSubscribed(true);
        return { success: true, expiresAt: data[0].expires_at };
      }

      return { success: false };
    } catch (error) {
      console.error("Error subscribing:", error);
      return { success: false };
    }
  };

  const cancelSubscription = async (): Promise<boolean> => {
    if (!user) return false;

    try {
      const { data, error } = await supabase
        .rpc("cancel_subscription", { p_creator_id: creatorId });

      if (error) {
        console.error("Error cancelling subscription:", error);
        return false;
      }

      // Subscription is cancelled but still active until expires_at
      // Just refresh the subscription details
      const { data: refreshedData } = await supabase
        .from("creator_subscriptions")
        .select("id, status, started_at, expires_at, cancelled_at")
        .eq("subscriber_id", user.id)
        .eq("creator_id", creatorId)
        .maybeSingle();

      if (refreshedData) {
        setSubscriptionDetails(refreshedData as SubscriptionDetails);
      }

      return data === true;
    } catch (error) {
      console.error("Error cancelling subscription:", error);
      return false;
    }
  };

  // Legacy unsubscribe (immediate removal)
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
    setSubscriptionDetails(null);
    return true;
  };

  return { 
    isSubscribed, 
    isLoading, 
    subscribe, 
    unsubscribe, 
    cancelSubscription,
    subscriptionDetails,
    creatorSettings,
  };
};
