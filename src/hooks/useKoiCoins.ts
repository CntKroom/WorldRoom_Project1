import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Json } from "@/integrations/supabase/types";

interface TransactionResult {
  success: boolean;
  newBalance?: number;
  transactionId?: string;
  error?: string;
}

// Minimum delay between coin transactions (ms) to prevent spam
const TRANSACTION_COOLDOWN_MS = 500;

export const useKoiCoins = () => {
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastTransactionTime, setLastTransactionTime] = useState(0);

  /**
   * Add coins to user balance (for purchases)
   * Uses secure server-side function to prevent manipulation
   */
  const addCoins = useCallback(async (
    amount: number,
    metadata?: Json
  ): Promise<TransactionResult> => {
    if (!user) {
      return { success: false, error: "Utilisateur non connecté" };
    }

    if (amount <= 0) {
      return { success: false, error: "Le montant doit être positif" };
    }

    setIsProcessing(true);

    try {
      const { data, error } = await supabase.rpc("add_koi_coins", {
        p_user_id: user.id,
        p_amount: amount,
        p_type: "purchase",
        p_metadata: metadata || {},
      });

      if (error) {
        console.error("Add coins error:", error);
        return { 
          success: false, 
          error: error.message || "Échec de la transaction" 
        };
      }

      const result = data?.[0];
      return {
        success: true,
        newBalance: result?.new_balance,
        transactionId: result?.transaction_id,
      };
    } catch (err) {
      console.error("Add coins exception:", err);
      return { 
        success: false, 
        error: "Une erreur inattendue s'est produite" 
      };
    } finally {
      setIsProcessing(false);
    }
  }, [user]);

  /**
   * Spend coins from user balance (for tips, donations)
   * Uses secure server-side function with balance validation
   */
  const spendCoins = useCallback(async (
    amount: number,
    type: "tip_sent" | "tip_received" = "tip_sent",
    metadata?: Json
  ): Promise<TransactionResult> => {
    if (!user) {
      return { success: false, error: "Utilisateur non connecté" };
    }

    if (amount <= 0) {
      return { success: false, error: "Le montant doit être positif" };
    }

    // Rate limiting: prevent rapid-fire transactions
    const now = Date.now();
    if (now - lastTransactionTime < TRANSACTION_COOLDOWN_MS) {
      return { success: false, error: "Veuillez patienter avant d'envoyer un autre don" };
    }

    setIsProcessing(true);
    setLastTransactionTime(now);

    try {
      const { data, error } = await supabase.rpc("spend_koi_coins", {
        p_user_id: user.id,
        p_amount: amount,
        p_type: type,
        p_metadata: metadata || {},
      });

      if (error) {
        // Handle specific error cases with user-friendly messages
        if (error.message?.includes("Insufficient balance")) {
          return { success: false, error: "Solde insuffisant" };
        }
        console.error("Spend coins error:", error);
        return { 
          success: false, 
          error: error.message || "Échec de la transaction" 
        };
      }

      const result = data?.[0];
      return {
        success: true,
        newBalance: result?.new_balance,
        transactionId: result?.transaction_id,
      };
    } catch (err) {
      console.error("Spend coins exception:", err);
      return { 
        success: false, 
        error: "Une erreur inattendue s'est produite" 
      };
    } finally {
      setIsProcessing(false);
    }
  }, [user, lastTransactionTime]);

  return {
    addCoins,
    spendCoins,
    isProcessing,
  };
};
