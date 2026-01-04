import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const TermsOfUse = () => {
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
          <h1 className="font-serif text-xl font-medium">Conditions Générales d'Utilisation</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 pb-24 lg:pb-8">
        <div className="prose prose-invert prose-sm sm:prose-base max-w-none">
          <p className="text-muted-foreground text-sm">Dernière mise à jour : Janvier 2026</p>

          <h2 className="text-lg font-semibold mt-8 mb-4">1. Objet</h2>
          <p className="text-muted-foreground leading-relaxed">
            Les présentes Conditions Générales d'Utilisation (ci-après "CGU") ont pour objet de définir 
            les modalités et conditions d'utilisation des services proposés sur la plateforme, 
            ainsi que de définir les droits et obligations des parties dans ce cadre.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">2. Acceptation des CGU</h2>
          <p className="text-muted-foreground leading-relaxed">
            L'utilisation de la plateforme implique l'acceptation pleine et entière des présentes CGU. 
            En vous inscrivant ou en utilisant nos services, vous reconnaissez avoir pris connaissance 
            de ces conditions et les accepter sans réserve.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">3. Inscription et compte utilisateur</h2>
          <p className="text-muted-foreground leading-relaxed">
            Pour accéder à certaines fonctionnalités de la plateforme, vous devez créer un compte utilisateur. 
            Vous vous engagez à fournir des informations exactes et à les maintenir à jour. 
            Vous êtes responsable de la confidentialité de vos identifiants de connexion.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">4. Services proposés</h2>
          <p className="text-muted-foreground leading-relaxed">
            La plateforme propose des services de diffusion en direct et d'interaction entre utilisateurs. 
            Les fonctionnalités disponibles peuvent varier selon le type de compte (utilisateur ou créateur).
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">5. Obligations des utilisateurs</h2>
          <p className="text-muted-foreground leading-relaxed">
            Les utilisateurs s'engagent à utiliser la plateforme de manière responsable et respectueuse. 
            Il est interdit de publier du contenu illicite, offensant ou portant atteinte aux droits d'autrui.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">6. Propriété intellectuelle</h2>
          <p className="text-muted-foreground leading-relaxed">
            Tous les contenus présents sur la plateforme sont protégés par le droit de la propriété intellectuelle. 
            Toute reproduction non autorisée est strictement interdite.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">7. Limitation de responsabilité</h2>
          <p className="text-muted-foreground leading-relaxed">
            La plateforme ne saurait être tenue responsable des dommages directs ou indirects résultant 
            de l'utilisation de ses services, dans les limites autorisées par la loi.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">8. Modification des CGU</h2>
          <p className="text-muted-foreground leading-relaxed">
            Nous nous réservons le droit de modifier les présentes CGU à tout moment. 
            Les utilisateurs seront informés de toute modification substantielle.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">9. Droit applicable</h2>
          <p className="text-muted-foreground leading-relaxed">
            Les présentes CGU sont soumises au droit français. 
            Tout litige sera soumis à la compétence exclusive des tribunaux français.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsOfUse;
