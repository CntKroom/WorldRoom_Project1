import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export interface LegalInfo {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  country: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  postal_code: string;
  status: "individual" | "self_employed" | "company";
  tax_number: string | null;
  is_verified: boolean;
}

export interface BankInfo {
  id: string;
  account_holder_name: string;
  iban_last4: string;
  bic_swift: string;
  bank_country: string;
  is_verified: boolean;
}

export interface WithdrawalRequest {
  id: string;
  amount_credits: number;
  amount_euros: number;
  status: "pending" | "approved" | "paid" | "rejected" | "cancelled";
  rejection_reason: string | null;
  requested_at: string;
  processed_at: string | null;
  paid_at: string | null;
}

interface CreatorPayoutData {
  legalInfo: LegalInfo | null;
  bankInfo: BankInfo | null;
  withdrawals: WithdrawalRequest[];
  balance: number;
  isLoading: boolean;
}

export const useCreatorPayout = () => {
  const { user } = useAuth();
  const [data, setData] = useState<CreatorPayoutData>({
    legalInfo: null,
    bankInfo: null,
    withdrawals: [],
    balance: 0,
    isLoading: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    if (!user) return;

    try {
      // Fetch all data in parallel
      const [legalRes, bankRes, withdrawalsRes, profileRes] = await Promise.all([
        supabase
          .from("creator_legal_info")
          .select("*")
          .eq("creator_id", user.id)
          .maybeSingle(),
        supabase
          .from("creator_bank_info")
          .select("id, account_holder_name, iban_last4, bic_swift, bank_country, is_verified")
          .eq("creator_id", user.id)
          .maybeSingle(),
        supabase
          .from("withdrawal_requests")
          .select("*")
          .eq("creator_id", user.id)
          .order("requested_at", { ascending: false }),
        supabase
          .from("profiles")
          .select("koi_credits")
          .eq("id", user.id)
          .single(),
      ]);

      setData({
        legalInfo: legalRes.data as LegalInfo | null,
        bankInfo: bankRes.data as BankInfo | null,
        withdrawals: (withdrawalsRes.data || []) as WithdrawalRequest[],
        balance: profileRes.data?.koi_credits || 0,
        isLoading: false,
      });
    } catch (error) {
      console.error("Error fetching payout data:", error);
      setData((prev) => ({ ...prev, isLoading: false }));
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const saveLegalInfo = async (info: Omit<LegalInfo, "id" | "is_verified">) => {
    if (!user) return { success: false };
    setIsSubmitting(true);

    try {
      const { data: existing } = await supabase
        .from("creator_legal_info")
        .select("id")
        .eq("creator_id", user.id)
        .maybeSingle();

      if (existing) {
        // Update
        const { error } = await supabase
          .from("creator_legal_info")
          .update({
            ...info,
            is_verified: true, // Auto-verify for now (in production, this would require manual review)
            verified_at: new Date().toISOString(),
          })
          .eq("creator_id", user.id);

        if (error) throw error;
      } else {
        // Insert
        const { error } = await supabase.from("creator_legal_info").insert({
          creator_id: user.id,
          ...info,
          is_verified: true,
          verified_at: new Date().toISOString(),
        });

        if (error) throw error;
      }

      toast.success("Informations légales enregistrées");
      await fetchData();
      return { success: true };
    } catch (error: any) {
      console.error("Error saving legal info:", error);
      toast.error("Erreur lors de l'enregistrement");
      return { success: false };
    } finally {
      setIsSubmitting(false);
    }
  };

  const saveBankInfo = async (info: {
    account_holder_name: string;
    iban: string;
    bic_swift: string;
    bank_country: string;
  }) => {
    if (!user) return { success: false };
    setIsSubmitting(true);

    try {
      const ibanLast4 = info.iban.slice(-4);

      const { data: existing } = await supabase
        .from("creator_bank_info")
        .select("id")
        .eq("creator_id", user.id)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from("creator_bank_info")
          .update({
            account_holder_name: info.account_holder_name,
            iban_encrypted: info.iban, // In production, encrypt server-side
            iban_last4: ibanLast4,
            bic_swift: info.bic_swift,
            bank_country: info.bank_country,
            is_verified: true,
            verified_at: new Date().toISOString(),
          })
          .eq("creator_id", user.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from("creator_bank_info").insert({
          creator_id: user.id,
          account_holder_name: info.account_holder_name,
          iban_encrypted: info.iban,
          iban_last4: ibanLast4,
          bic_swift: info.bic_swift,
          bank_country: info.bank_country,
          is_verified: true,
          verified_at: new Date().toISOString(),
        });

        if (error) throw error;
      }

      toast.success("Informations bancaires enregistrées");
      await fetchData();
      return { success: true };
    } catch (error: any) {
      console.error("Error saving bank info:", error);
      toast.error("Erreur lors de l'enregistrement");
      return { success: false };
    } finally {
      setIsSubmitting(false);
    }
  };

  const requestWithdrawal = async (amountCredits: number) => {
    if (!user) return { success: false };
    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.rpc("request_withdrawal", {
        p_amount_credits: amountCredits,
      });

      if (error) {
        if (error.message.includes("Minimum withdrawal")) {
          toast.error("Le retrait minimum est de 50€ (5000 credits)");
        } else if (error.message.includes("Legal information")) {
          toast.error("Veuillez compléter vos informations légales");
        } else if (error.message.includes("Bank information")) {
          toast.error("Veuillez compléter vos informations bancaires");
        } else if (error.message.includes("pending withdrawal")) {
          toast.error("Vous avez déjà une demande de retrait en cours");
        } else if (error.message.includes("Insufficient balance")) {
          toast.error("Solde insuffisant");
        } else {
          toast.error("Erreur lors de la demande de retrait");
        }
        return { success: false };
      }

      toast.success("Demande de retrait envoyée !");
      await fetchData();
      return { success: true };
    } catch (error: any) {
      console.error("Error requesting withdrawal:", error);
      toast.error("Erreur lors de la demande");
      return { success: false };
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    ...data,
    isSubmitting,
    saveLegalInfo,
    saveBankInfo,
    requestWithdrawal,
    refresh: fetchData,
  };
};
