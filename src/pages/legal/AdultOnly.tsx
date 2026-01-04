import { ShieldAlert, UserCheck, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import LegalPageLayout from "@/components/legal/LegalPageLayout";

const AdultOnly = () => {
  const navigate = useNavigate();

  return (
    <LegalPageLayout title="Accès réservé aux 18+" lastUpdated="Janvier 2026">
      <div className="not-prose flex justify-center mb-8">
        <div className="p-4 rounded-full bg-crimson/20">
          <ShieldAlert className="w-12 h-12 text-crimson" />
        </div>
      </div>

      <div className="not-prose text-center space-y-2 mb-8">
        <h2 className="font-serif text-2xl font-medium">Contenu réservé aux adultes</h2>
        <p className="text-muted-foreground">
          Cette plateforme est strictement réservée aux personnes majeures de 18 ans et plus.
        </p>
      </div>

      <div className="not-prose bg-crimson/10 border border-crimson/30 rounded-xl p-4 mb-8">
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

      <h3 className="text-lg font-medium flex items-center gap-2 mt-8 mb-4">
        <UserCheck className="w-5 h-5 text-crimson" />
        Vos responsabilités
      </h3>
      
      <ul className="list-disc pl-6 text-muted-foreground space-y-2">
        <li>Vous devez avoir au moins 18 ans pour créer un compte et utiliser cette plateforme.</li>
        <li>Vous êtes responsable de la véracité des informations fournies lors de votre inscription.</li>
        <li>Vous ne devez pas permettre à des mineurs d'accéder à votre compte.</li>
        <li>Tout contenu consulté ou partagé doit respecter les lois en vigueur dans votre juridiction.</li>
        <li>En cas de doute sur votre éligibilité, vous devez quitter immédiatement la plateforme.</li>
      </ul>

      <div className="not-prose bg-muted/50 rounded-xl p-4 space-y-3 mt-8">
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
    </LegalPageLayout>
  );
};

export default AdultOnly;
