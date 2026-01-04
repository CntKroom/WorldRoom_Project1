import { ArrowLeft, ShieldAlert, UserCheck, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const AdultOnly = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center gap-4 px-4 py-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-serif text-xl font-medium">Accès réservé aux 18+</h1>
        </div>
      </div>

      <div className="p-6 space-y-8 max-w-2xl mx-auto">
        <div className="flex justify-center">
          <div className="p-4 rounded-full bg-crimson/20">
            <ShieldAlert className="w-12 h-12 text-crimson" />
          </div>
        </div>

        <div className="text-center space-y-2">
          <h2 className="font-serif text-2xl font-medium">Contenu réservé aux adultes</h2>
          <p className="text-muted-foreground">
            Cette plateforme est strictement réservée aux personnes majeures de 18 ans et plus.
          </p>
        </div>

        <div className="bg-crimson/10 border border-crimson/30 rounded-xl p-4">
          <div className="flex gap-3">
            <AlertTriangle className="w-5 h-5 text-crimson shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-crimson">Avertissement important</h3>
              <p className="text-sm text-muted-foreground mt-1">
                L'accès à cette application est interdit aux mineurs. En utilisant nos services, 
                vous certifiez avoir l'âge légal requis dans votre pays de résidence.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-medium text-lg flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-crimson" />
            Vos responsabilités
          </h3>
          
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-2">
              <span className="text-crimson">•</span>
              <span>Vous devez avoir au moins 18 ans pour créer un compte et utiliser cette plateforme.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-crimson">•</span>
              <span>Vous êtes responsable de la véracité des informations fournies lors de votre inscription.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-crimson">•</span>
              <span>Vous ne devez pas permettre à des mineurs d'accéder à votre compte.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-crimson">•</span>
              <span>Tout contenu consulté ou partagé doit respecter les lois en vigueur dans votre juridiction.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-crimson">•</span>
              <span>En cas de doute sur votre éligibilité, vous devez quitter immédiatement la plateforme.</span>
            </li>
          </ul>
        </div>

        <div className="bg-muted/50 rounded-xl p-4 space-y-3">
          <h3 className="font-medium">Documents associés</h3>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/legal/terms")}
              className="text-xs"
            >
              Conditions d'utilisation
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/legal/community")}
              className="text-xs"
            >
              Règles de la communauté
            </Button>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Dernière mise à jour : Janvier 2026
        </p>
      </div>
    </div>
  );
};

export default AdultOnly;
