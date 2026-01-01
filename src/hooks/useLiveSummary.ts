import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface TopDonor {
  userId: string;
  username: string;
  avatarUrl: string | null;
  amount: number;
}

export interface LiveSummaryData {
  // Basic info
  id: string;
  liveId: string;
  title: string;
  description: string | null;
  liveType: string;
  startedAt: string | null;
  endedAt: string | null;
  durationSeconds: number;
  
  // Audience stats
  uniqueViewers: number;
  peakViewers: number;
  avgWatchTimeSeconds: number;
  mobileViewers: number;
  tabletViewers: number;
  desktopViewers: number;
  
  // Donation stats
  totalCoinsReceived: number;
  totalCreditsEarned: number;
  totalDonationsCount: number;
  biggestDonation: number;
  topDonors: TopDonor[];
  
  // Engagement stats
  totalMessages: number;
  uniqueChatters: number;
  peakActivityTimestamps: string[];
  
  // Creator progression
  xpBefore: number;
  xpAfter: number;
  levelBefore: number;
  levelAfter: number;
  newFollowers: number;
  
  // Insights
  engagementScore: 'low' | 'normal' | 'high' | 'exceptional';
  generosityScore: 'low' | 'normal' | 'high' | 'exceptional';
  recommendations: string[];
}

