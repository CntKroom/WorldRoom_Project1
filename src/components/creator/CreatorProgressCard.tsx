/**
 * Creator Progress Card Component
 * Displays creator level progression and Koi Credits wallet
 */

import { useState } from "react";
import { Coins, TrendingUp, Wallet, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { CreatorLevelBadge } from "./CreatorLevelBadge";
import { PayoutModal } from "@/components/payout";
import type { CreatorProgression } from "@/lib/creatorLevels";

interface CreatorProgressCardProps {
  progression: CreatorProgression;
  koiCredits?: number;
  className?: string;
}

export function CreatorProgressCard({ progression, koiCredits = 0, className }: CreatorProgressCardProps) {
  const { currentTier, nextTier, totalCoinsReceived, progressToNext, coinsToNextTier, isMaxTier } = progression;
  const [showPayoutModal, setShowPayoutModal] = useState(false);

  // Convert credits to euros (1 credit = 0.05€, so 20 credits = 1€)
  const creditsInEuros = koiCredits * 0.05;

  return (
    <>
      <Card className={cn("border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden", className)}>
        <CardHeader className="pb-3">
        <CardTitle className="font-serif text-lg flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-gold" />
            Portefeuille & Progression
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Koi Credits Wallet */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-gold/20 via-gold/10 to-transparent border border-gold/30">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
                <Wallet className="w-6 h-6 text-gold" />
              </div>
              <div className="flex-1">
                <p className="text-2xl font-bold text-foreground">
                  {koiCredits.toLocaleString("fr-FR")}
                </p>
                <p className="text-sm text-gold">
                  Koi Credits <span className="text-muted-foreground">≈ {creditsInEuros.toFixed(2)} €</span>
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between mt-3">
              <p className="text-xs text-muted-foreground">
                Crédits gagnés grâce aux dons
              </p>
              <Button
                size="sm"
                onClick={() => setShowPayoutModal(true)}
                className="bg-gold hover:bg-gold-bright text-accent-foreground text-xs h-8"
              >
                <ArrowUpRight className="w-3 h-3 mr-1" />
                Retirer
              </Button>
            </div>
          </div>

        <Separator className="bg-border/30" />

        {/* Current Tier */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CreatorLevelBadge tier={currentTier.tier} level={currentTier} size="lg" />
            <span className="text-sm text-muted-foreground">Rang actuel</span>
          </div>
        </div>

        {/* Total Coins Received (cumulative for level calculation) */}
        <div className="flex items-center gap-2 p-3 rounded-lg bg-background/30">
          <Coins className="w-5 h-5 text-gold" />
          <div>
            <p className="text-lg font-semibold text-foreground">
              {totalCoinsReceived.toLocaleString("fr-FR")}
            </p>
            <p className="text-xs text-muted-foreground">Total cumulé (pour le niveau)</p>
          </div>
        </div>

        {/* Progress to Next Tier */}
        {!isMaxTier && nextTier ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progression vers</span>
              <CreatorLevelBadge tier={nextTier.tier} level={nextTier} size="sm" />
            </div>
            <Progress 
              value={progressToNext} 
              className={cn(
                "h-2",
                nextTier.tier === "silver" && "[&>div]:bg-slate-300",
                nextTier.tier === "gold" && "[&>div]:bg-gold",
                nextTier.tier === "diamond" && "[&>div]:bg-cyan-300"
              )}
            />
            <p className="text-xs text-muted-foreground text-center">
              Encore <span className="font-semibold text-foreground">{coinsToNextTier.toLocaleString("fr-FR")}</span> Koi Coins pour atteindre {nextTier.nameFr}
            </p>
          </div>
        ) : (
          <div className="text-center py-2">
            <p className={cn("text-sm font-medium", currentTier.color, currentTier.textGlow)}>
              ✨ Niveau maximum atteint !
            </p>
          </div>
        )}
        </CardContent>
      </Card>

      <PayoutModal open={showPayoutModal} onOpenChange={setShowPayoutModal} />
    </>
  );
}

export default CreatorProgressCard;
