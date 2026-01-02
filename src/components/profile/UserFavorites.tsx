import { Heart, Plus, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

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

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    const fetchFavorites = async () => {
      // Use public_profiles view to avoid RLS issues with profiles table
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

  return (
    <section className="px-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Mes Favoris
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/search")}
          className="text-xs text-primary hover:text-primary/80"
        >
          Voir tout
        </Button>
      </div>

      <div className="bg-card/30 backdrop-blur-sm border border-border/30 rounded-2xl p-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-6">
            <div className="w-14 h-14 rounded-full bg-rose/10 flex items-center justify-center mx-auto mb-3">
              <Heart className="w-7 h-7 text-rose" />
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Aucun créateur favori
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate("/")}
              className="border-primary/30 text-primary hover:bg-primary/10"
            >
              <Plus className="w-4 h-4 mr-2" />
              Découvrir des créateurs
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-3 mb-3">
              {favorites.map((fav) => (
                <button
                  key={fav.id}
                  onClick={() => navigate(`/profile/${fav.creator_id}`)}
                  className="flex flex-col items-center p-2 rounded-xl hover:bg-card/50 transition-colors"
                >
                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-rose/30 mb-2">
                    {fav.creator?.avatar_url ? (
                      <img
                        src={fav.creator.avatar_url}
                        alt={fav.creator.username}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        <User className="w-6 h-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-foreground truncate max-w-full">
                    {fav.creator?.username || "Créateur"}
                  </span>
                </button>
              ))}
            </div>
            {favorites.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/search")}
                className="w-full text-xs text-muted-foreground hover:text-foreground"
              >
                <Plus className="w-4 h-4 mr-2" />
                Ajouter un créateur
              </Button>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default UserFavorites;