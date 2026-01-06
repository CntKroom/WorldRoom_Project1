import { Heart, Plus, User, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

interface FavoriteCreator {
  id: string;
  creator_id: string;
  creator: {
    id: string;
    username: string;
    avatar_url: string | null;
  } | null;
}

const UserFavorites = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<FavoriteCreator[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    const fetchFavorites = async () => {
      const { data, error } = await supabase
        .from("user_favorites")
        .select(`
          id,
          creator_id,
          creator:public_profiles!user_favorites_creator_id_fkey(id, username, avatar_url)
        `)
        .eq("user_id", user.id)
        .limit(6);

      if (!error && data) {
        setFavorites(data as unknown as FavoriteCreator[]);
      }
      setIsLoading(false);
    };

    fetchFavorites();
  }, [user]);

  const handleRemoveFavorite = async (e: React.MouseEvent, favoriteId: string, creatorName: string) => {
    e.stopPropagation();
    if (!user || removingId) return;

    setRemovingId(favoriteId);
    
    const { error } = await supabase
      .from("user_favorites")
      .delete()
      .eq("id", favoriteId)
      .eq("user_id", user.id);

    if (error) {
      toast({
        title: "Erreur",
        description: "Impossible de retirer ce favori",
        variant: "destructive",
      });
    } else {
      setFavorites(prev => prev.filter(f => f.id !== favoriteId));
      toast({
        title: "Favori retiré",
        description: `${creatorName} a été retiré de vos favoris`,
      });
    }
    setRemovingId(null);
  };

  return (
    <section className="px-6 mb-6">
      <div className="bg-card/30 backdrop-blur-sm border border-border/30 rounded-2xl p-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : favorites.length === 0 ? (
          <div className="flex items-center gap-3 overflow-x-auto hide-scrollbar py-1">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full border-2 border-dashed border-rose/30 flex items-center justify-center">
                <Heart className="w-5 h-5 text-rose/50" />
              </div>
              <span className="text-[10px] text-muted-foreground mt-1">Aucun favori</span>
            </div>
            <button
              onClick={() => navigate("/")}
              className="flex-shrink-0 w-12 h-12 rounded-full border-2 border-dashed border-border/50 flex items-center justify-center hover:border-primary/50 hover:bg-primary/5 transition-colors"
            >
              <Plus className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 overflow-x-auto hide-scrollbar py-1">
            {favorites.map((fav) => (
              <div
                key={fav.id}
                className="relative flex-shrink-0 group"
              >
                <button
                  onClick={() => navigate(`/creator/${fav.creator_id}`)}
                  className="flex flex-col items-center"
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-rose/30">
                    {fav.creator?.avatar_url ? (
                      <img
                        src={fav.creator.avatar_url}
                        alt={fav.creator.username}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        <User className="w-5 h-5 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-foreground truncate max-w-[60px] mt-1">
                    {fav.creator?.username || "Créateur"}
                  </span>
                </button>
                <button
                  onClick={(e) => handleRemoveFavorite(e, fav.id, fav.creator?.username || "Créateur")}
                  disabled={removingId === fav.id}
                  className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-muted-foreground/80 rounded-full flex items-center justify-center"
                >
                  {removingId === fav.id ? (
                    <Loader2 className="w-2.5 h-2.5 text-background animate-spin" />
                  ) : (
                    <X className="w-2.5 h-2.5 text-background" />
                  )}
                </button>
              </div>
            ))}
            <button
              onClick={() => navigate("/search")}
              className="flex-shrink-0 w-12 h-12 rounded-full border-2 border-dashed border-border/50 flex items-center justify-center hover:border-primary/50 hover:bg-primary/5 transition-colors"
            >
              <Plus className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default UserFavorites;