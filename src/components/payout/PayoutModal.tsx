import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, Landmark, Wallet, History, Loader2 } from "lucide-react";
import { useCreatorPayout } from "@/hooks/useCreatorPayout";
import { LegalInfoForm } from "./LegalInfoForm";
import { BankInfoForm } from "./BankInfoForm";
import { WithdrawalForm } from "./WithdrawalForm";
import { WithdrawalHistory } from "./WithdrawalHistory";

interface PayoutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PayoutModal = ({ open, onOpenChange }: PayoutModalProps) => {
  const {
    legalInfo,
    bankInfo,
    withdrawals,
    balance,
    isLoading,
    isSubmitting,
    saveLegalInfo,
    saveBankInfo,
    requestWithdrawal,
  } = useCreatorPayout();

  const [activeTab, setActiveTab] = useState("withdrawal");

  const hasPendingWithdrawal = withdrawals.some((w) => w.status === "pending");

  // Determine which tab to show based on completion status
  const getDefaultTab = () => {
    if (!legalInfo?.is_verified) return "legal";
    if (!bankInfo?.is_verified) return "bank";
    return "withdrawal";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] p-0">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-gold" />
            Retirer mes fonds
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gold" />
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
            <TabsList className="grid grid-cols-4 mx-4">
              <TabsTrigger value="legal" className="text-xs gap-1">
                <FileText className="w-3 h-3" />
                <span className="hidden sm:inline">Légal</span>
              </TabsTrigger>
              <TabsTrigger value="bank" className="text-xs gap-1">
                <Landmark className="w-3 h-3" />
                <span className="hidden sm:inline">Banque</span>
              </TabsTrigger>
              <TabsTrigger value="withdrawal" className="text-xs gap-1">
                <Wallet className="w-3 h-3" />
                <span className="hidden sm:inline">Retrait</span>
              </TabsTrigger>
              <TabsTrigger value="history" className="text-xs gap-1">
                <History className="w-3 h-3" />
                <span className="hidden sm:inline">Historique</span>
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[60vh] p-4">
              <TabsContent value="legal" className="mt-0">
                <LegalInfoForm
                  initialData={legalInfo}
                  onSubmit={saveLegalInfo}
                  isSubmitting={isSubmitting}
                />
              </TabsContent>

              <TabsContent value="bank" className="mt-0">
                <BankInfoForm
                  initialData={bankInfo}
                  onSubmit={saveBankInfo}
                  isSubmitting={isSubmitting}
                />
              </TabsContent>

              <TabsContent value="withdrawal" className="mt-0">
                <WithdrawalForm
                  balance={balance}
                  hasLegalInfo={legalInfo?.is_verified || false}
                  hasBankInfo={bankInfo?.is_verified || false}
                  hasPendingWithdrawal={hasPendingWithdrawal}
                  onSubmit={requestWithdrawal}
                  isSubmitting={isSubmitting}
                />
              </TabsContent>

              <TabsContent value="history" className="mt-0">
                <WithdrawalHistory withdrawals={withdrawals} />
              </TabsContent>
            </ScrollArea>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
};
