import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

export type ReportReason =
  | "inappropriate_content"
  | "abusive_behavior"
  | "harassment"
  | "spam"
  | "other";

export interface ReportData {
  reason: ReportReason;
  additionalDetails?: string;
}

export const useReporting = () => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reportUser = async (
    targetUserId: string,
    targetUserType: "user" | "creator",
    data: ReportData
  ): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Vous devez être connecté pour signaler un utilisateur.",
        variant: "destructive",
      });
      return false;
    }

    if (targetUserId === user.id) {
      toast({
        title: "Action impossible",
        description: "Vous ne pouvez pas vous signaler vous-même.",
        variant: "destructive",
      });
      return false;
    }

    setIsSubmitting(true);

    // Check if already reported
    const { data: existingReport } = await supabase
      .from("user_reports")
      .select("id")
      .eq("reporter_id", user.id)
      .eq("reported_user_id", targetUserId)
      .maybeSingle();

    if (existingReport) {
      toast({
        title: "Déjà signalé",
        description: "Vous avez déjà signalé cet utilisateur.",
      });
      setIsSubmitting(false);
      return true;
    }

    const { error } = await supabase.from("user_reports").insert({
      reporter_id: user.id,
      reported_user_id: targetUserId,
      reported_user_type: targetUserType,
      reason: data.reason,
      additional_details: data.additionalDetails || null,
    });

    setIsSubmitting(false);

    if (error) {
      console.error("Error reporting user:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer le signalement.",
        variant: "destructive",
      });
      return false;
    }

    toast({
      title: "Signalement envoyé",
      description: "Merci, notre équipe examinera ce signalement.",
    });

    return true;
  };

  return {
    reportUser,
    isSubmitting,
  };
};
