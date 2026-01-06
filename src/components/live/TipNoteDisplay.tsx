import { useState, useEffect, useRef, useCallback } from "react";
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

const DISPLAY_DURATION_MS = 7500;

const TipNoteDisplay = ({ liveId, creatorId, variant = "viewer" }: TipNoteDisplayProps) => {
  const { user } = useAuth();
  const [currentNote, setCurrentNote] = useState<TipNote | null>(null);
  const [noteQueue, setNoteQueue] = useState<TipNote[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const processedIdsRef = useRef<Set<string>>(new Set());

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

  // Calculate remaining display time for a note
  const getRemainingTime = useCallback((createdAt: string): number => {
    const createdTime = new Date(createdAt).getTime();
    const now = Date.now();
    const elapsed = now - createdTime;
    return Math.max(0, DISPLAY_DURATION_MS - elapsed);
  }, []);

  // Process queue - show one note at a time with its remaining time
  useEffect(() => {
    if (noteQueue.length > 0 && !currentNote) {
      const [next, ...rest] = noteQueue;
      const remainingTime = getRemainingTime(next.created_at);

      // Skip if expired
      if (remainingTime <= 300) {
        setNoteQueue(rest);
        return;
      }

      // Check if this note should be visible to the current user
      const shouldDisplay = isCreator || !next.is_private;

      setCurrentNote(next);
      setNoteQueue(rest);
      
      // Only show visually if allowed to see it
      if (shouldDisplay) {
        setIsVisible(true);
      }

      // Clear any existing timer
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      // Hide after remaining time (even for hidden private notes, to keep sync)
      timerRef.current = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => setCurrentNote(null), shouldDisplay ? 300 : 0);
      }, remainingTime);
    }
  }, [noteQueue, currentNote, getRemainingTime, isCreator]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // On mount: fetch currently active tip notes (still within display window)
  useEffect(() => {
    if (!liveId) return;

    const fetchActiveTipNotes = async () => {
      const cutoffTime = new Date(Date.now() - DISPLAY_DURATION_MS).toISOString();
      
      // Fetch ALL tip notes (including private) to maintain sync
      const { data } = await supabase
        .from("tip_notes")
        .select("*")
        .eq("live_id", liveId)
        .gte("created_at", cutoffTime)
        .order("created_at", { ascending: true });

      if (data && data.length > 0) {
        const validNotes: TipNote[] = [];
        
        for (const note of data) {
          const remainingTime = getRemainingTime(note.created_at);
          if (remainingTime > 300) {
            const enriched = await enrichTipNote(note as TipNote);
            validNotes.push(enriched);
            processedIdsRef.current.add(note.id);
          }
        }
        
        if (validNotes.length > 0) {
          setNoteQueue(validNotes);
        }
      }
    };

    fetchActiveTipNotes();
  }, [liveId, getRemainingTime]);

  // Subscribe to new tip notes in real-time (ALL notes, including private)
  useEffect(() => {
    if (!liveId) return;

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
          
          // Skip if already processed (from initial fetch)
          if (processedIdsRef.current.has(note.id)) return;
          processedIdsRef.current.add(note.id);

          const remainingTime = getRemainingTime(note.created_at);
          if (remainingTime <= 300) return;

          const enriched = await enrichTipNote(note);
          setNoteQueue(prev => [...prev, enriched]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [liveId, getRemainingTime]);

  // Don't render anything if no note or if current note is private for non-creators
  if (!currentNote) return null;
  if (!isCreator && currentNote.is_private) return null;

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
