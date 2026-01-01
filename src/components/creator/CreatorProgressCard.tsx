/**
 * Creator Progress Card Component
 * Displays creator level progression in dashboard
 */

import { Coins, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { CreatorLevelBadge } from "./CreatorLevelBadge";
import type { CreatorProgression } from "@/lib/creatorLevels";

interface CreatorProgressCardProps {
  progression: CreatorProgression;
  className?: string;
}

export function CreatorProgressCard({ progression, className }: CreatorProgressCardProps) {
  const { currentTier, nextTier, totalCoinsReceived, progressToNext, coinsToNextTier, isMaxTier } = progression;

  return (
    <Card className={cn("border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="font-serif text-lg flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-gold" />
          Niveau créateur
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Tier */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CreatorLevelBadge tier={currentTier.tier} level={currentTier} size="lg" />
            <span className="text-sm text-muted-foreground">Niveau actuel</span>
          </div>
        </div>

        {/* Total Coins Received */}
        <div className="flex items-center gap-2 p-3 rounded-lg bg-background/30">
          <Coins className="w-5 h-5 text-gold" />
          <div>
            <p className="text-lg font-semibold text-foreground">
              {totalCoinsReceived.toLocaleString("fr-FR")}
            </p>
            <p className="text-xs text-muted-foreground">Koi Coins reçus</p>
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
  );
}

export default CreatorProgressCard;
