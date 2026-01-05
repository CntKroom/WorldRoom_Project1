import { useState, useEffect, useCallback } from "react";
import { getUserTimezone } from "@/lib/timezone";

/**
 * Hook to detect and react to timezone changes
 * 
 * This hook monitors the user's timezone and triggers re-renders
 * when the timezone changes (e.g., when traveling or changing system settings).
 * 
 * Usage:
 * const { timezone, refreshTimezone } = useTimezone();
 * 
 * The component will automatically re-render when timezone changes.
 */
export const useTimezone = () => {
  const [timezone, setTimezone] = useState<string>(getUserTimezone());
  const [lastUpdate, setLastUpdate] = useState<number>(Date.now());

  // Function to check and update timezone
  const refreshTimezone = useCallback(() => {
    const currentTimezone = getUserTimezone();
    if (currentTimezone !== timezone) {
      setTimezone(currentTimezone);
      setLastUpdate(Date.now());
    }
  }, [timezone]);

  // Check timezone on visibility change (when user returns to tab)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshTimezone();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [refreshTimezone]);

  // Check timezone periodically (every 5 minutes)
  useEffect(() => {
    const interval = setInterval(refreshTimezone, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [refreshTimezone]);

  // Check timezone on focus (when window regains focus)
  useEffect(() => {
    const handleFocus = () => {
      refreshTimezone();
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [refreshTimezone]);

  return {
    timezone,
    lastUpdate,
    refreshTimezone,
  };
};

export default useTimezone;
