import { useState, useEffect } from "react";
import { Users, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

type ContentPreferenceValue = "female" | "male" | "both";

const PREFERENCE_OPTIONS: { value: ContentPreferenceValue; label: string }[] = [
  { value: "female", label: "Femmes" },
  { value: "male", label: "Hommes" },
  { value: "both", label: "Femmes et Hommes" },
];

const ContentPreference = () => {
  const { user } = useAuth();
  const [preference, setPreference] = useState<ContentPreferenceValue>("both");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchPreference = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from("profiles")
        .select("content_preference")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Error fetching content preference:", error);
        return;
      }

      if (data?.content_preference) {
        setPreference(data.content_preference as ContentPreferenceValue);
      }
      setIsLoading(false);
    };

    fetchPreference();
  }, [user]);

  const handlePreferenceChange = async (newPreference: ContentPreferenceValue) => {
    if (!user || isSaving) return;

    setIsSaving(true);
    setPreference(newPreference);

    const { error } = await supabase
      .from("profiles")
      .update({ content_preference: newPreference })
      .eq("id", user.id);

    if (error) {
      console.error("Error updating content preference:", error);
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder la préférence.",
        variant: "destructive",
      });
      // Revert on error
      setPreference(preference);
    } else {
      toast({
        title: "Préférence sauvegardée",
        description: "Vos préférences de contenu ont été mises à jour.",
      });
    }

    setIsSaving(false);
  };

  if (isLoading) {
    return (
      <div className="w-full py-4 px-4 bg-card/30 rounded-xl animate-pulse">
        <div className="h-14 bg-muted/20 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center gap-3 py-4 px-4 bg-card/30 rounded-xl">
        <div className="w-10 h-10 rounded-full bg-pink-500/10 flex items-center justify-center">
          <Users className="w-5 h-5 text-pink-400" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">Afficher les créateurs</p>
          <p className="text-xs text-muted-foreground">Préférences de contenu</p>
        </div>
      </div>
      
      <div className="mt-2 bg-card/20 rounded-xl p-3 space-y-1">
        {PREFERENCE_OPTIONS.map((option) => (
          <button
            key={option.value}
            onClick={() => handlePreferenceChange(option.value)}
            disabled={isSaving}
            className="w-full flex items-center justify-between py-3 px-4 bg-card/20 rounded-lg hover:bg-card/40 transition-colors disabled:opacity-50"
          >
            <span className="text-sm text-foreground">{option.label}</span>
            {preference === option.value && (
              <Check className="w-4 h-4 text-pink-400" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ContentPreference;