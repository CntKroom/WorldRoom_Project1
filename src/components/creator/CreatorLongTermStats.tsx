/**
 * Creator Long-Term Statistics Component
 * Displays comprehensive stats with time filters, charts, and insights
 */

import { useState, useMemo } from "react";
import {
  Video,
  Clock,
  Users,
  TrendingUp,
  Fish,
  Sparkles,
  MessageSquare,
  Heart,
  Gift,
  Trophy,
  Lightbulb,
  Calendar,
  BarChart3,
  Activity,
  Crown,
  ChevronDown,
  ChevronUp,
  Flame,
  Eye,
  Timer,
  Star,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import {
  useCreatorStats,
  TimeFilter,
  CreatorInsight,
  TopLive,
  LiveTrend,
} from "@/hooks/useCreatorStats";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

// Time filter options
const TIME_FILTERS: { value: TimeFilter; label: string }[] = [
  { value: "today", label: "Aujourd'hui" },
  { value: "7days", label: "7 jours" },
  { value: "30days", label: "30 jours" },
  { value: "3months", label: "3 mois" },
  { value: "6months", label: "6 mois" },
  { value: "all", label: "Tout" },
];

// Format duration
const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}min`;
  }
  return `${minutes}min`;
};

// Format large numbers
const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toLocaleString();
};

// Format date for display
const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
  }).format(date);
};

// Stat Card component
const StatCard = ({
  label,
  value,
  icon: Icon,
  color = "text-gold",
  subValue,
  trend,
}: {
  label: string;
  value: string | number;
  icon: any;
  color?: string;
  subValue?: string;
  trend?: "up" | "down" | "neutral";
}) => (
  <div className="text-center p-3 rounded-lg bg-background/30 border border-border/30">
    <Icon className={cn("w-5 h-5 mx-auto mb-1", color)} />
    <div className="flex items-center justify-center gap-1">
      <p className="text-lg font-semibold text-foreground">{value}</p>
      {trend && (
        <TrendingUp
          className={cn(
            "w-3 h-3",
            trend === "up" ? "text-green-500" : trend === "down" ? "text-red-500 rotate-180" : "text-muted-foreground"
          )}
        />
      )}
    </div>
    <p className="text-xs text-muted-foreground">{label}</p>
    {subValue && <p className="text-[10px] text-muted-foreground mt-0.5">{subValue}</p>}
  </div>
);

// Section Header component
const SectionHeader = ({
  title,
  icon: Icon,
  isOpen,
  onToggle,
  color = "text-gold",
}: {
  title: string;
  icon: any;
  isOpen: boolean;
  onToggle: () => void;
  color?: string;
}) => (
  <button
    onClick={onToggle}
    className="w-full flex items-center justify-between py-2 text-left"
  >
    <div className="flex items-center gap-2">
      <Icon className={cn("w-5 h-5", color)} />
      <span className="font-serif text-lg text-foreground">{title}</span>
    </div>
    {isOpen ? (
      <ChevronUp className="w-4 h-4 text-muted-foreground" />
    ) : (
      <ChevronDown className="w-4 h-4 text-muted-foreground" />
    )}
  </button>
);

// Insight Card component
const InsightCard = ({ insight }: { insight: CreatorInsight }) => {
  const bgColor =
    insight.type === "success"
      ? "bg-green-500/10 border-green-500/20"
      : insight.type === "tip"
      ? "bg-gold/10 border-gold/20"
      : "bg-plum/10 border-plum/20";

  const iconColor =
    insight.type === "success"
      ? "text-green-500"
      : insight.type === "tip"
      ? "text-gold"
      : "text-plum";

  const Icon = insight.type === "tip" ? Lightbulb : insight.type === "success" ? Trophy : Activity;

  return (
    <div className={cn("flex items-start gap-3 p-3 rounded-lg border", bgColor)}>
      <Icon className={cn("w-5 h-5 mt-0.5 flex-shrink-0", iconColor)} />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground">{insight.message}</p>
        {insight.metric && (
          <Badge variant="secondary" className="mt-1 text-xs">
            {insight.metric}
          </Badge>
        )}
      </div>
    </div>
  );
};

// Top Live Card component
const TopLiveCard = ({ live, rank }: { live: TopLive; rank: number }) => (
  <div className="flex items-center gap-3 p-2 rounded-lg bg-background/30">
    <div
      className={cn(
        "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
        rank === 1
          ? "bg-gold/20 text-gold"
          : rank === 2
          ? "bg-gray-300/20 text-gray-300"
          : rank === 3
          ? "bg-amber-700/20 text-amber-700"
          : "bg-muted text-muted-foreground"
      )}
    >
      {rank}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-foreground truncate">{live.title}</p>
      <p className="text-xs text-muted-foreground">
        {formatDate(live.date)} · {formatDuration(live.duration)}
      </p>
    </div>
    <div className="flex items-center gap-1 flex-shrink-0">
      <Fish className="w-4 h-4 text-gold" />
      <span className="text-sm font-semibold text-gold">{formatNumber(live.coins)}</span>
    </div>
  </div>
);

// Custom Tooltip for charts
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg p-2 shadow-lg">
        <p className="text-xs text-muted-foreground mb-1">{formatDate(label)}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-sm font-medium" style={{ color: entry.color }}>
            {entry.name}: {entry.value.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Main component
const CreatorLongTermStats = () => {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("30days");
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    performance: false,
    monetization: false,
    community: false,
    engagement: false,
    insights: false,
  });

  const { stats, isLoading, error } = useCreatorStats(timeFilter);

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  // Prepare chart data
  const chartData = useMemo(() => {
    if (!stats) return [];
    return stats.liveTrend.map((t) => ({
      date: t.date,
      coins: t.coins,
      credits: t.credits,
      viewers: t.viewers,
      lives: t.lives,
    }));
  }, [stats]);

  if (isLoading) {
    return (
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-center py-8">
            <div className="animate-pulse text-muted-foreground">Chargement des statistiques...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="text-center py-8 text-destructive">{error}</div>
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Time Filter */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {TIME_FILTERS.map((filter) => (
              <Button
                key={filter.value}
                variant={timeFilter === filter.value ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeFilter(filter.value)}
                className={cn(
                  "flex-shrink-0",
                  timeFilter === filter.value
                    ? "bg-gradient-to-r from-gold to-gold-light text-background"
                    : "border-border/50 hover:border-gold/50"
                )}
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance Section */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-4">
          <SectionHeader
            title="Performance globale"
            icon={Flame}
            isOpen={expandedSections.performance}
            onToggle={() => toggleSection("performance")}
            color="text-crimson"
          />

          {expandedSections.performance && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatCard
                  label="Lives réalisés"
                  value={stats.totalLives}
                  icon={Video}
                  color="text-crimson"
                />
                <StatCard
                  label="Temps en live"
                  value={formatDuration(stats.totalDurationSeconds)}
                  icon={Clock}
                  color="text-plum"
                />
                <StatCard
                  label="Moy. viewers"
                  value={stats.avgViewersPerLive}
                  icon={Users}
                  color="text-gold"
                />
                <StatCard
                  label="Pic all-time"
                  value={stats.peakViewersAllTime}
                  icon={TrendingUp}
                  color="text-green-500"
                />
              </div>

              {/* Viewer Stats */}
              <div className="grid grid-cols-3 gap-3">
                <StatCard
                  label="Vues cumulées"
                  value={formatNumber(stats.totalViews)}
                  icon={Eye}
                  color="text-plum"
                />
                <StatCard
                  label="Durée moy. vue"
                  value={formatDuration(stats.avgWatchTimeSeconds)}
                  icon={Timer}
                  color="text-gold"
                />
                <StatCard
                  label="Temps total vu"
                  value={formatDuration(stats.totalWatchTimeSeconds)}
                  icon={Clock}
                  color="text-crimson"
                />
              </div>

              {/* Trend Chart */}
              <div className="mt-4">
                <p className="text-xs text-muted-foreground mb-2">Évolution des viewers</p>
                {chartData.length > 0 ? (
                  <div className="h-32">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                        <XAxis
                          dataKey="date"
                          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                          tickFormatter={formatDate}
                        />
                        <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Line
                          type="monotone"
                          dataKey="viewers"
                          name="Viewers"
                          stroke="hsl(var(--gold))"
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-32 flex items-center justify-center border border-dashed border-border/50 rounded-lg bg-background/20">
                    <p className="text-sm text-muted-foreground">Aucun live terminé sur cette période</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Monetization Section */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-4">
          <SectionHeader
            title="Monétisation"
            icon={Fish}
            isOpen={expandedSections.monetization}
            onToggle={() => toggleSection("monetization")}
            color="text-gold"
          />

          {expandedSections.monetization && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <StatCard
                  label="Koi Credits"
                  value={formatNumber(stats.totalCreditsEarned)}
                  icon={Sparkles}
                  color="text-gold"
                />
                <StatCard
                  label="Moy. Credits/live"
                  value={formatNumber(stats.avgCreditsPerLive || 0)}
                  icon={BarChart3}
                  color="text-plum"
                />
                <StatCard
                  label="Plus gros don"
                  value={formatNumber(stats.biggestDonationAllTime)}
                  icon={Trophy}
                  color="text-crimson"
                />
              </div>

              {/* Coins Trend Chart */}
              <div className="mt-4">
                <p className="text-xs text-muted-foreground mb-2">Évolution des revenus (Koi Credits)</p>
                {chartData.length > 0 ? (
                  <div className="h-32">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                        <XAxis
                          dataKey="date"
                          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                          tickFormatter={formatDate}
                        />
                        <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="credits" name="Koi Credits" fill="hsl(var(--gold))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-32 flex items-center justify-center border border-dashed border-border/50 rounded-lg bg-background/20">
                    <p className="text-sm text-muted-foreground">Aucun live terminé sur cette période</p>
                  </div>
                )}
              </div>

              {/* Top Lives */}
              {stats.topLives.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs text-muted-foreground mb-2">Top 5 lives les plus rémunérateurs</p>
                  <div className="space-y-2">
                    {stats.topLives.map((live, index) => (
                      <TopLiveCard key={live.id} live={live} rank={index + 1} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Community Section */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-4">
          <SectionHeader
            title="Communauté"
            icon={Users}
            isOpen={expandedSections.community}
            onToggle={() => toggleSection("community")}
            color="text-rose"
          />

          {expandedSections.community && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  label="Followers"
                  value={formatNumber(stats.totalFollowers)}
                  icon={Heart}
                  color="text-rose"
                />
                <StatCard
                  label="Abonnés"
                  value={formatNumber(stats.totalSubscribers || 0)}
                  icon={Crown}
                  color="text-gold"
                  subValue="payants"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 rounded-lg bg-rose/10 border border-rose/20">
                  <TrendingUp className="w-5 h-5 mx-auto mb-1 text-rose" />
                  <p className="text-lg font-semibold text-foreground">+{stats.newFollowersInPeriod}</p>
                  <p className="text-xs text-rose">Followers nouveaux</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-gold/10 border border-gold/20">
                  <TrendingUp className="w-5 h-5 mx-auto mb-1 text-gold" />
                  <p className="text-lg font-semibold text-foreground">+{stats.newSubscribersInPeriod}</p>
                  <p className="text-xs text-gold">Abonnés nouveaux</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  label="Viewers fidèles"
                  value={stats.loyalViewersCount}
                  icon={Star}
                  color="text-gold"
                  subValue={`${stats.loyalViewersPercentage}% du total`}
                />
                <StatCard
                  label="Taux fidélité"
                  value={`${stats.loyalViewersPercentage}%`}
                  icon={TrendingUp}
                  color={stats.loyalViewersPercentage > 20 ? "text-gold" : "text-muted-foreground"}
                />
              </div>

              {/* Follower Trend Chart */}
              {stats.followerTrend.length > 1 && (
                <div className="mt-4">
                  <p className="text-xs text-muted-foreground mb-2">Évolution des followers</p>
                  <div className="h-32">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={stats.followerTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                        <XAxis
                          dataKey="date"
                          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                          tickFormatter={formatDate}
                        />
                        <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Line
                          type="monotone"
                          dataKey="count"
                          name="Nouveaux followers"
                          stroke="hsl(var(--rose))"
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Engagement Section */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-4">
          <SectionHeader
            title="Engagement"
            icon={MessageSquare}
            isOpen={expandedSections.engagement}
            onToggle={() => toggleSection("engagement")}
            color="text-plum"
          />

          {expandedSections.engagement && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatCard
                  label="Messages total"
                  value={formatNumber(stats.totalMessages)}
                  icon={MessageSquare}
                  color="text-plum"
                />
                <StatCard
                  label="Moy. par live"
                  value={stats.avgMessagesPerLive}
                  icon={Activity}
                  color="text-muted-foreground"
                />
                <StatCard
                  label="Dons total"
                  value={stats.totalDonations}
                  icon={Gift}
                  color="text-gold"
                />
                <StatCard
                  label="Taux engage."
                  value={`${stats.engagementRate}%`}
                  icon={TrendingUp}
                  color={stats.engagementRate > 50 ? "text-green-500" : "text-muted-foreground"}
                />
              </div>

              {/* Engagement Rate Visualization */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Taux d'engagement</span>
                  <span
                    className={cn(
                      "font-medium",
                      stats.engagementRate > 100
                        ? "text-green-500"
                        : stats.engagementRate > 50
                        ? "text-gold"
                        : "text-muted-foreground"
                    )}
                  >
                    {stats.engagementRate}%
                  </span>
                </div>
                <Progress value={Math.min(stats.engagementRate, 100)} className="h-2" />
                <p className="text-xs text-muted-foreground">
                  (Messages + Dons) / Viewers uniques × 100
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Insights Section */}
      {stats.insights.length > 0 && (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4">
            <SectionHeader
              title="Insights & recommandations"
              icon={Lightbulb}
              isOpen={expandedSections.insights}
              onToggle={() => toggleSection("insights")}
              color="text-gold"
            />

            {expandedSections.insights && (
              <div className="mt-4 space-y-3">
                {stats.insights.map((insight, index) => (
                  <InsightCard key={index} insight={insight} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CreatorLongTermStats;
