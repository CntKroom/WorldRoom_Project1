import { useState, useEffect } from "react";
import { Crown, ChevronRight, Loader2, Calendar, AlertCircle, XCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { formatLocalDate, isExpired } from "@/lib/timezone";

interface Subscription {
  id: string;
  creator_id: string;
  started_at: string;
  expires_at: string | null;
  status: string;
  cancelled_at: string | null;
  is_active: boolean;
  creator?: {
    username: string;
    avatar_url: string | null;
  };
}

const UserSubscriptions = ({ embedded = false }: { embedded?: boolean }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchSubscriptions = async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("creator_subscriptions")
      .select("id, creator_id, started_at, expires_at, status, cancelled_at, is_active")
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

  useEffect(() => {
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

  const handleCancelSubscription = async () => {
    if (!cancellingId) return;

    setIsCancelling(true);
    try {
      const subscription = subscriptions.find(s => s.id === cancellingId);
      if (!subscription) return;

      const { data, error } = await supabase
        .rpc("cancel_subscription", { p_creator_id: subscription.creator_id });

      if (error) throw error;

      toast({
        title: "Abonnement résilié",
        description: "Votre abonnement reste actif jusqu'à la fin de la période en cours",
      });

      fetchSubscriptions();
    } catch (error) {
      console.error("Error cancelling subscription:", error);
      toast({
        title: "Erreur",
        description: "Impossible de résilier l'abonnement",
        variant: "destructive",
      });
    } finally {
      setIsCancelling(false);
      setCancellingId(null);
    }
  };

  const getStatusBadge = (subscription: Subscription) => {
    if (subscription.status === "cancelled") {
      return (
        <Badge variant="outline" className="text-amber-500 border-amber-500/50 text-xs">
          Résilié
        </Badge>
      );
    }
    if (subscription.expires_at && isExpired(subscription.expires_at)) {
      return (
        <Badge variant="outline" className="text-destructive border-destructive/50 text-xs">
          Expiré
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="text-green-500 border-green-500/50 text-xs">
        Actif
      </Badge>
    );
  };

  if (embedded) {
    return (
      <>
        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="py-4 text-center">
            <div className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-2">
              <Crown className="w-5 h-5 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">Aucun abonnement actif</p>
          </div>
        ) : (
          <div className="divide-y divide-border/30">
            {subscriptions.map((subscription) => (
              <div key={subscription.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => handleCreatorClick(subscription.creator_id)}
                    className="flex items-center gap-3 flex-1 text-left hover:opacity-80 transition-opacity"
                  >
                    <Avatar className="w-8 h-8 border border-primary/20">
                      <AvatarImage src={subscription.creator?.avatar_url || undefined} />
                      <AvatarFallback className="bg-primary/10 text-primary text-xs">
                        {subscription.creator?.username?.charAt(0).toUpperCase() || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground">
                          {subscription.creator?.username || "Créateur"}
                        </p>
                        {getStatusBadge(subscription)}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                        <Calendar className="w-3 h-3" />
                        {subscription.expires_at ? (
                          subscription.status === "cancelled" ? (
                            <span>Accès jusqu'au {formatLocalDate(subscription.expires_at, "d MMM yyyy")}</span>
                          ) : (
                            <span>Renouvellement le {formatLocalDate(subscription.expires_at, "d MMM yyyy")}</span>
                          )
                        ) : (
                          <span>Depuis le {formatLocalDate(subscription.started_at, "d MMM yyyy")}</span>
                        )}
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-2">
                    {subscription.status !== "cancelled" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCancellingId(subscription.id)}
                        className="text-muted-foreground hover:text-destructive h-8 w-8 p-0"
                      >
                        <XCircle className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Cancel Confirmation Dialog */}
        <AlertDialog open={!!cancellingId} onOpenChange={() => setCancellingId(null)}>
          <AlertDialogContent className="bg-card border-border">
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Résilier l'abonnement ?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Votre abonnement restera actif jusqu'à la fin de la période en cours.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isCancelling}>Annuler</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleCancelSubscription}
                disabled={isCancelling}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isCancelling ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Résilier
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    );
  }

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
              <div
                key={subscription.id}
                className="py-4 px-4 first:rounded-t-xl last:rounded-b-xl"
              >
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => handleCreatorClick(subscription.creator_id)}
                    className="flex items-center gap-3 flex-1 text-left hover:opacity-80 transition-opacity"
                  >
                    <Avatar className="w-10 h-10 border-2 border-primary/20">
                      <AvatarImage src={subscription.creator?.avatar_url || undefined} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {subscription.creator?.username?.charAt(0).toUpperCase() || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground">
                          {subscription.creator?.username || "Créateur"}
                        </p>
                        {getStatusBadge(subscription)}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                        <Calendar className="w-3 h-3" />
                        {subscription.expires_at ? (
                          subscription.status === "cancelled" ? (
                            <span>Accès jusqu'au {formatLocalDate(subscription.expires_at, "d MMM yyyy")}</span>
                          ) : (
                            <span>Renouvellement le {formatLocalDate(subscription.expires_at, "d MMM yyyy")}</span>
                          )
                        ) : (
                          <span>Depuis le {formatLocalDate(subscription.started_at, "d MMM yyyy")}</span>
                        )}
                      </div>
                    </div>
                  </button>
                  
                  <div className="flex items-center gap-2">
                    {subscription.status !== "cancelled" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCancellingId(subscription.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <XCircle className="w-4 h-4" />
                      </Button>
                    )}
                    <ChevronRight 
                      className="w-5 h-5 text-muted-foreground cursor-pointer hover:text-foreground"
                      onClick={() => handleCreatorClick(subscription.creator_id)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cancel Confirmation Dialog */}
      <AlertDialog open={!!cancellingId} onOpenChange={() => setCancellingId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              Résilier l'abonnement ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Votre abonnement restera actif jusqu'à la fin de la période en cours. 
              Vous conserverez l'accès au contenu exclusif jusqu'à cette date.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isCancelling}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelSubscription}
              disabled={isCancelling}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isCancelling ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Résilier
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};

export default UserSubscriptions;
