import { useUserProgression } from "@/hooks/useUserProgression";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Star, Crown, Trophy } from "lucide-react";

interface UserProgressionProps {
  totalXp: number;
}

const UserProgression = ({ totalXp }: UserProgressionProps) => {
  const progression = useUserProgression(totalXp);

  const getRankIcon = () => {
    if (progression.level >= 91) return <Crown className="w-5 h-5" />;
    if (progression.level >= 71) return <Trophy className="w-5 h-5" />;
    if (progression.level >= 41) return <Star className="w-5 h-5" />;
    return <Sparkles className="w-5 h-5" />;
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

          {/* XP Counter */}
          <div className="text-right">
            <p className="text-sm font-medium text-foreground">
              {progression.currentXp.toLocaleString()} XP
            </p>
            {!progression.isMaxLevel && (
              <p className="text-xs text-muted-foreground">
                / {progression.xpForNextLevel.toLocaleString()} XP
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
            />
            <div 
              className={`absolute inset-0 h-3 rounded-full opacity-30 ${progression.rank.bgColor}`}
              style={{ width: `${progression.progressPercent}%` }}
            />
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
        {(progression.level === 50 || progression.level === 100) && (
          <div className={`mt-4 p-3 rounded-xl ${progression.rank.bgColor} ${progression.rank.borderColor} border`}>
            <div className="flex items-center gap-2">
              <Crown className={`w-4 h-4 ${progression.rank.color}`} />
              <span className={`text-sm font-medium ${progression.rank.color}`}>
                {progression.level === 100 
                  ? "🎉 Statut Légendaire débloqué !" 
                  : "⭐ Statut Élite débloqué !"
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
