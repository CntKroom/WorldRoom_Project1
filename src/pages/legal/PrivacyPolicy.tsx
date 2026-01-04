import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const PrivacyPolicy = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-serif text-xl font-medium">Politique de confidentialité</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 pb-24 lg:pb-8">
        <div className="prose prose-invert prose-sm sm:prose-base max-w-none">
          <p className="text-muted-foreground text-sm">Dernière mise à jour : Janvier 2026</p>

          <h2 className="text-lg font-semibold mt-8 mb-4">1. Introduction</h2>
          <p className="text-muted-foreground leading-relaxed">
            Nous attachons une grande importance à la protection de vos données personnelles. 
            Cette politique de confidentialité décrit comment nous collectons, utilisons et protégeons vos informations.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">2. Données collectées</h2>
          <p className="text-muted-foreground leading-relaxed">
            Nous collectons les données suivantes :
          </p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-2">
            <li>Informations d'identification (nom, email, photo de profil)</li>
            <li>Données de connexion et d'utilisation</li>
            <li>Préférences de contenu</li>
            <li>Historique des transactions</li>
          </ul>

          <h2 className="text-lg font-semibold mt-8 mb-4">3. Utilisation des données</h2>
          <p className="text-muted-foreground leading-relaxed">
            Vos données sont utilisées pour :
          </p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-2">
            <li>Fournir et améliorer nos services</li>
            <li>Personnaliser votre expérience</li>
            <li>Assurer la sécurité de la plateforme</li>
            <li>Communiquer avec vous concernant votre compte</li>
          </ul>

          <h2 className="text-lg font-semibold mt-8 mb-4">4. Partage des données</h2>
          <p className="text-muted-foreground leading-relaxed">
            Nous ne vendons pas vos données personnelles. Nous pouvons les partager avec des prestataires 
            de services dans le cadre du fonctionnement de la plateforme, dans le respect de la réglementation.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">5. Sécurité des données</h2>
          <p className="text-muted-foreground leading-relaxed">
            Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles appropriées 
            pour protéger vos données contre tout accès non autorisé, modification ou destruction.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">6. Vos droits</h2>
          <p className="text-muted-foreground leading-relaxed">
            Conformément au RGPD, vous disposez des droits suivants :
          </p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-2">
            <li>Droit d'accès à vos données</li>
            <li>Droit de rectification</li>
            <li>Droit à l'effacement</li>
            <li>Droit à la portabilité</li>
            <li>Droit d'opposition</li>
          </ul>

          <h2 className="text-lg font-semibold mt-8 mb-4">7. Conservation des données</h2>
          <p className="text-muted-foreground leading-relaxed">
            Vos données sont conservées pendant la durée de votre compte et jusqu'à 3 ans après 
            sa suppression pour les obligations légales.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">8. Contact</h2>
          <p className="text-muted-foreground leading-relaxed">
            Pour toute question concernant vos données personnelles, vous pouvez nous contacter 
            via les moyens indiqués dans les mentions légales.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
