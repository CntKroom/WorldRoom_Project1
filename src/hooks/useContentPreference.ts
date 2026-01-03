import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type ContentPreferenceValue = "female" | "male" | "both";

export const useContentPreference = () => {
  const { user } = useAuth();
  const [preference, setPreference] = useState<ContentPreferenceValue>("both");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPreference = async () => {
      if (!user) {
        setPreference("both");
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("content_preference")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Error fetching content preference:", error);
        setIsLoading(false);
        return;
      }

      if (data?.content_preference) {
        setPreference(data.content_preference as ContentPreferenceValue);
      }
      setIsLoading(false);
    };

    fetchPreference();
  }, [user]);

  // Function to check if a creator's gender matches user preference
  const matchesPreference = (creatorGender: string | null | undefined): boolean => {
    if (preference === "both") return true;
    if (!creatorGender) return true; // Show creators without gender set
    return creatorGender === preference;
  };

  return { preference, isLoading, matchesPreference };
};