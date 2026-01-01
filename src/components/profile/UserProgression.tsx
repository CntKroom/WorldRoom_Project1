import { useUserProgression, getBonusCoinsForLevel } from "@/hooks/useUserProgression";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Star, Crown, Trophy, Coins } from "lucide-react";

interface UserProgressionProps {
  totalXp: number;
}

const UserProgression = ({ totalXp }: UserProgressionProps) => {
  const progression = useUserProgression(totalXp);

  const getRankIcon = () => {
    // Aligner les icônes avec les rangs définis dans useUserProgression
    if (progression.level >= 90) return <Crown className="w-5 h-5" />;  // Légendaire
    if (progression.level >= 70) return <Trophy className="w-5 h-5" />;  // Prestige, Suprême
    if (progression.level >= 40) return <Star className="w-5 h-5" />;    // Élite, Maître, Excellence
    return <Sparkles className="w-5 h-5" />;                              // Novice, Initié, Confirmé, Avancé
  };

  return (
    <section className="px-6 mb-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">
        Progression
      </h3>
      <div className="bg-gradient-to-br from-card/80 via-card/60 to-velvet/30 backdrop-blur-sm border border-border/20 rounded-2xl p-5">
        {/* Rank Badge & Level */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {/* Rank Badge */}
            <div
              className={`relative flex items-center justify-center w-12 h-12 rounded-full ${progression.rank.bgColor} ${progression.rank.borderColor} border-2 shadow-lg ${progression.rank.glowColor}`}
            >
              <span className={progression.rank.color}>{getRankIcon()}</span>
              {progression.isMaxLevel && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gold rounded-full flex items-center justify-center">
                  <span className="text-[8px] text-background font-bold">✓</span>
                </div>
              )}
            </div>
            
            {/* Rank Name & Level */}
            <div>
              <p className={`font-semibold ${progression.rank.color}`}>
                {progression.rank.name}
              </p>
              <p className="text-sm text-muted-foreground">
                Niveau {progression.level}
              </p>
            </div>
          </div>

          {/* XP Counter - shows XP progress within current level */}
          <div className="text-right">
            <p className="text-sm font-medium text-foreground">
              {(progression.currentXp - progression.xpForCurrentLevel).toLocaleString()} / {(progression.xpForNextLevel - progression.xpForCurrentLevel).toLocaleString()} XP
            </p>
            {progression.isMaxLevel && (
              <p className="text-xs text-muted-foreground">
                Niveau max
              </p>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="relative">
            <Progress 
              value={progression.progressPercent} 
              className="h-3 bg-muted/30"
              indicatorClassName={progression.rank.bgColor}
            />
            {/* Bonus Coins Bubble at end of progress bar */}
            {!progression.isMaxLevel && (
              <div className="absolute -top-3 right-0 flex items-center gap-1 px-2 py-1 bg-gold/90 border border-gold rounded-full shadow-lg transform translate-x-1/4">
                <Coins className="w-3.5 h-3.5 text-background" />
                <span className="text-xs font-bold text-background">
                  +{getBonusCoinsForLevel(progression.level + 1).coinsForLevel.toLocaleString()}
                </span>
              </div>
            )}
          </div>
          
          <div className="flex justify-between items-center text-xs text-muted-foreground">
            <span>
              {progression.isMaxLevel 
                ? "Niveau maximum atteint !" 
                : `${progression.progressPercent}% vers niveau ${progression.level + 1}`
              }
            </span>
            {!progression.isMaxLevel && (
              <span>
                {(progression.xpForNextLevel - progression.currentXp).toLocaleString()} XP restants
              </span>
            )}
          </div>
        </div>

        {/* Special Milestones */}
        {(progression.level >= 90 || progression.level >= 50) && (
          <div className={`mt-4 p-3 rounded-xl ${progression.rank.bgColor} ${progression.rank.borderColor} border`}>
            <div className="flex items-center gap-2">
              <Crown className={`w-4 h-4 ${progression.rank.color}`} />
              <span className={`text-sm font-medium ${progression.rank.color}`}>
                {progression.level >= 90 
                  ? "🎉 Statut Légendaire débloqué !" 
                  : "⭐ Statut Maître débloqué !"
                }
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default UserProgression;
