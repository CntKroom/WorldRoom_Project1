import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BecomeCreatorCTAProps {
  onBecomeCreator: () => void;
  isLoading?: boolean;
}

const BecomeCreatorCTA = ({ onBecomeCreator, isLoading = false }: BecomeCreatorCTAProps) => {
  return (
    <section className="px-6 animate-fade-in-up">
      <div className="relative overflow-hidden bg-gradient-to-br from-plum via-primary/20 to-velvet border border-primary/20 rounded-2xl p-6">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/20 rounded-full blur-2xl" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-gold animate-pulse-soft" />
            <span className="text-sm font-medium text-gold">Nouveauté</span>
          </div>
          
          <h3 className="font-serif text-xl font-medium text-foreground mb-2">
            Devenir créateur
          </h3>
          
          <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
            Partage tes ambiances, crée ta communauté et vis des moments uniques avec ton audience.
          </p>
          
          <Button 
            onClick={onBecomeCreator}
            disabled={isLoading}
            className="w-full py-5 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Activation...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Commencer l'aventure
              </>
            )}
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BecomeCreatorCTA;
