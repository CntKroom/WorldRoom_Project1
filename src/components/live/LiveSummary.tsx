import { Clock, Users, Coins, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LiveStats } from "@/hooks/useLive";

interface LiveSummaryProps {
  stats: LiveStats;
  onClose: () => void;
}

const LiveSummary = ({ stats, onClose }: LiveSummaryProps) => {
  // Format duration as HH:MM:SS
  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs}h ${mins}min ${secs}s`;
    }
    if (mins > 0) {
      return `${mins}min ${secs}s`;
    }
    return `${secs}s`;
  };

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="text-center pb-2">
        <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-500" />
        </div>
        <CardTitle className="font-serif text-xl">Live terminé !</CardTitle>
        <p className="text-sm text-muted-foreground">
          Voici le résumé de votre session
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 rounded-lg bg-background/30">
            <Clock className="w-6 h-6 text-crimson mx-auto mb-2" />
            <p className="text-xl font-semibold text-foreground">
              {formatDuration(stats.duration)}
            </p>
            <p className="text-xs text-muted-foreground">Durée</p>
          </div>

          <div className="text-center p-4 rounded-lg bg-background/30">
            <Users className="w-6 h-6 text-gold mx-auto mb-2" />
            <p className="text-xl font-semibold text-foreground">
              {stats.viewers}
            </p>
            <p className="text-xs text-muted-foreground">Spectateurs max</p>
          </div>

          <div className="text-center p-4 rounded-lg bg-background/30">
            <Coins className="w-6 h-6 text-gold mx-auto mb-2" />
            <p className="text-xl font-semibold text-foreground">
              {stats.coins}
            </p>
            <p className="text-xs text-muted-foreground">Koi Credits</p>
          </div>
        </div>

        <Button
          onClick={onClose}
          size="lg"
          className="w-full bg-gradient-to-r from-crimson to-crimson-glow hover:from-crimson-glow hover:to-crimson text-foreground"
        >
          Retour au tableau de bord
        </Button>
      </CardContent>
    </Card>
  );
};

export default LiveSummary;
