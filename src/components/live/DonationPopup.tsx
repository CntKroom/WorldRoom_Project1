import { useState, useEffect, useCallback } from "react";
import { Fish, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

interface Donation {
  id: string;
  username: string;
  amount: number;
  timestamp: number;
  priority: number; // Based on amount
}

interface DonationPopupProps {
  liveId: string;
  maxVisible?: number;
}

// Duration based on amount
const getDurationByAmount = (amount: number): number => {
  if (amount >= 100) return 8000;
  if (amount >= 50) return 6000;
  if (amount >= 20) return 5000;
  if (amount >= 10) return 4000;
  return 3000;
};

// Priority score for sorting (higher = more important)
const getPriority = (amount: number): number => {
  if (amount >= 100) return 100;
  if (amount >= 50) return 50;
  if (amount >= 20) return 20;
  if (amount >= 10) return 10;
  return 1;
};

const DonationPopup = ({ liveId, maxVisible = 5 }: DonationPopupProps) => {
  const [donations, setDonations] = useState<Donation[]>([]);

  // Remove donation after its duration
  const scheduleDonationRemoval = useCallback((donationId: string, duration: number) => {
    setTimeout(() => {
      setDonations((prev) => prev.filter((d) => d.id !== donationId));
    }, duration);
  }, []);

  // Add a new donation
  const addDonation = useCallback((
    id: string,
    username: string,
    amount: number
  ) => {
    const newDonation: Donation = {
      id,
      username,
      amount,
      timestamp: Date.now(),
      priority: getPriority(amount),
    };

    setDonations((prev) => {
      // Add the new donation
      const updated = [...prev, newDonation];
      
      // Sort by priority (descending), then by timestamp (most recent first)
      updated.sort((a, b) => {
        if (b.priority !== a.priority) return b.priority - a.priority;
        return b.timestamp - a.timestamp;
      });

      // Keep only max visible, but prioritize high value donations
      if (updated.length > maxVisible) {
        // Keep highest priority donations
        return updated.slice(0, maxVisible);
      }
      return updated;
    });

    // Schedule removal based on amount
    const duration = getDurationByAmount(amount);
    scheduleDonationRemoval(id, duration);
  }, [maxVisible, scheduleDonationRemoval]);

  // Subscribe to real-time donation transactions for this live
  useEffect(() => {
    if (!liveId) return;

    let channel: ReturnType<typeof supabase.channel> | null = null;

    // First get the creator_id for this live
    const fetchCreatorAndSubscribe = async () => {
      const { data: liveData } = await supabase
        .from("lives")
        .select("creator_id")
        .eq("id", liveId)
        .single();

      if (!liveData) return;

      const creatorId = liveData.creator_id;

      // Subscribe to all koi_transactions
      channel = supabase
        .channel(`live-donations-${liveId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "koi_transactions",
          },
          async (payload) => {
            const transaction = payload.new as {
              id: string;
              user_id: string;
              amount: number;
              type: string;
              metadata: { from_user_id?: string; creator_id?: string; tip_amount?: number } | null;
            };

            let donorUsername: string | null = null;
            let donationAmount: number = 0;

            // Handle tip_sent (from viewer perspective - they see their own tip)
            if (transaction.type === "tip_sent") {
              // Check if this tip is for this live's creator
              const tipCreatorId = transaction.metadata?.creator_id;
              if (tipCreatorId !== creatorId) return;

              // Fetch the donor's username (the sender)
              const { data: profileData } = await supabase
                .from("profiles")
                .select("username")
                .eq("id", transaction.user_id)
                .single();

              if (!profileData) return;

              donorUsername = profileData.username;
              donationAmount = transaction.metadata?.tip_amount || Math.abs(transaction.amount);
            }
            // Handle tip_received (from creator perspective)
            else if (transaction.type === "tip_received") {
              // Check if this is for the right creator
              if (transaction.user_id !== creatorId) return;

              // Get the donor's user_id from metadata
              const donorId = transaction.metadata?.from_user_id;
              if (!donorId) return;

              // Fetch the donor's username
              const { data: profileData } = await supabase
                .from("profiles")
                .select("username")
                .eq("id", donorId)
                .single();

              if (!profileData) return;

              donorUsername = profileData.username;
              donationAmount = Math.abs(transaction.amount);
            } else {
              return; // Ignore other transaction types
            }

            if (donorUsername && donationAmount > 0) {
              // Add the donation popup
              addDonation(transaction.id, donorUsername, donationAmount);
            }
          }
        )
        .subscribe();
    };

    fetchCreatorAndSubscribe();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [liveId, addDonation]);

  if (donations.length === 0) return null;

  return (
    <div className="fixed top-24 left-4 z-50 flex flex-col gap-2 pointer-events-none">
      {donations.map((donation, index) => (
        <div
          key={donation.id}
          className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-xl",
            "bg-background/90 backdrop-blur-md border",
            "animate-slide-in-left shadow-lg",
            "transition-all duration-300",
            donation.amount >= 100
              ? "border-gold/60 shadow-gold/30"
              : donation.amount >= 50
              ? "border-gold/40 shadow-gold/20"
              : donation.amount >= 20
              ? "border-crimson/40 shadow-crimson/20"
              : "border-border/50"
          )}
          style={{
            animationDelay: `${index * 50}ms`,
            opacity: 1 - (index * 0.1),
          }}
        >
          {/* Koi icon */}
          <div
            className={cn(
              "flex items-center justify-center w-10 h-10 rounded-full",
              donation.amount >= 100
                ? "bg-gradient-to-br from-gold/30 to-gold/10"
                : donation.amount >= 50
                ? "bg-gradient-to-br from-gold/20 to-crimson/10"
                : "bg-gradient-to-br from-crimson/20 to-plum/10"
            )}
          >
            <Fish
              className={cn(
                "w-5 h-5",
                donation.amount >= 50 ? "text-gold" : "text-crimson"
              )}
            />
          </div>

          {/* Content */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-medium text-foreground text-sm">
                {donation.username}
              </span>
              {donation.amount >= 50 && (
                <Sparkles className="w-3.5 h-3.5 text-gold animate-pulse" />
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>a envoyé</span>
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
                {donation.amount}
              </span>
              <span>Koi coins</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DonationPopup;
