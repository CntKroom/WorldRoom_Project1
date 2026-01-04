import LegalPageLayout from "@/components/legal/LegalPageLayout";

const CookiesPolicy = () => {
  return (
    <LegalPageLayout title="Politique de cookies" lastUpdated="Janvier 2026">
      <h2 className="text-lg font-semibold mt-8 mb-4">1. Qu'est-ce qu'un cookie ?</h2>
      <p className="text-muted-foreground leading-relaxed">
        Un cookie est un petit fichier texte stocké sur votre appareil lorsque vous visitez un site web. 
        Les cookies permettent au site de mémoriser vos actions et préférences sur une période donnée.
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-4">2. Types de cookies utilisés</h2>
      
      <h3 className="text-base font-medium mt-6 mb-3">Cookies essentiels</h3>
      <p className="text-muted-foreground leading-relaxed">
        Ces cookies sont nécessaires au fonctionnement de la plateforme. Ils permettent notamment 
        la connexion à votre compte et la navigation sécurisée.
      </p>

      <h3 className="text-base font-medium mt-6 mb-3">Cookies de performance</h3>
      <p className="text-muted-foreground leading-relaxed">
        Ces cookies nous aident à comprendre comment les visiteurs interagissent avec la plateforme 
        en collectant des informations anonymes.
      </p>

      <h3 className="text-base font-medium mt-6 mb-3">Cookies de fonctionnalité</h3>
      <p className="text-muted-foreground leading-relaxed">
        Ces cookies permettent de mémoriser vos préférences (langue, préférences de contenu) 
        pour personnaliser votre expérience.
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-4">3. Gestion des cookies</h2>
      <p className="text-muted-foreground leading-relaxed">
        Vous pouvez gérer vos préférences de cookies à tout moment via les paramètres de votre navigateur. 
        Notez que la désactivation de certains cookies peut affecter le fonctionnement de la plateforme.
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-4">4. Cookies tiers</h2>
      <p className="text-muted-foreground leading-relaxed">
        Nous pouvons utiliser des services tiers qui déposent leurs propres cookies. 
        Ces services sont soumis à leurs propres politiques de confidentialité.
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-4">5. Durée de conservation</h2>
      <p className="text-muted-foreground leading-relaxed">
        Les cookies essentiels sont conservés pendant la durée de votre session. 
        Les autres cookies sont conservés pour une durée maximale de 13 mois conformément à la réglementation.
      </p>

      <h2 className="text-lg font-semibold mt-8 mb-4">6. Mise à jour de la politique</h2>
      <p className="text-muted-foreground leading-relaxed">
        Cette politique de cookies peut être mise à jour. 
        Nous vous encourageons à la consulter régulièrement.
      </p>
    </LegalPageLayout>
  );
};

export default CookiesPolicy;
