import { Play, Heart, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface UserStats {
  livesWatched: number;
  favoriteCreators: number;
  totalWatchTime: number;
}

interface UserActivityProps {
  stats: UserStats;
}

const UserActivity = ({ stats }: UserActivityProps) => {
  const navigate = useNavigate();

  return (
    <section className="px-6 mb-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
        Mon Activité
      </h3>
      <div className="grid grid-cols-3 gap-3">
        {/* Lives vus */}
        <div className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Play className="w-5 h-5 text-primary" />
          </div>
          <p className="text-xl font-semibold text-foreground">{stats.livesWatched}</p>
          <p className="text-xs text-muted-foreground">Lives vus</p>
        </div>

        {/* Créateurs suivis */}
        <button 
          onClick={() => navigate("/search")}
          className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center hover:bg-card/70 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-center mb-2">
            <Heart className="w-5 h-5 text-rose" />
          </div>
          <p className="text-xl font-semibold text-foreground">{stats.favoriteCreators}</p>
          <p className="text-xs text-muted-foreground">Favoris</p>
        </button>

        {/* Temps de visionnage */}
        <div className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Clock className="w-5 h-5 text-gold" />
          </div>
          <p className="text-xl font-semibold text-foreground">{stats.totalWatchTime}h</p>
          <p className="text-xs text-muted-foreground">Regardées</p>
        </div>
      </div>
    </section>
  );
};

export default UserActivity;