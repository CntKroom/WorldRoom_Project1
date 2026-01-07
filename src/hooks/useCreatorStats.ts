/**
 * Creator Long-Term Statistics Hook
 * Fetches and calculates comprehensive creator statistics with time filtering
 */

import { useState, useEffect, useCallback, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type TimeFilter = "today" | "7days" | "30days" | "3months" | "6months" | "all";

export interface TopLive {
  id: string;
  title: string;
  date: string;
  coins: number;
  viewers: number;
  duration: number;
}

export interface FollowerTrend {
  date: string;
  count: number;
}

export interface LiveTrend {
  date: string;
  lives: number;
  coins: number;
  credits: number;
  viewers: number;
}

export interface CreatorInsight {
  type: "success" | "info" | "tip";
  message: string;
  metric?: string;
}

export interface CreatorLongTermStats {
  // Performance
  totalLives: number;
  totalDurationSeconds: number;
  avgViewersPerLive: number;
  peakViewersAllTime: number;
  
  // Viewer stats
  totalViews: number;
  totalWatchTimeSeconds: number;
  avgWatchTimeSeconds: number;
  
  // Monetization
  totalCoinsReceived: number;
  totalCreditsEarned: number;
  avgCoinsPerLive: number;
  avgCreditsPerLive: number;
  biggestDonationAllTime: number;
  topLives: TopLive[];
  
  // Community
  totalFollowers: number;
  totalSubscribers: number;
  newFollowersInPeriod: number;
  newSubscribersInPeriod: number;
  followerTrend: FollowerTrend[];
  loyalViewersCount: number;
  loyalViewersPercentage: number;
  
  // Engagement
  totalMessages: number;
  avgMessagesPerLive: number;
  totalDonations: number;
  avgDonationsPerLive: number;
  engagementRate: number;
  
  // Trends
  liveTrend: LiveTrend[];
  
  // Insights
  insights: CreatorInsight[];
}

const getDateFromFilter = (filter: TimeFilter): Date | null => {
  const now = new Date();
  switch (filter) {
    case "today":
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    case "7days":
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case "30days":
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case "3months":
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    case "6months":
      return new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
    case "all":
    default:
      return null;
  }
};

export const useCreatorStats = (filter: TimeFilter = "30days") => {
  const { user } = useAuth();
  const [stats, setStats] = useState<CreatorLongTermStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);
    setError(null);

    try {
      const startDate = getDateFromFilter(filter);
      const startDateStr = startDate?.toISOString() || null;

      // Fetch all completed lives
      let livesQuery = supabase
        .from("lives")
        .select("*")
        .eq("creator_id", user.id)
        .eq("status", "ended");

      if (startDateStr) {
        livesQuery = livesQuery.gte("started_at", startDateStr);
      }

      const { data: livesData, error: livesError } = await livesQuery.order("started_at", { ascending: false });

      if (livesError) throw livesError;

      const lives = livesData || [];
      const totalLives = lives.length;
      const totalDurationSeconds = lives.reduce((sum, l) => sum + (l.duration_seconds || 0), 0);
      const totalPeakViewers = lives.reduce((sum, l) => sum + (l.peak_viewers || 0), 0);
      const avgViewersPerLive = totalLives > 0 ? Math.round(totalPeakViewers / totalLives) : 0;
      const peakViewersAllTime = Math.max(...lives.map(l => l.peak_viewers || 0), 0);

      // Fetch summaries for detailed stats
      let summariesQuery = supabase
        .from("live_summaries")
        .select("*")
        .eq("creator_id", user.id);

      if (startDateStr) {
        summariesQuery = summariesQuery.gte("started_at", startDateStr);
      }

      const { data: summariesData } = await summariesQuery;
      const summaries = summariesData || [];

      // Calculate monetization stats
      const totalCoinsFromSummaries = summaries.reduce((sum, s) => sum + (s.total_coins_received || 0), 0);
      const totalCoinsFromLives = lives.reduce((sum, l) => sum + (l.total_coins_received || 0), 0);
      const totalCoinsReceived = Math.max(totalCoinsFromSummaries, totalCoinsFromLives);
      const totalCreditsFromSummaries = summaries.reduce((sum, s) => sum + (s.total_credits_earned || 0), 0);
      const avgCoinsPerLive = totalLives > 0 ? Math.round(totalCoinsReceived / totalLives) : 0;
      const avgCreditsPerLive = totalLives > 0 ? Math.round(totalCreditsFromSummaries / totalLives) : 0;
      const biggestDonationAllTime = Math.max(...summaries.map(s => s.biggest_donation || 0), 0);

      // Top 5 lives by coins
      const topLives: TopLive[] = lives
        .filter(l => l.total_coins_received > 0)
        .sort((a, b) => (b.total_coins_received || 0) - (a.total_coins_received || 0))
        .slice(0, 5)
        .map(l => ({
          id: l.id,
          title: l.title,
          date: l.started_at || l.created_at,
          coins: l.total_coins_received || 0,
          viewers: l.peak_viewers || 0,
          duration: l.duration_seconds || 0,
        }));

      // Fetch follower stats
      let followersQuery = supabase
        .from("user_favorites")
        .select("created_at", { count: "exact" })
        .eq("creator_id", user.id);

      const { count: totalFollowers } = await supabase
        .from("user_favorites")
        .select("*", { count: "exact", head: true })
        .eq("creator_id", user.id);

      if (startDateStr) {
        followersQuery = followersQuery.gte("created_at", startDateStr);
      }

      const { data: newFollowersData, count: newFollowersCount } = await followersQuery;
      const newFollowersInPeriod = newFollowersCount || 0;

      // Fetch paid subscribers count (total)
      const { count: totalSubscribers } = await supabase
        .from("creator_subscriptions")
        .select("*", { count: "exact", head: true })
        .eq("creator_id", user.id)
        .eq("is_active", true);

      // Fetch new paid subscribers in period
      let newSubscribersQuery = supabase
        .from("creator_subscriptions")
        .select("*", { count: "exact", head: true })
        .eq("creator_id", user.id)
        .eq("is_active", true);

      if (startDateStr) {
        newSubscribersQuery = newSubscribersQuery.gte("started_at", startDateStr);
      }

      const { count: newSubscribersInPeriod } = await newSubscribersQuery;

      // Build follower trend (group by day)
      const followersByDay = new Map<string, number>();
      (newFollowersData || []).forEach(f => {
        const day = new Date(f.created_at).toISOString().split("T")[0];
        followersByDay.set(day, (followersByDay.get(day) || 0) + 1);
      });

      const followerTrend: FollowerTrend[] = Array.from(followersByDay.entries())
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date));

      // Build live trend (group by day/week depending on filter)
      // Create a map of live_id to credits from summaries
      const creditsByLiveId = new Map<string, number>();
      summaries.forEach(s => {
        creditsByLiveId.set(s.live_id, s.total_credits_earned || 0);
      });

      const livesByPeriod = new Map<string, { lives: number; coins: number; credits: number; viewers: number }>();
      lives.forEach(l => {
        const date = new Date(l.started_at || l.created_at);
        let periodKey: string;

        if (filter === "today" || filter === "7days") {
          periodKey = date.toISOString().split("T")[0];
        } else if (filter === "30days") {
          periodKey = date.toISOString().split("T")[0];
        } else {
          // Group by week for longer periods
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          periodKey = weekStart.toISOString().split("T")[0];
        }

        const liveCredits = creditsByLiveId.get(l.id) || 0;
        const existing = livesByPeriod.get(periodKey) || { lives: 0, coins: 0, credits: 0, viewers: 0 };
        livesByPeriod.set(periodKey, {
          lives: existing.lives + 1,
          coins: existing.coins + (l.total_coins_received || 0),
          credits: existing.credits + liveCredits,
          viewers: existing.viewers + (l.peak_viewers || 0),
        });
      });

      const liveTrend: LiveTrend[] = Array.from(livesByPeriod.entries())
        .map(([date, data]) => ({ date, ...data }))
        .sort((a, b) => a.date.localeCompare(b.date));

      // Viewer stats from summaries
      const totalUniqueViewers = summaries.reduce((sum, s) => sum + (s.unique_viewers || 0), 0);
      const totalAvgWatchTime = summaries.reduce((sum, s) => sum + (s.avg_watch_time_seconds || 0), 0);
      const avgWatchTimeSeconds = summaries.length > 0 ? Math.round(totalAvgWatchTime / summaries.length) : 0;
      const totalWatchTimeSeconds = summaries.reduce((sum, s) => {
        const viewers = s.unique_viewers || 0;
        const avgWatch = s.avg_watch_time_seconds || 0;
        return sum + (viewers * avgWatch);
      }, 0);

      // Fetch loyal viewers (users who watched multiple lives)
      const liveIds = lives.map(l => l.id);
      let loyalViewersCount = 0;
      let loyalViewersPercentage = 0;

      if (liveIds.length > 1) {
        const { data: viewerData } = await supabase
          .from("live_viewers")
          .select("user_id")
          .in("live_id", liveIds)
          .not("user_id", "is", null);

        if (viewerData && viewerData.length > 0) {
          const viewerCounts = new Map<string, number>();
          viewerData.forEach(v => {
            if (v.user_id) {
              viewerCounts.set(v.user_id, (viewerCounts.get(v.user_id) || 0) + 1);
            }
          });
          
          const uniqueViewerIds = new Set(viewerData.map(v => v.user_id).filter(Boolean));
          const loyalViewers = Array.from(viewerCounts.entries()).filter(([_, count]) => count >= 2);
          loyalViewersCount = loyalViewers.length;
          loyalViewersPercentage = uniqueViewerIds.size > 0 
            ? Math.round((loyalViewersCount / uniqueViewerIds.size) * 100)
            : 0;
        }
      }

      // Engagement stats from summaries
      const totalMessages = summaries.reduce((sum, s) => sum + (s.total_messages || 0), 0);
      const avgMessagesPerLive = totalLives > 0 ? Math.round(totalMessages / totalLives) : 0;
      const totalDonations = summaries.reduce((sum, s) => sum + (s.total_donations_count || 0), 0);
      const avgDonationsPerLive = totalLives > 0 ? Math.round(totalDonations / totalLives) : 0;
      const engagementRate = totalUniqueViewers > 0
        ? Math.round(((totalMessages + totalDonations) / totalUniqueViewers) * 100)
        : 0;

      // Generate insights based on data
      const insights: CreatorInsight[] = [];

      // Time-based insights
      const eveningLives = lives.filter(l => {
        const hour = new Date(l.started_at || l.created_at).getHours();
        return hour >= 20 && hour <= 23;
      });
      const eveningCoins = eveningLives.reduce((sum, l) => sum + (l.total_coins_received || 0), 0);
      const nonEveningCoins = totalCoinsReceived - eveningCoins;
      const eveningAvg = eveningLives.length > 0 ? eveningCoins / eveningLives.length : 0;
      const nonEveningAvg = (totalLives - eveningLives.length) > 0
        ? nonEveningCoins / (totalLives - eveningLives.length)
        : 0;

      if (eveningAvg > nonEveningAvg * 1.3 && eveningLives.length >= 2) {
        const percentage = Math.round((eveningAvg / Math.max(nonEveningAvg, 1) - 1) * 100);
        insights.push({
          type: "success",
          message: `Tes lives du soir génèrent +${percentage}% de dons`,
          metric: "20h-23h",
        });
      }

      // Duration insights
      const longLives = lives.filter(l => (l.duration_seconds || 0) > 45 * 60);
      const shortLives = lives.filter(l => (l.duration_seconds || 0) <= 45 * 60);
      const longEngagement = longLives.length > 0
        ? longLives.reduce((sum, l) => sum + (l.peak_viewers || 0), 0) / longLives.length
        : 0;
      const shortEngagement = shortLives.length > 0
        ? shortLives.reduce((sum, l) => sum + (l.peak_viewers || 0), 0) / shortLives.length
        : 0;

      if (longEngagement > shortEngagement * 1.2 && longLives.length >= 2) {
        insights.push({
          type: "success",
          message: "Les lives > 45 min augmentent l'engagement",
          metric: `+${Math.round((longEngagement / Math.max(shortEngagement, 1) - 1) * 100)}%`,
        });
      }

      // Peak hour insight
      const hourCounts = new Map<number, { count: number; coins: number }>();
      lives.forEach(l => {
        const hour = new Date(l.started_at || l.created_at).getHours();
        const existing = hourCounts.get(hour) || { count: 0, coins: 0 };
        hourCounts.set(hour, {
          count: existing.count + 1,
          coins: existing.coins + (l.total_coins_received || 0),
        });
      });

      const peakHour = Array.from(hourCounts.entries())
        .sort((a, b) => b[1].count - a[1].count)[0];

      if (peakHour && peakHour[1].count >= 3) {
        const hourStr = peakHour[0].toString().padStart(2, "0");
        const nextHour = ((peakHour[0] + 1) % 24).toString().padStart(2, "0");
        insights.push({
          type: "info",
          message: `Ton pic d'audience est entre ${hourStr}h et ${nextHour}h`,
          metric: `${peakHour[1].count} lives`,
        });
      }

      // Growth insight
      if (followerTrend.length > 1 && newFollowersInPeriod > 0) {
        insights.push({
          type: "success",
          message: `+${newFollowersInPeriod} nouveaux followers sur la période`,
          metric: filter === "all" ? "Total" : `${filter === "today" ? "Aujourd'hui" : filter}`,
        });
      }

      // Engagement tip
      if (engagementRate < 50 && totalLives >= 3) {
        insights.push({
          type: "tip",
          message: "Interagissez plus avec le chat pour booster l'engagement",
        });
      } else if (engagementRate > 100) {
        insights.push({
          type: "success",
          message: "Excellent taux d'engagement avec ta communauté !",
          metric: `${engagementRate}%`,
        });
      }

      setStats({
        totalLives,
        totalDurationSeconds,
        avgViewersPerLive,
        peakViewersAllTime,
        totalViews: totalUniqueViewers,
        totalWatchTimeSeconds,
        avgWatchTimeSeconds,
        totalCoinsReceived,
        totalCreditsEarned: totalCreditsFromSummaries,
        avgCoinsPerLive,
        avgCreditsPerLive,
        biggestDonationAllTime,
        topLives,
        totalFollowers: totalFollowers || 0,
        totalSubscribers: totalSubscribers || 0,
        newFollowersInPeriod,
        newSubscribersInPeriod: newSubscribersInPeriod || 0,
        followerTrend,
        loyalViewersCount,
        loyalViewersPercentage,
        totalMessages,
        avgMessagesPerLive,
        totalDonations,
        avgDonationsPerLive,
        engagementRate,
        liveTrend,
        insights,
      });
    } catch (err: any) {
      console.error("Error fetching creator stats:", err);
      setError(err.message || "Erreur lors du chargement des statistiques");
    } finally {
      setIsLoading(false);
    }
  }, [user, filter]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    isLoading,
    error,
    refetch: fetchStats,
  };
};
