import { useState } from "react";
import { Edit3, Check, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface CreatorDescriptionProps {
  creatorId: string;
  description: string | null;
  bio: string | null;
  tags: string[] | null;
  isOwner: boolean;
  isEditMode: boolean;
  onUpdate?: () => void;
}

const CreatorDescription = ({
  creatorId,
  description,
  bio,
  tags,
  isOwner,
  isEditMode,
  onUpdate,
}: CreatorDescriptionProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedDescription, setEditedDescription] = useState(description || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ creator_description: editedDescription.trim() || null })
        .eq("id", creatorId);

      if (error) throw error;

      toast({ title: "Description mise à jour" });
      setIsEditing(false);
      onUpdate?.();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de sauvegarder",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedDescription(description || "");
    setIsEditing(false);
  };

  return (
    <section className="px-6 py-6">
      <div className="bg-card/40 backdrop-blur-sm border border-border/30 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            À propos
          </h2>
          {isOwner && isEditMode && !isEditing && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="text-muted-foreground hover:text-foreground"
            >
              <Edit3 className="w-4 h-4 mr-1" />
              Modifier
            </Button>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-3">
            <Textarea
              value={editedDescription}
              onChange={(e) => setEditedDescription(e.target.value)}
              placeholder="Décrivez-vous en quelques mots..."
              className="min-h-[100px] bg-background/50 border-border/50 resize-none"
              maxLength={500}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {editedDescription.length}/500
              </span>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancel}
                  disabled={isSaving}
                >
                  <X className="w-4 h-4 mr-1" />
                  Annuler
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="bg-gold text-background hover:bg-gold/90"
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-1" />
                      Enregistrer
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Description principale */}
            {description && (
              <p className="text-foreground leading-relaxed mb-4">
                {description}
              </p>
            )}

            {/* Bio courte */}
            {bio && (
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                {bio}
              </p>
            )}

            {/* Tags */}
            {tags && tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1.5 text-sm bg-crimson/10 text-crimson border border-crimson/20 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Message si vide */}
            {!description && !bio && (
              <p className="text-muted-foreground text-sm italic">
                {isOwner ? "Ajoutez une description pour vous présenter à vos visiteurs." : "Aucune description disponible."}
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default CreatorDescription;
