import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export type ProblemType = 'video' | 'audio' | 'latency' | 'disconnection' | 'chat' | 'other';
export type Timing = 'start' | 'during' | 'end';

export interface TechnicalFeedbackData {
  problemType: ProblemType;
  description?: string;
  timing?: Timing;
}

export const useTechnicalFeedback = (liveId: string) => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [existingFeedback, setExistingFeedback] = useState<boolean | null>(null);

  // Check if feedback already exists for this live
  const checkExistingFeedback = async () => {
    if (!user || !liveId) return;

    try {
      const { data, error } = await supabase
        .from('live_technical_feedback')
        .select('id')
        .eq('live_id', liveId)
        .eq('creator_id', user.id)
        .maybeSingle();

      if (error) throw error;
      setExistingFeedback(!!data);
      setIsSubmitted(!!data);
    } catch (error) {
      console.error('Error checking existing feedback:', error);
    }
  };

  // Submit technical feedback
  const submitFeedback = async (data: TechnicalFeedbackData) => {
    if (!user || !liveId) {
      toast.error("Impossible d'envoyer le retour");
      return false;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('live_technical_feedback')
        .insert({
          live_id: liveId,
          creator_id: user.id,
          problem_type: data.problemType,
          description: data.description?.trim() || null,
          timing: data.timing || null,
        });

      if (error) {
        if (error.code === '23505') {
          // Unique constraint violation - already submitted
          toast.info("Vous avez déjà envoyé un retour pour ce live");
          setIsSubmitted(true);
          return false;
        }
        throw error;
      }

      setIsSubmitted(true);
      toast.success("Merci pour votre retour, il sera pris en compte pour améliorer la plateforme.");
      return true;
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error("Erreur lors de l'envoi du retour");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isSubmitting,
    isSubmitted,
    existingFeedback,
    checkExistingFeedback,
    submitFeedback,
  };
};
