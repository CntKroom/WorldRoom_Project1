import { useState } from "react";
import { X, Plus, MessageSquareOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useForbiddenWords } from "@/hooks/useForbiddenWords";

interface ForbiddenWordsSectionProps {
  compact?: boolean;
}

const ForbiddenWordsSection = ({ compact = false }: ForbiddenWordsSectionProps) => {
  const { words, isLoading, addWords, removeWord } = useForbiddenWords();
  const [inputValue, setInputValue] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const handleAdd = async () => {
    if (!inputValue.trim()) return;

    setIsAdding(true);
    const success = await addWords(inputValue);
    if (success) {
      setInputValue("");
    }
    setIsAdding(false);
  };

  const handleRemove = async (wordId: string) => {
    setRemovingId(wordId);
    await removeWord(wordId);
    setRemovingId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAdd();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Input section */}
      <div className="space-y-2">
        <Textarea
          placeholder="Entrez les mots ou expressions à bloquer (séparés par des virgules ou retours à la ligne)"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className="min-h-[80px] resize-none bg-background/50 border-border/50"
          disabled={isAdding}
        />
        <Button
          onClick={handleAdd}
          disabled={!inputValue.trim() || isAdding}
          size="sm"
          className="gap-2"
        >
          {isAdding ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          Ajouter
        </Button>
      </div>

      {/* List of forbidden words */}
      {words.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            {words.length} mot{words.length > 1 ? "s" : ""} bloqué{words.length > 1 ? "s" : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            {words.map((word) => (
              <Badge
                key={word.id}
                variant="secondary"
                className="gap-1 pr-1 bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20"
              >
                <span className="max-w-[150px] truncate">{word.word}</span>
                <button
                  onClick={() => handleRemove(word.id)}
                  disabled={removingId === word.id}
                  className="ml-1 p-0.5 rounded-full hover:bg-destructive/20 transition-colors disabled:opacity-50"
                  aria-label={`Supprimer "${word.word}"`}
                >
                  {removingId === word.id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <X className="w-3 h-3" />
                  )}
                </button>
              </Badge>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-4 text-muted-foreground">
          <MessageSquareOff className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Aucun mot interdit</p>
          <p className="text-xs mt-1">
            Les messages contenant ces mots seront automatiquement bloqués
          </p>
        </div>
      )}
    </div>
  );
};

export default ForbiddenWordsSection;
