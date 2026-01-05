import { useState, useEffect } from "react";
import { CreditCard, ChevronRight, Crown, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface Subscription {
  id: string;
  creator_id: string;
  started_at: string;
  is_active: boolean;
  creator?: {
    username: string;
    avatar_url: string | null;
  };
}

const UserSubscriptions = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSubscriptions = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("creator_subscriptions")
        .select("id, creator_id, started_at, is_active")
        .eq("subscriber_id", user.id)
        .eq("is_active", true);

      if (error) {
        console.error("Error fetching subscriptions:", error);
        setIsLoading(false);
        return;
      }

      // Fetch creator profiles for each subscription
      if (data && data.length > 0) {
        const creatorIds = data.map(sub => sub.creator_id);
        const { data: profiles } = await supabase
          .from("public_profiles")
          .select("id, username, avatar_url")
          .in("id", creatorIds);

        const subscriptionsWithCreators = data.map(sub => ({
          ...sub,
          creator: profiles?.find(p => p.id === sub.creator_id) || undefined
        }));

        setSubscriptions(subscriptionsWithCreators);
      } else {
        setSubscriptions([]);
      }

      setIsLoading(false);
    };

    fetchSubscriptions();

    // Subscribe to changes
    const channel = supabase
      .channel(`user-subscriptions-${user?.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "creator_subscriptions",
          filter: `subscriber_id=eq.${user?.id}`,
        },
        () => {
          fetchSubscriptions();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleCreatorClick = (creatorId: string) => {
    navigate(`/creator/${creatorId}`);
  };

  return (
    <section className="px-6 mb-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
        Mes Abonnements
      </h3>

      <div className="bg-card/30 backdrop-blur-sm border border-border/30 rounded-xl">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="py-6 px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-3">
              <Crown className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">Aucun abonnement actif</p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              Abonnez-vous à des créateurs pour accéder à leur contenu exclusif
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border/30">
            {subscriptions.map((subscription) => (
              <button
                key={subscription.id}
                onClick={() => handleCreatorClick(subscription.creator_id)}
                className="w-full flex items-center justify-between py-4 px-4 hover:bg-card/50 transition-colors first:rounded-t-xl last:rounded-b-xl"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10 border-2 border-primary/20">
                    <AvatarImage src={subscription.creator?.avatar_url || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {subscription.creator?.username?.charAt(0).toUpperCase() || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-left">
                    <p className="text-sm font-medium text-foreground">
                      {subscription.creator?.username || "Créateur"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Abonné depuis le {new Date(subscription.started_at).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "short",
                        year: "numeric"
                      })}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default UserSubscriptions;
