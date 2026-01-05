import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

interface NoAdsStatus {
  isActive: boolean;
  isLifetime: boolean;
  expiresAt: Date | null;
  remainingText: string;
  isLoading: boolean;
}

// Duration mappings for each pack (in hours)
const PACK_DURATIONS: Record<string, number | "lifetime"> = {
  mini: 24, // 1 day
  starter: 24 * 7, // 7 days
  small: 24 * 30, // 1 month
  medium: 24 * 90, // 3 months
  large: 24 * 180, // 6 months
  xl: 24 * 365, // 1 year
  xxl: "lifetime", // À vie
};

const formatRemainingTime = (expiresAt: Date): string => {
  const now = new Date();
  const diffMs = expiresAt.getTime() - now.getTime();

  if (diffMs <= 0) return "";

  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const totalMonths = Math.floor(totalDays / 30);

  // Format: months, days, hours, minutes (no seconds)
  if (totalMonths >= 1) {
    const remainingDays = totalDays % 30;
    if (remainingDays > 0) {
      return `${totalMonths} mois ${remainingDays} j`;
    }
    return `${totalMonths} mois`;
  }

  if (totalDays >= 1) {
    const remainingHours = totalHours % 24;
    if (remainingHours > 0) {
      return `${totalDays} j ${remainingHours} h`;
    }
    return `${totalDays} jour${totalDays > 1 ? "s" : ""}`;
  }

  if (totalHours >= 1) {
    const remainingMinutes = totalMinutes % 60;
    if (remainingMinutes > 0) {
      return `${totalHours} h ${remainingMinutes} min`;
    }
    return `${totalHours} h`;
  }

  return `${totalMinutes} min`;
};

export const useNoAds = () => {
  const { user } = useAuth();
  const [status, setStatus] = useState<NoAdsStatus>({
    isActive: false,
    isLifetime: false,
    expiresAt: null,
    remainingText: "",
    isLoading: true,
  });

  const fetchNoAdsStatus = useCallback(async () => {
    if (!user) {
      setStatus({
        isActive: false,
        isLifetime: false,
        expiresAt: null,
        remainingText: "",
        isLoading: false,
      });
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("no_ads_expires_at, no_ads_lifetime")
      .eq("id", user.id)
      .single();

    if (error) {
      console.error("[useNoAds] Error fetching status:", error);
      setStatus((prev) => ({ ...prev, isLoading: false }));
      return;
    }

    const isLifetime = data?.no_ads_lifetime ?? false;
    const expiresAt = data?.no_ads_expires_at
      ? new Date(data.no_ads_expires_at)
      : null;

    const now = new Date();
    const isActive = isLifetime || (expiresAt !== null && expiresAt > now);

    let remainingText = "";
    if (isLifetime) {
      remainingText = "∞";
    } else if (expiresAt && expiresAt > now) {
      remainingText = formatRemainingTime(expiresAt);
    }

    setStatus({
      isActive,
      isLifetime,
      expiresAt,
      remainingText,
      isLoading: false,
    });
  }, [user]);

  // Activate No Ads after purchase
  const activateNoAds = async (packId: string): Promise<boolean> => {
    if (!user) return false;

    // If user already has lifetime, don't allow any changes (protect lifetime status)
    if (status.isLifetime) {
      console.log("[useNoAds] User already has lifetime, skipping activation");
      return true; // Return true since they already have the best status
    }

    const duration = PACK_DURATIONS[packId];
    if (!duration) {
      console.error("[useNoAds] Unknown pack:", packId);
      return false;
    }

    let updateData: { no_ads_expires_at?: string; no_ads_lifetime?: boolean };

    if (duration === "lifetime") {
      updateData = {
        no_ads_lifetime: true,
        no_ads_expires_at: null as unknown as string, // Clear any existing expiration
      };
    } else {
      // Always replace with new expiration (no accumulation)
      const newExpiration = new Date();
      newExpiration.setHours(newExpiration.getHours() + duration);
      updateData = {
        no_ads_expires_at: newExpiration.toISOString(),
        no_ads_lifetime: false,
      };
    }

    const { error } = await supabase
      .from("profiles")
      .update(updateData)
      .eq("id", user.id);

    if (error) {
      console.error("[useNoAds] Error activating:", error);
      return false;
    }

    // Refresh status
    await fetchNoAdsStatus();
    return true;
  };

  // Initial fetch
  useEffect(() => {
    fetchNoAdsStatus();
  }, [fetchNoAdsStatus]);

  // Update countdown every minute
  useEffect(() => {
    if (!status.isActive || status.isLifetime || !status.expiresAt) return;

    const interval = setInterval(() => {
      const now = new Date();
      if (status.expiresAt && status.expiresAt > now) {
        setStatus((prev) => ({
          ...prev,
          remainingText: formatRemainingTime(status.expiresAt!),
        }));
      } else {
        // Expired
        setStatus((prev) => ({
          ...prev,
          isActive: false,
          remainingText: "",
        }));
      }
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [status.isActive, status.isLifetime, status.expiresAt]);

  return {
    ...status,
    activateNoAds,
    refresh: fetchNoAdsStatus,
  };
};
