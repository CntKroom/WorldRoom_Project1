import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Shield, Smartphone, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const TwoFactorSection = () => {
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle2FA = async () => {
    setIsLoading(true);
    
    // Simulate API call - Supabase MFA requires additional setup
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (is2FAEnabled) {
      setIs2FAEnabled(false);
      toast({
        title: "2FA désactivé",
        description: "L'authentification à deux facteurs a été désactivée.",
      });
    } else {
      toast({
        title: "Fonctionnalité bientôt disponible",
        description: "L'authentification à deux facteurs sera disponible prochainement.",
      });
    }
    
    setIsLoading(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-4 p-4 bg-card/30 rounded-xl">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <Shield className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-medium text-foreground">Authentification à deux facteurs</h4>
            <span className={`text-xs px-2 py-0.5 rounded-full ${is2FAEnabled ? "bg-green-500/10 text-green-500" : "bg-muted text-muted-foreground"}`}>
              {is2FAEnabled ? "Activé" : "Désactivé"}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Ajoutez une couche de sécurité supplémentaire à votre compte en exigeant un code de vérification lors de la connexion.
          </p>
          <Button
            variant={is2FAEnabled ? "outline" : "default"}
            size="sm"
            onClick={handleToggle2FA}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Smartphone className="w-4 h-4 mr-2" />
            )}
            {is2FAEnabled ? "Désactiver le 2FA" : "Activer le 2FA"}
          </Button>
        </div>
      </div>

      <div className="text-xs text-muted-foreground p-3 bg-muted/20 rounded-lg">
        <p className="font-medium mb-1">Le 2FA protège votre compte contre :</p>
        <ul className="space-y-0.5">
          <li>• Les accès non autorisés même si votre mot de passe est compromis</li>
          <li>• Les tentatives de phishing et d'usurpation d'identité</li>
          <li>• Les connexions depuis des appareils inconnus</li>
        </ul>
      </div>
    </div>
  );
};

export default TwoFactorSection;
