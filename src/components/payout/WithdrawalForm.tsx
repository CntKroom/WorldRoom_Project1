import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, ArrowRight, AlertCircle } from "lucide-react";

interface WithdrawalFormProps {
  balance: number;
  hasLegalInfo: boolean;
  hasBankInfo: boolean;
  hasPendingWithdrawal: boolean;
  onSubmit: (amountCredits: number) => Promise<{ success: boolean }>;
  isSubmitting: boolean;
}

const MIN_WITHDRAWAL_CREDITS = 1000; // 50€ (1000 * 0.05 = 50€)
const CREDITS_TO_EURO = 20; // 20 credits = 1€ (1 credit = 0.05€)

export const WithdrawalForm = ({
  balance,
  hasLegalInfo,
  hasBankInfo,
  hasPendingWithdrawal,
  onSubmit,
  isSubmitting,
}: WithdrawalFormProps) => {
  const [amount, setAmount] = useState("");

  const creditsAmount = parseInt(amount) || 0;
  const eurosAmount = creditsAmount / CREDITS_TO_EURO;
  const balanceInEuros = balance / CREDITS_TO_EURO;
  const minInEuros = MIN_WITHDRAWAL_CREDITS / CREDITS_TO_EURO;

  const canWithdraw =
    hasLegalInfo &&
    hasBankInfo &&
    !hasPendingWithdrawal &&
    creditsAmount >= MIN_WITHDRAWAL_CREDITS &&
    creditsAmount <= balance;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWithdraw) return;

    const result = await onSubmit(creditsAmount);
    if (result.success) {
      setAmount("");
    }
  };

  const handleMaxClick = () => {
    setAmount(balance.toString());
  };

  return (
    <Card className="border-gold/20 bg-card/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Wallet className="w-4 h-4 text-gold" />
          Demander un retrait
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Balance display */}
          <div className="bg-background/50 rounded-lg p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">Solde disponible</p>
            <p className="text-2xl font-bold text-gold">{balance.toLocaleString("fr-FR")}</p>
            <p className="text-sm text-muted-foreground">
              Koi Credits ≈ {balanceInEuros.toFixed(2)} €
            </p>
          </div>

          {/* Warning messages */}
          {!hasLegalInfo && (
            <div className="flex items-start gap-2 text-amber-500 text-xs bg-amber-500/10 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Complétez vos informations légales pour retirer vos fonds.</span>
            </div>
          )}
          {hasLegalInfo && !hasBankInfo && (
            <div className="flex items-start gap-2 text-amber-500 text-xs bg-amber-500/10 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Complétez vos informations bancaires pour retirer vos fonds.</span>
            </div>
          )}
          {hasPendingWithdrawal && (
            <div className="flex items-start gap-2 text-blue-500 text-xs bg-blue-500/10 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Vous avez déjà une demande de retrait en cours de traitement.</span>
            </div>
          )}

          {/* Withdrawal form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Montant à retirer (Koi Credits)</Label>
                <button
                  type="button"
                  onClick={handleMaxClick}
                  className="text-xs text-gold hover:text-gold-bright"
                >
                  Max
                </button>
              </div>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Minimum ${MIN_WITHDRAWAL_CREDITS}`}
                min={MIN_WITHDRAWAL_CREDITS}
                max={balance}
                className="h-10 text-lg"
                disabled={!hasLegalInfo || !hasBankInfo || hasPendingWithdrawal}
              />
              {creditsAmount > 0 && (
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Équivalent</span>
                  <span className="flex items-center gap-1">
                    {creditsAmount.toLocaleString("fr-FR")} credits
                    <ArrowRight className="w-3 h-3" />
                    <span className="font-medium text-foreground">{eurosAmount.toFixed(2)} €</span>
                  </span>
                </div>
              )}
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <p>• Retrait minimum : {minInEuros.toFixed(0)} € ({MIN_WITHDRAWAL_CREDITS.toLocaleString("fr-FR")} credits)</p>
              <p>• Délai de traitement : 3-5 jours ouvrés</p>
              <p>• Le montant sera déduit immédiatement de votre solde</p>
            </div>

            <Button
              type="submit"
              className="w-full bg-gold hover:bg-gold-bright text-accent-foreground"
              disabled={!canWithdraw || isSubmitting}
            >
              {isSubmitting ? "Traitement..." : "Confirmer le retrait"}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
};
