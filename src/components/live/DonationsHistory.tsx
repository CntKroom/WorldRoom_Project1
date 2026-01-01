import { useState, useEffect } from "react";
import { Fish, X, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

interface Donation {
  id: string;
  username: string;
  amount: number;
  createdAt: string;
}

interface DonationsHistoryProps {
  liveId: string;
  creatorId: string;
  liveStartedAt?: string;
  isOpen: boolean;
  onClose: () => void;
}

const DonationsHistory = ({ liveId, creatorId, liveStartedAt, isOpen, onClose }: DonationsHistoryProps) => {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    if (!isOpen || !creatorId) return;

    const fetchDonations = async () => {
      setIsLoading(true);
      
      // Build query - filter by live start time if available
      let query = supabase
        .from("koi_transactions")
        .select("id, amount, created_at, metadata")
        .eq("user_id", creatorId)
        .eq("type", "tip_received")
        .order("created_at", { ascending: false });

      // Only show donations since the live started
      if (liveStartedAt) {
        query = query.gte("created_at", liveStartedAt);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching donations:", error);
        setIsLoading(false);
        return;
      }

      if (data) {
        // For each transaction, get the sender's username
        const donationsWithUsernames = await Promise.all(
          data.map(async (tx) => {
            const fromUserId = (tx.metadata as any)?.from_user_id;
            let username = "Anonyme";
            
            if (fromUserId) {
              const { data: profile } = await supabase
                .from("profiles")
                .select("username")
                .eq("id", fromUserId)
                .single();
              
              if (profile) {
                username = profile.username;
              }
            }

            return {
              id: tx.id,
              username,
              amount: tx.amount,
              createdAt: tx.created_at,
            };
          })
        );

        setDonations(donationsWithUsernames);
        setTotalAmount(donationsWithUsernames.reduce((sum, d) => sum + d.amount, 0));
      }

      setIsLoading(false);
    };

    fetchDonations();

    // Subscribe to new donations
    const channel = supabase
      .channel(`donations-history-${creatorId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "koi_transactions",
          filter: `user_id=eq.${creatorId}`,
        },
        async (payload) => {
          const tx = payload.new as any;
          if (tx.type !== "tip_received") return;

          const fromUserId = tx.metadata?.from_user_id;
          let username = "Anonyme";

          if (fromUserId) {
            const { data: profile } = await supabase
              .from("profiles")
              .select("username")
              .eq("id", fromUserId)
              .single();

            if (profile) {
              username = profile.username;
            }
          }

          const newDonation: Donation = {
            id: tx.id,
            username,
            amount: tx.amount,
            createdAt: tx.created_at,
          };

          setDonations((prev) => [newDonation, ...prev]);
          setTotalAmount((prev) => prev + tx.amount);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isOpen, creatorId, liveStartedAt]);

  if (!isOpen) return null;

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center lg:items-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Panel */}
      <div className="relative w-full max-w-md max-h-[70vh] bg-card border border-border rounded-t-2xl lg:rounded-2xl overflow-hidden animate-slide-in-up">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/95">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-gold" />
            <h3 className="font-medium text-foreground">Historique des dons</h3>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="w-8 h-8"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Total */}
        <div className="px-4 py-3 bg-gold/10 border-b border-gold/20">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total reçu</span>
            <div className="flex items-center gap-2">
              <Fish className="w-4 h-4 text-gold" />
              <span className="font-semibold text-gold">{totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Donations list */}
        <div className="overflow-y-auto max-h-[50vh] p-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
            </div>
          ) : donations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Fish className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Aucun don reçu pour le moment</p>
            </div>
          ) : (
            <div className="space-y-2">
              {donations.map((donation) => (
                <div
                  key={donation.id}
                  className={cn(
                    "flex items-center justify-between px-3 py-2 rounded-lg",
                    "bg-background/50 border border-border/50",
                    donation.amount >= 100 && "border-gold/30 bg-gold/5",
                    donation.amount >= 50 && donation.amount < 100 && "border-gold/20"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center",
                        donation.amount >= 50
                          ? "bg-gold/20"
                          : "bg-crimson/20"
                      )}
                    >
                      <Fish
                        className={cn(
                          "w-4 h-4",
                          donation.amount >= 50 ? "text-gold" : "text-crimson"
                        )}
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {donation.username}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatTime(donation.createdAt)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "font-semibold",
                      donation.amount >= 100
                        ? "text-gold"
                        : donation.amount >= 50
                        ? "text-gold/80"
                        : "text-crimson"
                    )}
                  >
                    +{donation.amount}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DonationsHistory;
