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
  const [isVisible, setIsVisible] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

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

  // Show a note with its remaining display time
  const showNote = useCallback((note: TipNote, remainingTime: number) => {
    if (remainingTime <= 300) return; // Don't show if less than 300ms remaining

    // Clear any existing timer
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setCurrentNote(note);
    setIsVisible(true);

    // Hide after remaining time
    timerRef.current = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => setCurrentNote(null), 300);
    }, remainingTime);
  }, []);

  // On mount: fetch the currently active tip note (if any is still displaying)
  useEffect(() => {
    if (!liveId) return;

    const fetchActiveTipNote = async () => {
      const cutoffTime = new Date(Date.now() - DISPLAY_DURATION_MS).toISOString();
      
      const { data } = await supabase
        .from("tip_notes")
        .select("*")
        .eq("live_id", liveId)
        .gte("created_at", cutoffTime)
        .order("created_at", { ascending: false })
        .limit(1);

      if (data && data.length > 0) {
        const note = data[0] as TipNote;
        
        // Filter based on viewer/creator mode
        if (!isCreator && note.is_private) return;

        const remainingTime = getRemainingTime(note.created_at);
        if (remainingTime > 300) {
          const enriched = await enrichTipNote(note);
          showNote(enriched, remainingTime);
        }
      }
    };

    fetchActiveTipNote();

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [liveId, isCreator, getRemainingTime, showNote]);

  // Subscribe to new tip notes in real-time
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
          
          // Filter based on viewer/creator mode
          if (!isCreator && note.is_private) return;

          const enriched = await enrichTipNote(note);
          const remainingTime = getRemainingTime(enriched.created_at);
          showNote(enriched, remainingTime);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [liveId, isCreator, getRemainingTime, showNote]);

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
