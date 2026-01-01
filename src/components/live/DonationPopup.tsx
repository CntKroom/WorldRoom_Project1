import { useState, useEffect, useCallback } from "react";
import { Fish } from "lucide-react";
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

  // Subscribe to real-time donation events for this live
  useEffect(() => {
    if (!liveId) return;

    let channel: ReturnType<typeof supabase.channel> | null = null;
    let creatorId: string | null = null;

    // First get the creator_id for this live
    const fetchCreatorAndSubscribe = async () => {
      const { data: liveData } = await supabase
        .from("lives")
        .select("creator_id")
        .eq("id", liveId)
        .single();

      if (!liveData) return;

      creatorId = liveData.creator_id;

      // Subscribe to donation_events for this creator
      channel = supabase
        .channel(`live-donation-events-${liveId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "donation_events",
          },
          async (payload) => {
            const event = payload.new as {
              id: string;
              transaction_id: string;
              creator_id: string;
              donor_id: string;
              amount: number;
              created_at: string;
            };

            // Only process events for this creator
            if (event.creator_id !== creatorId) return;

            // Fetch the donor's username
            const { data: profileData } = await supabase
              .from("profiles")
              .select("username")
              .eq("id", event.donor_id)
              .single();

            if (!profileData) return;

            // Add the donation popup
            addDonation(event.id, profileData.username, event.amount);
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
    <div className="fixed top-24 left-4 lg:top-2 lg:left-[calc(50%-240px+8px)] z-50 flex flex-col gap-1.5 pointer-events-none">
      {donations.map((donation, index) => (
        <div
          key={donation.id}
          className={cn(
            "flex items-center gap-2 px-2.5 py-1.5 rounded-full",
            "bg-background/70 backdrop-blur-sm",
            "animate-slide-in-left",
            "transition-all duration-300",
            donation.amount >= 50 && "ring-1 ring-gold/40"
          )}
          style={{
            animationDelay: `${index * 50}ms`,
            opacity: 1 - (index * 0.15),
          }}
        >
          <Fish
            className={cn(
              "w-3.5 h-3.5 shrink-0",
              donation.amount >= 50 ? "text-gold" : "text-crimson"
            )}
          />
          <span className="text-[11px] text-foreground/90 truncate max-w-[100px]">
            {donation.username}
          </span>
          <span
            className={cn(
              "text-[11px] font-semibold",
              donation.amount >= 50 ? "text-gold" : "text-crimson"
            )}
          >
            +{donation.amount}
          </span>
        </div>
      ))}
    </div>
  );
};

export default DonationPopup;
