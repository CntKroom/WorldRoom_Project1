import { useState, useEffect } from "react";
import { Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

interface TipNote {
  id: string;
  sender_id: string;
  amount: number;
  message: string;
  is_private: boolean;
  created_at: string;
  sender_username?: string;
  sender_avatar?: string;
}

interface TipNoteDisplayProps {
  liveId: string;
  creatorId: string;
  variant?: "viewer" | "creator";
}

const TipNoteDisplay = ({ liveId, creatorId, variant = "viewer" }: TipNoteDisplayProps) => {
  const { user } = useAuth();
  const [currentNote, setCurrentNote] = useState<TipNote | null>(null);
  const [noteQueue, setNoteQueue] = useState<TipNote[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  const isCreator = user?.id === creatorId;

  // Fetch sender info for a tip note
  const enrichTipNote = async (note: TipNote): Promise<TipNote> => {
    const { data } = await supabase
      .from("public_profiles")
      .select("username, avatar_url")
      .eq("id", note.sender_id)
      .maybeSingle();

    return {
      ...note,
      sender_username: data?.username || "Anonyme",
      sender_avatar: data?.avatar_url || undefined,
    };
  };

  // Process queue - show one note at a time
  useEffect(() => {
    if (noteQueue.length > 0 && !currentNote) {
      const [next, ...rest] = noteQueue;
      setCurrentNote(next);
      setNoteQueue(rest);
      setIsVisible(true);
    }
  }, [noteQueue, currentNote]);

  // Separate timer effect for auto-hide after 7.5s
  useEffect(() => {
    if (!currentNote) return;

    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => setCurrentNote(null), 300);
    }, 7500);

    return () => clearTimeout(timer);
  }, [currentNote]);

  // Subscribe to new tip notes
  useEffect(() => {
    if (!liveId) return;

    // Initial fetch of recent tip notes
    const fetchRecent = async () => {
      const { data } = await supabase
        .from("tip_notes")
        .select("*")
        .eq("live_id", liveId)
        .order("created_at", { ascending: false })
        .limit(5);

      if (data && data.length > 0) {
        // Filter based on viewer/creator mode
        const filtered = data.filter(note => {
          if (isCreator) return true; // Creator sees all
          if (note.is_private) return false; // Non-creators don't see private
          return true;
        });

        // Enrich and add to queue (reversed to show oldest first)
        const enriched = await Promise.all(
          filtered.reverse().map(note => enrichTipNote(note as TipNote))
        );
        setNoteQueue(enriched);
      }
    };

    fetchRecent();

    // Subscribe to new notes
    const channel = supabase
      .channel(`tip-notes-${liveId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "tip_notes",
          filter: `live_id=eq.${liveId}`,
        },
        async (payload) => {
          const note = payload.new as TipNote;
          
          // Filter based on viewer/creator mode
          if (!isCreator && note.is_private) return;

          const enriched = await enrichTipNote(note);
          setNoteQueue(prev => [...prev, enriched]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [liveId, isCreator]);

  if (!currentNote) return null;

  return (
    <div
      className={cn(
        "absolute left-1/2 -translate-x-1/2 z-30 transition-all duration-300",
        variant === "creator" ? "top-20" : "top-32",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
      )}
    >
      <div
        className={cn(
          "px-3 py-2 rounded-lg border max-w-xs sm:max-w-md animate-fade-in-up text-center",
          currentNote.is_private
            ? "bg-plum/10 border-plum-light/10"
            : "bg-background/10 border-foreground/5"
        )}
      >
        <div className="flex items-center justify-center gap-1.5 mb-0.5">
          <span className="font-medium text-foreground text-sm">
            {currentNote.sender_username}
          </span>
          {currentNote.is_private && (
            <Lock className="w-3 h-3 text-plum-light" />
          )}
        </div>
        <p className="text-sm text-foreground/90 break-words">
          {currentNote.message}
        </p>
      </div>
    </div>
  );
};

export default TipNoteDisplay;
