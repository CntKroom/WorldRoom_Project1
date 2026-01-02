import { useState, useEffect } from "react";
import { Loader2, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { AMBIANCE_TAGS } from "@/lib/constants";
import CollapsibleTags from "@/components/ui/collapsible-tags";

interface EditLiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTitle: string;
  currentTags: string[];
  onSave: (title: string, tags: string[]) => Promise<boolean>;
  isLoading: boolean;
}

const MAX_TAGS = 5;

const EditLiveModal = ({
  isOpen,
  onClose,
  currentTitle,
  currentTags,
  onSave,
  isLoading,
}: EditLiveModalProps) => {
  const [title, setTitle] = useState(currentTitle);
  const [selectedTags, setSelectedTags] = useState<string[]>(currentTags);
  const [hasChanges, setHasChanges] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setTitle(currentTitle);
      setSelectedTags(currentTags);
      setHasChanges(false);
    }
  }, [isOpen, currentTitle, currentTags]);

  // Track changes
  useEffect(() => {
    const titleChanged = title !== currentTitle;
    const tagsChanged =
      JSON.stringify(selectedTags.sort()) !== JSON.stringify([...currentTags].sort());
    setHasChanges(titleChanged || tagsChanged);
  }, [title, selectedTags, currentTitle, currentTags]);

  const handleTagToggle = (tagId: string) => {
    setSelectedTags((prev) => {
      if (prev.includes(tagId)) {
        return prev.filter((t) => t !== tagId);
      }
      // Limit to MAX_TAGS
      if (prev.length >= MAX_TAGS) {
        return prev;
      }
      return [...prev, tagId];
    });
  };

  const handleSave = async () => {
    if (!title.trim() || isLoading) return;
    
    const success = await onSave(title.trim(), selectedTags);
    if (success) {
      onClose();
    }
  };

  const canSave = title.trim() !== "" && hasChanges && !isLoading;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-card border-border max-w-md mx-auto max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg">
            Modifier le live
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="edit-live-title">Titre du live</Label>
            <Input
              id="edit-live-title"
              placeholder="Titre de votre live..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-background/50 border-border/50"
              maxLength={100}
            />
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Ambiances</Label>
              <span className="text-xs text-muted-foreground">
                {selectedTags.length}/{MAX_TAGS}
              </span>
            </div>
            <CollapsibleTags
              tags={AMBIANCE_TAGS.map((tag) => ({ id: tag, label: tag }))}
              selectedTags={selectedTags}
              onTagToggle={handleTagToggle}
              initialVisibleCount={8}
            />
            {selectedTags.length >= MAX_TAGS && (
              <p className="text-xs text-amber-500">
                Maximum {MAX_TAGS} tags atteint
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1"
            >
              Annuler
            </Button>
            <Button
              onClick={handleSave}
              disabled={!canSave}
              className={cn(
                "flex-1 bg-gradient-to-r from-crimson to-crimson-glow",
                "hover:from-crimson-glow hover:to-crimson"
              )}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Mise à jour...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Enregistrer
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditLiveModal;
