import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/components/ui/sonner";

export interface ForbiddenWord {
  id: string;
  word: string;
  createdAt: string;
}

// Normalize text for comparison (remove accents, lowercase)
const normalizeText = (text: string): string => {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
    .replace(/[^\w\s]/g, "") // Remove special characters except spaces
    .trim();
};

export const useForbiddenWords = () => {
  const { user } = useAuth();
  const [words, setWords] = useState<ForbiddenWord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWords = useCallback(async () => {
    if (!user) {
      setWords([]);
      setIsLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("creator_forbidden_words")
      .select("id, word, created_at")
      .eq("creator_id", user.id)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching forbidden words:", error);
      setIsLoading(false);
      return;
    }

    setWords(
      data?.map((w) => ({
        id: w.id,
        word: w.word,
        createdAt: w.created_at,
      })) || []
    );
    setIsLoading(false);
  }, [user]);

  useEffect(() => {
    fetchWords();
  }, [fetchWords]);

  // Subscribe to realtime changes
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`forbidden-words-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "creator_forbidden_words",
          filter: `creator_id=eq.${user.id}`,
        },
        () => {
          fetchWords();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchWords]);

  const addWords = useCallback(
    async (input: string): Promise<boolean> => {
      if (!user) return false;

      // Parse input: split by commas and newlines
      const newWords = input
        .split(/[,\n]/)
        .map((w) => w.trim())
        .filter((w) => w.length > 0)
        .filter((w, i, arr) => arr.indexOf(w) === i); // Remove duplicates

      if (newWords.length === 0) {
        toast.error("Veuillez entrer au moins un mot");
        return false;
      }

      // Filter out words that already exist
      const existingWords = new Set(words.map((w) => w.word.toLowerCase()));
      const wordsToAdd = newWords.filter(
        (w) => !existingWords.has(w.toLowerCase())
      );

      if (wordsToAdd.length === 0) {
        toast("Ces mots sont déjà dans la liste");
        return true;
      }

      const { error } = await supabase.from("creator_forbidden_words").insert(
        wordsToAdd.map((word) => ({
          creator_id: user.id,
          word: word,
        }))
      );

      if (error) {
        console.error("Error adding forbidden words:", error);
        toast.error("Erreur lors de l'ajout des mots");
        return false;
      }

      toast.success(
        wordsToAdd.length === 1
          ? "Mot ajouté"
          : `${wordsToAdd.length} mots ajoutés`
      );
      return true;
    },
    [user, words]
  );

  const removeWord = useCallback(
    async (wordId: string): Promise<boolean> => {
      if (!user) return false;

      const { error } = await supabase
        .from("creator_forbidden_words")
        .delete()
        .eq("id", wordId)
        .eq("creator_id", user.id);

      if (error) {
        console.error("Error removing forbidden word:", error);
        toast.error("Erreur lors de la suppression");
        return false;
      }

      toast.success("Mot supprimé");
      return true;
    },
    [user]
  );

  return {
    words,
    isLoading,
    addWords,
    removeWord,
    refetch: fetchWords,
  };
};

// Hook for checking messages against forbidden words (for chat filtering)
export const useForbiddenWordsCheck = (creatorId?: string) => {
  const [forbiddenWords, setForbiddenWords] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!creatorId) {
      setForbiddenWords([]);
      setIsLoading(false);
      return;
    }

    const fetchWords = async () => {
      const { data, error } = await supabase
        .from("creator_forbidden_words")
        .select("word")
        .eq("creator_id", creatorId);

      if (error) {
        console.error("Error fetching forbidden words:", error);
        setIsLoading(false);
        return;
      }

      setForbiddenWords(data?.map((w) => w.word) || []);
      setIsLoading(false);
    };

    fetchWords();

    // Subscribe to changes
    const channel = supabase
      .channel(`forbidden-words-check-${creatorId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "creator_forbidden_words",
          filter: `creator_id=eq.${creatorId}`,
        },
        () => {
          fetchWords();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [creatorId]);

  const checkMessage = useCallback(
    (message: string): boolean => {
      if (forbiddenWords.length === 0) return false;

      const normalizedMessage = normalizeText(message);

      for (const word of forbiddenWords) {
        const normalizedWord = normalizeText(word);
        if (normalizedMessage.includes(normalizedWord)) {
          return true; // Contains forbidden word
        }
      }

      return false;
    },
    [forbiddenWords]
  );

  return {
    checkMessage,
    isLoading,
    hasForbiddenWords: forbiddenWords.length > 0,
  };
};