export const useLiveSummary = (liveId: string | null) => {
  const { user } = useAuth();
  const [summary, setSummary] = useState<LiveSummaryData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate and generate summary when live ends
  const generateSummary = useCallback(async (liveIdToGenerate: string): Promise<LiveSummaryData | null> => {
    if (!user) return null;
    
    setIsLoading(true);
    setError(null);
    
    try {
      // Fetch live data
      const { data: liveData, error: liveError } = await supabase
        .from("lives")
        .select("*")
        .eq("id", liveIdToGenerate)
        .eq("creator_id", user.id)
        .single();
      
      if (liveError || !liveData) {
        throw new Error("Live not found");
      }
      
      // Fetch viewer stats
      const { data: viewerData } = await supabase
        .from("live_viewers")
        .select("*")
        .eq("live_id", liveIdToGenerate);
      
      const viewers = viewerData || [];
      const uniqueViewers = viewers.length;
      const mobileViewers = viewers.filter(v => v.device_type === 'mobile').length;
      const tabletViewers = viewers.filter(v => v.device_type === 'tablet').length;
      const desktopViewers = viewers.filter(v => v.device_type === 'desktop').length;
      const totalWatchTime = viewers.reduce((sum, v) => sum + (v.duration_seconds || 0), 0);
      const avgWatchTime = uniqueViewers > 0 ? Math.floor(totalWatchTime / uniqueViewers) : 0;
      
      // Fetch donation stats
      const { data: donationData } = await supabase
        .from("donation_events")
        .select(`
          id,
          amount,
          donor_id,
          created_at
        `)
        .eq("creator_id", user.id)
        .gte("created_at", liveData.started_at || liveData.created_at);
      
      const donations = donationData || [];
      const totalDonationsCount = donations.length;
      const totalCoinsReceived = donations.reduce((sum, d) => sum + d.amount, 0);
      const biggestDonation = donations.length > 0 ? Math.max(...donations.map(d => d.amount)) : 0;
      
      // Calculate top donors
      const donorMap = new Map<string, number>();
      donations.forEach(d => {
        donorMap.set(d.donor_id, (donorMap.get(d.donor_id) || 0) + d.amount);
      });
      
      const topDonorIds = Array.from(donorMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([id, amount]) => ({ id, amount }));
      
      // Fetch donor profiles
      const topDonors: TopDonor[] = [];
      for (const donor of topDonorIds) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("username, avatar_url")
          .eq("id", donor.id)
          .single();
        
        if (profile) {
          topDonors.push({
            userId: donor.id,
            username: profile.username,
            avatarUrl: profile.avatar_url,
            amount: donor.amount,
          });
        }
      }
      
      // Fetch chat stats
      const { data: messageData, count: messageCount } = await supabase
        .from("live_messages")
        .select("user_id, created_at", { count: 'exact' })
        .eq("live_id", liveIdToGenerate);
      
      const messages = messageData || [];
      const totalMessages = messageCount || 0;
      const uniqueChatters = new Set(messages.map(m => m.user_id)).size;
      
      // Calculate peak activity times (group by 5-minute intervals)
      const activityByInterval = new Map<string, number>();
      messages.forEach(m => {
        const date = new Date(m.created_at);
        const intervalKey = `${date.getHours()}:${Math.floor(date.getMinutes() / 5) * 5}`;
        activityByInterval.set(intervalKey, (activityByInterval.get(intervalKey) || 0) + 1);
      });
      
      const peakActivityTimestamps = Array.from(activityByInterval.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([time]) => time);
      
      // Fetch follower stats (new followers during live)
      const { count: newFollowersCount } = await supabase
        .from("user_favorites")
        .select("*", { count: 'exact', head: true })
        .eq("creator_id", user.id)
        .gte("created_at", liveData.started_at || liveData.created_at);
      
      // Get creator progression
      const { data: profileData } = await supabase
        .from("profiles")
        .select("total_xp, total_coins_received")
        .eq("id", user.id)
        .single();
      
      const xpAfter = profileData?.total_xp || 0;
      // Estimate XP before (each coin = 5 XP)
      const xpFromThisLive = totalCoinsReceived * 5;
      const xpBefore = xpAfter - xpFromThisLive;
      
      // Calculate levels (simplified - 1000 XP per level)
      const levelBefore = Math.floor(xpBefore / 1000);
      const levelAfter = Math.floor(xpAfter / 1000);
      
      // Calculate engagement and generosity scores
      const engagementRatio = uniqueViewers > 0 ? totalMessages / uniqueViewers : 0;
      const generosityRatio = uniqueViewers > 0 ? totalCoinsReceived / uniqueViewers : 0;
      
      let engagementScore: 'low' | 'normal' | 'high' | 'exceptional' = 'normal';
      if (engagementRatio < 0.5) engagementScore = 'low';
      else if (engagementRatio > 5) engagementScore = 'exceptional';
      else if (engagementRatio > 2) engagementScore = 'high';
      
      let generosityScore: 'low' | 'normal' | 'high' | 'exceptional' = 'normal';
      if (generosityRatio < 1) generosityScore = 'low';
      else if (generosityRatio > 20) generosityScore = 'exceptional';
      else if (generosityRatio > 10) generosityScore = 'high';
      
      // Generate recommendations
      const recommendations: string[] = [];
      const durationMinutes = (liveData.duration_seconds || 0) / 60;
      
      if (durationMinutes < 15) {
        recommendations.push("Essayez des lives plus longs (30+ min) pour plus d'engagement");
      }
      if (durationMinutes > 120) {
        recommendations.push("Les lives de 45-90 minutes génèrent souvent le meilleur engagement");
      }
      if (engagementScore === 'low') {
        recommendations.push("Interagissez davantage avec votre audience pour stimuler le chat");
      }
      if (engagementScore === 'exceptional') {
        recommendations.push("Excellent engagement ! Continuez à interagir avec votre communauté");
      }
      if (generosityScore === 'exceptional') {
        recommendations.push("Forte générosité ! Remerciez vos top donateurs");
      }
      
      const summaryData: LiveSummaryData = {
        id: crypto.randomUUID(),
        liveId: liveIdToGenerate,
        title: liveData.title,
        description: liveData.description,
        liveType: liveData.type,
        startedAt: liveData.started_at,
        endedAt: liveData.ended_at,
        durationSeconds: liveData.duration_seconds || 0,
        uniqueViewers,
        peakViewers: liveData.peak_viewers || 0,
        avgWatchTimeSeconds: avgWatchTime,
        mobileViewers,
        tabletViewers,
        desktopViewers,
        totalCoinsReceived,
        totalCreditsEarned: totalCoinsReceived,
        totalDonationsCount,
        biggestDonation,
        topDonors,
        totalMessages,
        uniqueChatters,
        peakActivityTimestamps,
        xpBefore,
        xpAfter,
        levelBefore,
        levelAfter,
        newFollowers: newFollowersCount || 0,
        engagementScore,
        generosityScore,
        recommendations,
      };
      
      // Save summary to database (using type assertion since types are not yet regenerated)
      await supabase.from("live_summaries").insert({
        live_id: liveIdToGenerate,
        creator_id: user.id,
        title: summaryData.title,
        description: summaryData.description,
        live_type: summaryData.liveType,
        started_at: summaryData.startedAt,
        ended_at: summaryData.endedAt,
        duration_seconds: summaryData.durationSeconds,
        unique_viewers: summaryData.uniqueViewers,
        peak_viewers: summaryData.peakViewers,
        avg_watch_time_seconds: summaryData.avgWatchTimeSeconds,
        mobile_viewers: summaryData.mobileViewers,
        tablet_viewers: summaryData.tabletViewers,
        desktop_viewers: summaryData.desktopViewers,
        total_coins_received: summaryData.totalCoinsReceived,
        total_credits_earned: summaryData.totalCreditsEarned,
        total_donations_count: summaryData.totalDonationsCount,
        biggest_donation: summaryData.biggestDonation,
        top_donors: summaryData.topDonors as unknown as any,
        total_messages: summaryData.totalMessages,
        unique_chatters: summaryData.uniqueChatters,
        peak_activity_timestamps: summaryData.peakActivityTimestamps as unknown as any,
        xp_before: summaryData.xpBefore,
        xp_after: summaryData.xpAfter,
        level_before: summaryData.levelBefore,
        level_after: summaryData.levelAfter,
        new_followers: summaryData.newFollowers,
        engagement_score: summaryData.engagementScore,
        generosity_score: summaryData.generosityScore,
        recommendations: summaryData.recommendations as unknown as any,
      } as any);
      
      setSummary(summaryData);
      return summaryData;
    } catch (err: any) {
      setError(err.message || "Failed to generate summary");
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Fetch existing summary
  const fetchSummary = useCallback(async (liveIdToFetch: string) => {
    if (!user) return;
    
    setIsLoading(true);
    
    try {
      const { data, error: fetchError } = await supabase
        .from("live_summaries")
        .select("*")
        .eq("live_id", liveIdToFetch)
        .eq("creator_id", user.id)
        .maybeSingle();
      
      if (fetchError) throw fetchError;
      
      if (data) {
        setSummary({
          id: data.id,
          liveId: data.live_id,
          title: data.title,
          description: data.description,
          liveType: data.live_type,
          startedAt: data.started_at,
          endedAt: data.ended_at,
          durationSeconds: data.duration_seconds,
          uniqueViewers: data.unique_viewers,
          peakViewers: data.peak_viewers,
          avgWatchTimeSeconds: data.avg_watch_time_seconds,
          mobileViewers: data.mobile_viewers,
          tabletViewers: data.tablet_viewers,
          desktopViewers: data.desktop_viewers,
          totalCoinsReceived: data.total_coins_received,
          totalCreditsEarned: data.total_credits_earned,
          totalDonationsCount: data.total_donations_count,
          biggestDonation: data.biggest_donation,
          topDonors: (data.top_donors as unknown as TopDonor[]) || [],
          totalMessages: data.total_messages,
          uniqueChatters: data.unique_chatters,
          peakActivityTimestamps: (data.peak_activity_timestamps as unknown as string[]) || [],
          xpBefore: data.xp_before,
          xpAfter: data.xp_after,
          levelBefore: data.level_before,
          levelAfter: data.level_after,
          newFollowers: data.new_followers,
          engagementScore: data.engagement_score as any,
          generosityScore: data.generosity_score as any,
          recommendations: (data.recommendations as string[]) || [],
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (liveId) {
      fetchSummary(liveId);
    }
  }, [liveId, fetchSummary]);

  return {
    summary,
    isLoading,
    error,
    generateSummary,
    fetchSummary,
  };
};
