import { Play, Palette, Shield, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CreatorActionsProps {
  isLive: boolean;
}

const CreatorActions = ({ isLive }: CreatorActionsProps) => {
  return (
    <section className="px-6 animate-fade-in-up">
      <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
        Actions créateur
      </h3>
      
      <div className="space-y-3">
        {/* Start Live Button */}
        <Button 
          className={`w-full py-6 text-base font-medium ${
            isLive 
              ? "bg-crimson hover:bg-crimson/90 glow-crimson" 
              : "bg-primary hover:bg-primary/90"
          }`}
        >
          <Play className="w-5 h-5 mr-2" />
          {isLive ? "Terminer le live" : "Lancer un live"}
        </Button>

        {/* Secondary Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Button 
            variant="outline" 
            className="py-5 border-border/50 bg-card/30 hover:bg-card/50"
          >
            <Palette className="w-4 h-4 mr-2" />
            Ambiances
          </Button>
          <Button 
            variant="outline" 
            className="py-5 border-border/50 bg-card/30 hover:bg-card/50"
          >
            <Calendar className="w-4 h-4 mr-2" />
            Planning
          </Button>
        </div>

        {/* Moderation Settings */}
        <Button 
          variant="ghost" 
          className="w-full py-5 text-muted-foreground hover:text-foreground"
        >
          <Shield className="w-4 h-4 mr-2" />
          Paramètres de modération
        </Button>
      </div>
    </section>
  );
};

export default CreatorActions;
