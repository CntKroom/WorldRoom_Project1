import { Play, Users, Star } from "lucide-react";

interface CreatorStatsProps {
  stats: {
    totalLives: number;
    followers: number;
    engagement: number;
  };
}

const CreatorStats = ({ stats }: CreatorStatsProps) => {
  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center animate-fade-in-up">
        <div className="flex items-center justify-center mb-2">
          <Play className="w-5 h-5 text-primary" />
        </div>
        <p className="text-xl font-semibold text-foreground">{stats.totalLives}</p>
        <p className="text-xs text-muted-foreground">Lives</p>
      </div>
      <div className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center animate-fade-in-up" style={{ animationDelay: "100ms" }}>
        <div className="flex items-center justify-center mb-2">
          <Users className="w-5 h-5 text-gold" />
        </div>
        <p className="text-xl font-semibold text-foreground">{stats.followers}k</p>
        <p className="text-xs text-muted-foreground">Followers</p>
      </div>
      <div className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center animate-fade-in-up" style={{ animationDelay: "200ms" }}>
        <div className="flex items-center justify-center mb-2">
          <Star className="w-5 h-5 text-rose" />
        </div>
        <p className="text-xl font-semibold text-foreground">{stats.engagement}%</p>
        <p className="text-xs text-muted-foreground">Engagement</p>
      </div>
    </div>
  );
};

export default CreatorStats;
