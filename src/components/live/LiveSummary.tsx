import { useState } from "react";
import { 
  Clock, 
  Users, 
  Fish, 
  CheckCircle2, 
  Video, 
  Mic, 
  Calendar,
  TrendingUp,
  MessageSquare,
  Heart,
  Trophy,
  Sparkles,
  Star,
  ChevronDown,
  ChevronUp,
  Smartphone,
  Tablet,
  Monitor,
  Lightbulb,
  Gift,
  Award,
  Gem,
  Crown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { LiveSummaryData, TopDonor } from "@/hooks/useLiveSummary";
import { useCreatorLevel } from "@/hooks/useCreatorLevel";
import TechnicalFeedbackSection from "./TechnicalFeedbackSection";

interface LiveSummaryProps {
  summary: LiveSummaryData;
  onClose: () => void;
  creatorTotalCoins?: number;
}

const LiveSummary = ({ summary, onClose, creatorTotalCoins }: LiveSummaryProps) => {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    general: true,
    audience: true,
    donations: true,
    engagement: false,
    progression: false,
    insights: true,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // Format duration as HH:MM:SS
  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs}h ${mins}min ${secs}s`;
    }
    if (mins > 0) {
      return `${mins}min ${secs}s`;
    }
    return `${secs}s`;
  };

  // Format date
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  // Get score color
  const getScoreColor = (score: string) => {
    switch (score) {
      case 'exceptional': return 'text-gold';
      case 'high': return 'text-green-500';
      case 'normal': return 'text-foreground';
      case 'low': return 'text-muted-foreground';
      default: return 'text-foreground';
    }
  };

  // Get score label
  const getScoreLabel = (score: string) => {
    switch (score) {
      case 'exceptional': return 'Exceptionnel';
      case 'high': return 'Élevé';
      case 'normal': return 'Normal';
      case 'low': return 'Faible';
      default: return score;
    }
  };

  // Section Header component
  const SectionHeader = ({ 
    title, 
    icon: Icon, 
    section,
    color = "text-gold" 
  }: { 
    title: string; 
    icon: any; 
    section: string;
    color?: string;
  }) => (
    <button
      onClick={() => toggleSection(section)}
      className="w-full flex items-center justify-between py-2 text-left"
    >
      <div className="flex items-center gap-2">
        <Icon className={cn("w-5 h-5", color)} />
        <span className="font-serif text-lg text-foreground">{title}</span>
      </div>
      {expandedSections[section] ? (
        <ChevronUp className="w-4 h-4 text-muted-foreground" />
      ) : (
        <ChevronDown className="w-4 h-4 text-muted-foreground" />
      )}
    </button>
  );

  // Stat Card component
  const StatCard = ({ 
    label, 
    value, 
    icon: Icon,
    color = "text-gold",
    subValue
  }: { 
    label: string; 
    value: string | number; 
    icon: any;
    color?: string;
    subValue?: string;
  }) => (
    <div className="text-center p-3 rounded-lg bg-background/30 border border-border/30">
      <Icon className={cn("w-5 h-5 mx-auto mb-1", color)} />
      <p className="text-lg font-semibold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
      {subValue && <p className="text-[10px] text-muted-foreground mt-0.5">{subValue}</p>}
    </div>
  );

  // Get tier icon
  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'bronze': return Award;
      case 'silver': return Award;
      case 'gold': return Crown;
      case 'diamond': return Gem;
      default: return Award;
    }
  };

  // Creator Rank Section Component
  const CreatorRankSection = ({ 
    summary, 
    expandedSections, 
    SectionHeader, 
    StatCard,
    creatorTotalCoins
  }: { 
    summary: LiveSummaryData;
    expandedSections: Record<string, boolean>;
    SectionHeader: any;
    StatCard: any;
    creatorTotalCoins: number;
  }) => {
    // Use the creator's actual total coins from their profile, not just from this live
    const totalCoinsAfter = creatorTotalCoins;
    const coinsFromThisLive = summary.totalCreditsEarned;
    const totalCoinsBefore = totalCoinsAfter - coinsFromThisLive;
    
    const progressionAfter = useCreatorLevel(totalCoinsAfter);
    const progressionBefore = useCreatorLevel(totalCoinsBefore);
    
    const tierChanged = progressionBefore.currentTier.tier !== progressionAfter.currentTier.tier;
    const TierIcon = getTierIcon(progressionAfter.currentTier.tier);

    return (
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-4">
          <SectionHeader title="Impact sur le profil" icon={Star} section="progression" color="text-gold" />
          
          {expandedSections.progression && (
            <div className="mt-4 space-y-4">
              {/* Tier Change Notification */}
              {tierChanged && (
                <div className={cn(
                  "p-3 rounded-lg border",
                  progressionAfter.currentTier.bgColor,
                  progressionAfter.currentTier.borderColor
                )}>
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className={cn("w-5 h-5", progressionAfter.currentTier.color)} />
                    <span className={cn("font-medium", progressionAfter.currentTier.color)}>
                      Nouveau rang atteint !
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {progressionBefore.currentTier.nameFr} → {progressionAfter.currentTier.nameFr}
                  </p>
                </div>
              )}

              {/* Current Tier Display */}
              <div className="flex items-center justify-center gap-3 p-4 rounded-lg bg-background/30 border border-border/30">
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center",
                  progressionAfter.currentTier.bgColor,
                  progressionAfter.currentTier.borderColor,
                  "border-2"
                )}>
                  <TierIcon className={cn("w-6 h-6", progressionAfter.currentTier.color, progressionAfter.currentTier.textGlow)} />
                </div>
                <div>
                  <p className={cn("text-lg font-semibold", progressionAfter.currentTier.color, progressionAfter.currentTier.textGlow)}>
                    {progressionAfter.currentTier.nameFr}
                  </p>
                  <p className="text-xs text-muted-foreground">Rang créateur</p>
                </div>
              </div>

              {/* Progress Gained This Live */}
              {(() => {
                const progressGained = progressionAfter.progressToNext - progressionBefore.progressToNext;
                // If tier changed, calculate differently
                const actualProgressGained = tierChanged 
                  ? (100 - progressionBefore.progressToNext) + progressionAfter.progressToNext
                  : progressGained;
                
                return actualProgressGained > 0 && (
                  <div className="flex items-center justify-center gap-2 p-2 rounded-lg bg-green-500/10 border border-green-500/20">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span className="text-sm font-medium text-green-500">
                      +{actualProgressGained.toFixed(1)}% ce live
                    </span>
                  </div>
                );
              })()}

              {/* Progress to Next Tier */}
              {!progressionAfter.isMaxTier && progressionAfter.nextTier && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Vers {progressionAfter.nextTier.nameFr}
                    </span>
                    <span className={cn("font-medium", progressionAfter.currentTier.color)}>
                      {Math.round(progressionAfter.progressToNext)}%
                    </span>
                  </div>
                  <Progress 
                    value={progressionAfter.progressToNext} 
                    className="h-2"
                  />
                  <p className="text-xs text-muted-foreground text-right">
                    {progressionAfter.coinsToNextTier.toLocaleString()} Koi Coins restants
                  </p>
                </div>
              )}

              {progressionAfter.isMaxTier && (
                <div className="text-center p-3 rounded-lg bg-cyan-300/10 border border-cyan-300/20">
                  <Gem className="w-6 h-6 mx-auto mb-2 text-cyan-300" />
                  <p className="text-sm text-cyan-300 font-medium">Rang maximum atteint !</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <StatCard 
                  label="Nouveaux abonnés" 
                  value={summary.newFollowers} 
                  icon={Heart}
                  color="text-crimson"
                />
                <StatCard 
                  label="Koi Coins reçus" 
                  value={`+${coinsFromThisLive.toLocaleString()}`} 
                  icon={Fish}
                  color="text-gold"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-background py-4 px-4 sm:px-6 overflow-y-auto">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Success Header */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <h1 className="font-serif text-2xl text-foreground mb-2">Live terminé !</h1>
            <p className="text-sm text-muted-foreground">
              Voici le résumé complet de votre session
            </p>
          </CardContent>
        </Card>

        {/* General Info Section */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4">
            <SectionHeader title="Informations générales" icon={Video} section="general" />
            
            {expandedSections.general && (
              <div className="mt-2 space-y-3">
                <div className="text-center">
                  <h3 className="font-medium text-foreground text-lg">{summary.title}</h3>
                  {summary.description && (
                    <p className="text-sm text-muted-foreground mt-1">{summary.description}</p>
                  )}
                </div>
                
                <div className="flex items-center justify-center gap-6">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{formatDate(summary.startedAt)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{formatDuration(summary.durationSeconds)}</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Donations Section */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4">
            <SectionHeader title="Dons & revenus" icon={Fish} section="donations" color="text-gold" />
            
            {expandedSections.donations && (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <StatCard 
                    label="Koi Credits gagnés" 
                    value={summary.totalCreditsEarned} 
                    icon={Sparkles}
                    color="text-gold"
                  />
                  <StatCard 
                    label="Nombre de dons" 
                    value={summary.totalDonationsCount} 
                    icon={Gift}
                    color="text-crimson"
                  />
                  <StatCard 
                    label="Plus gros don" 
                    value={summary.biggestDonation} 
                    icon={Trophy}
                    color="text-gold"
                  />
                </div>

                {/* Top Donors */}
                {summary.topDonors.length > 0 && (
                  <div className="pt-2">
                    <p className="text-xs text-muted-foreground mb-3">Top 3 donateurs</p>
                    <div className="space-y-2">
                      {summary.topDonors.map((donor, index) => (
                        <div 
                          key={donor.userId}
                          className="flex items-center justify-between p-2 rounded-lg bg-background/30"
                        >
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold",
                              index === 0 ? "bg-gold/20 text-gold" :
                              index === 1 ? "bg-gray-300/20 text-gray-300" :
                              "bg-amber-700/20 text-amber-700"
                            )}>
                              {index + 1}
                            </div>
                            <Avatar className="w-8 h-8">
                              <AvatarImage src={donor.avatarUrl || undefined} />
                              <AvatarFallback className="bg-plum text-foreground text-xs">
                                {donor.username.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm font-medium text-foreground">{donor.username}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Fish className="w-4 h-4 text-gold" />
                            <span className="text-sm font-semibold text-gold">{donor.amount}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Audience Section */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4">
            <SectionHeader title="Audience" icon={Users} section="audience" color="text-gold" />
            
            {expandedSections.audience && (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <StatCard 
                    label="Spectateurs uniques" 
                    value={summary.uniqueViewers} 
                    icon={Users}
                  />
                  <StatCard 
                    label="Pic simultané" 
                    value={summary.peakViewers} 
                    icon={TrendingUp}
                    color="text-crimson"
                  />
                  <StatCard 
                    label="Temps moyen" 
                    value={formatDuration(summary.avgWatchTimeSeconds)} 
                    icon={Clock}
                    color="text-plum"
                  />
                </div>

                {/* Device breakdown */}
                {(summary.mobileViewers > 0 || summary.tabletViewers > 0 || summary.desktopViewers > 0) && (
                  <div className="pt-2">
                    <p className="text-xs text-muted-foreground mb-2">Répartition par appareil</p>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5 text-sm">
                        <Smartphone className="w-4 h-4 text-muted-foreground" />
                        <span className="text-foreground">{summary.mobileViewers}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm">
                        <Tablet className="w-4 h-4 text-muted-foreground" />
                        <span className="text-foreground">{summary.tabletViewers}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm">
                        <Monitor className="w-4 h-4 text-muted-foreground" />
                        <span className="text-foreground">{summary.desktopViewers}</span>
                      </div>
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
            <SectionHeader title="Engagement" icon={MessageSquare} section="engagement" color="text-crimson" />
            
            {expandedSections.engagement && (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <StatCard 
                    label="Messages total" 
                    value={summary.totalMessages} 
                    icon={MessageSquare}
                    color="text-crimson"
                  />
                  <StatCard 
                    label="Participants actifs" 
                    value={summary.uniqueChatters} 
                    icon={Users}
                    color="text-plum"
                  />
                </div>

                {/* Peak Activity */}
                {summary.peakActivityTimestamps.length > 0 && (
                  <div className="pt-2">
                    <p className="text-xs text-muted-foreground mb-2">Moments de forte activité</p>
                    <div className="flex flex-wrap gap-2">
                      {summary.peakActivityTimestamps.map((time, index) => (
                        <Badge 
                          key={index}
                          variant="secondary"
                          className="bg-crimson/10 text-crimson border-crimson/20"
                        >
                          {time}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Progression Section */}
        <CreatorRankSection 
          summary={summary}
          expandedSections={expandedSections}
          SectionHeader={SectionHeader}
          StatCard={StatCard}
          creatorTotalCoins={creatorTotalCoins ?? summary.totalCoinsReceived}
        />

        {/* Insights Section */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4">
            <SectionHeader title="Insights & recommandations" icon={Lightbulb} section="insights" color="text-gold" />
            
            {expandedSections.insights && (
              <div className="mt-4 space-y-4">
                {/* Scores */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-background/30 border border-border/30 text-center">
                    <MessageSquare className="w-5 h-5 mx-auto mb-1 text-crimson" />
                    <p className={cn("text-lg font-semibold", getScoreColor(summary.engagementScore))}>
                      {getScoreLabel(summary.engagementScore)}
                    </p>
                    <p className="text-xs text-muted-foreground">Engagement</p>
                  </div>
                  <div className="p-3 rounded-lg bg-background/30 border border-border/30 text-center">
                    <Fish className="w-5 h-5 mx-auto mb-1 text-gold" />
                    <p className={cn("text-lg font-semibold", getScoreColor(summary.generosityScore))}>
                      {getScoreLabel(summary.generosityScore)}
                    </p>
                    <p className="text-xs text-muted-foreground">Générosité</p>
                  </div>
                </div>

                {/* Recommendations */}
                {summary.recommendations.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">Suggestions</p>
                    {summary.recommendations.map((rec, index) => (
                      <div 
                        key={index}
                        className="flex items-start gap-2 p-2 rounded-lg bg-background/30"
                      >
                        <Lightbulb className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                        <p className="text-sm text-foreground">{rec}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Technical Feedback Section */}
        <TechnicalFeedbackSection liveId={summary.liveId} />

        {/* Close Button */}
        <div className="pb-safe">
          <Button
            onClick={onClose}
            size="lg"
            className="w-full bg-gradient-to-r from-crimson to-crimson-glow hover:from-crimson-glow hover:to-crimson text-foreground"
          >
            Retour au tableau de bord
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LiveSummary;
