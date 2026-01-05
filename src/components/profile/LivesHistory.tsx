import { useState, useEffect } from "react";
import { Video, Clock, Users, Coins, ChevronRight, X, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LiveSummary } from "@/components/live";
import { LiveSummaryData } from "@/hooks/useLiveSummary";

interface LiveSummaryRow {
  id: string;
  live_id: string;
  title: string;
  description: string | null;
  live_type: string;
  started_at: string | null;
  ended_at: string | null;
  duration_seconds: number | null;
  unique_viewers: number | null;
  peak_viewers: number | null;
  total_coins_received: number | null;
  total_donations_count: number | null;
  total_messages: number | null;
  engagement_score: string | null;
  generosity_score: string | null;
  avg_watch_time_seconds: number | null;
  mobile_viewers: number | null;
  tablet_viewers: number | null;
  desktop_viewers: number | null;
  biggest_donation: number | null;
  top_donors: unknown;
  unique_chatters: number | null;
  peak_activity_timestamps: unknown;
  xp_before: number | null;
  xp_after: number | null;
  level_before: number | null;
  level_after: number | null;
  new_followers: number | null;
  recommendations: unknown;
  total_credits_earned: number | null;
  creator_id: string;
  created_at: string;
}

interface LivesHistoryProps {
  isOpen: boolean;
  onClose: () => void;
}

const formatDuration = (seconds: number | null): string => {
  if (!seconds) return "0min";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours}h ${minutes}min`;
  }
  return `${minutes}min`;
};

const formatDate = (dateStr: string | null): string => {
  if (!dateStr) return "Date inconnue";
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const LivesHistory = ({ isOpen, onClose }: LivesHistoryProps) => {
  const { user } = useAuth();
  const [summaries, setSummaries] = useState<LiveSummaryRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSummary, setSelectedSummary] = useState<LiveSummaryData | null>(null);

  useEffect(() => {
    if (!isOpen || !user) return;

    const fetchSummaries = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("live_summaries")
        .select("*")
        .eq("creator_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching live summaries:", error);
      } else {
        setSummaries(data || []);
      }
      setIsLoading(false);
    };

    fetchSummaries();
  }, [isOpen, user]);

  const handleSelectSummary = (summary: LiveSummaryRow) => {
    // Convert to LiveSummaryData format
    const fullSummary: LiveSummaryData = {
      id: summary.id,
      liveId: summary.live_id,
      title: summary.title,
      description: summary.description,
      liveType: summary.live_type,
      startedAt: summary.started_at,
      endedAt: summary.ended_at,
      durationSeconds: summary.duration_seconds || 0,
      uniqueViewers: summary.unique_viewers || 0,
      peakViewers: summary.peak_viewers || 0,
      avgWatchTimeSeconds: summary.avg_watch_time_seconds || 0,
      mobileViewers: summary.mobile_viewers || 0,
      tabletViewers: summary.tablet_viewers || 0,
      desktopViewers: summary.desktop_viewers || 0,
      totalCoinsReceived: summary.total_coins_received || 0,
      totalCreditsEarned: summary.total_credits_earned || 0,
      totalDonationsCount: summary.total_donations_count || 0,
      biggestDonation: summary.biggest_donation || 0,
      topDonors: (summary.top_donors as Array<{
        userId: string;
        username: string;
        avatarUrl: string | null;
        amount: number;
      }>) || [],
      totalMessages: summary.total_messages || 0,
      uniqueChatters: summary.unique_chatters || 0,
      peakActivityTimestamps: (summary.peak_activity_timestamps as string[]) || [],
      xpBefore: summary.xp_before || 0,
      xpAfter: summary.xp_after || 0,
      levelBefore: summary.level_before || 0,
      levelAfter: summary.level_after || 0,
      newFollowers: summary.new_followers || 0,
      engagementScore: (summary.engagement_score || "normal") as "exceptional" | "high" | "normal" | "low",
      generosityScore: (summary.generosity_score || "normal") as "exceptional" | "high" | "normal" | "low",
      recommendations: (summary.recommendations as string[]) || [],
    };
    setSelectedSummary(fullSummary);
  };

  const handleCloseSummary = () => {
    setSelectedSummary(null);
  };

  if (selectedSummary) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
          <LiveSummary summary={selectedSummary} onClose={handleCloseSummary} />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="font-serif flex items-center gap-2">
            <Video className="w-5 h-5 text-crimson" />
            Historique des lives
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-3 py-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-pulse text-muted-foreground">Chargement...</div>
            </div>
          ) : summaries.length === 0 ? (
            <div className="text-center py-12">
              <Video className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <p className="text-muted-foreground">Aucun live terminé pour le moment</p>
              <p className="text-sm text-muted-foreground/70 mt-2">
                Vos résumés de live apparaîtront ici après chaque diffusion
              </p>
            </div>
          ) : (
            summaries.map((summary) => (
              <Card
                key={summary.id}
                className="border-border/50 hover:border-crimson/30 transition-colors cursor-pointer"
                onClick={() => handleSelectSummary(summary)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge
                          variant="outline"
                          className={
                            summary.live_type === "video"
                              ? "border-crimson/50 text-crimson"
                              : "border-gold/50 text-gold"
                          }
                        >
                          {summary.live_type === "video" ? "Vidéo" : "Audio"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(summary.started_at)}
                        </span>
                      </div>
                      <h3 className="font-medium text-foreground truncate">{summary.title}</h3>
                      
                      <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{formatDuration(summary.duration_seconds)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>{summary.unique_viewers || 0} viewers</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Coins className="w-4 h-4 text-gold" />
                          <span>{summary.total_coins_received || 0}</span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-2" />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <div className="flex-shrink-0 pt-4 border-t border-border/50">
          <Button variant="outline" className="w-full" onClick={onClose}>
            Fermer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LivesHistory;
