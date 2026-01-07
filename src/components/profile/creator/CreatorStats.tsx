import { useState, useEffect } from "react";
import { Users, Video, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

interface CreatorStatsProps {
  creatorId: string;
  createdAt?: string;
}

const CreatorStats = ({ creatorId, createdAt }: CreatorStatsProps) => {
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [livesCount, setLivesCount] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      // Fetch favorite count
      const { count: favorites } = await supabase
        .from("user_favorites")
        .select("*", { count: "exact", head: true })
        .eq("creator_id", creatorId);

      setFavoriteCount(favorites || 0);

      // Fetch completed lives count
      const { count: lives } = await supabase
        .from("lives")
        .select("*", { count: "exact", head: true })
        .eq("creator_id", creatorId)
        .eq("status", "ended");

      setLivesCount(lives || 0);
    };

    fetchStats();
  }, [creatorId]);

  const memberSince = createdAt
    ? formatDistanceToNow(new Date(createdAt), { addSuffix: false, locale: fr })
    : null;

  return (
    <section className="px-6 py-6">
      <div className="bg-card/40 backdrop-blur-sm border border-border/30 rounded-2xl p-5">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
          Statistiques
        </h2>

        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 rounded-xl bg-background/30">
            <Users className="w-5 h-5 text-gold mx-auto mb-2" />
            <p className="text-xl font-semibold text-foreground">
              {favoriteCount.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">Followers</p>
          </div>

          <div className="text-center p-3 rounded-xl bg-background/30">
            <Video className="w-5 h-5 text-crimson mx-auto mb-2" />
            <p className="text-xl font-semibold text-foreground">
              {livesCount.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">Lives</p>
          </div>

          <div className="text-center p-3 rounded-xl bg-background/30">
            <Calendar className="w-5 h-5 text-rose mx-auto mb-2" />
            <p className="text-xl font-semibold text-foreground">
              {memberSince || "—"}
            </p>
            <p className="text-xs text-muted-foreground">Ancienneté</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CreatorStats;
