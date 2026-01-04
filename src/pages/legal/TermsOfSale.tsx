import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const TermsOfSale = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8 pb-24">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          className="mb-6 -ml-2"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour
        </Button>

        <h1 className="font-serif text-3xl font-bold mb-8">Conditions Générales de Vente</h1>

        <div className="prose prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-xl font-semibold mb-4">Article 1 - Objet</h2>
            <p className="text-muted-foreground leading-relaxed">
              Les présentes conditions générales de vente (CGV) régissent les ventes de produits 
              et services proposés sur la plateforme. Elles s'appliquent à toute commande passée 
              par un utilisateur auprès de la plateforme.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Article 2 - Prix</h2>
            <p className="text-muted-foreground leading-relaxed">
              Les prix des produits et services sont indiqués en euros, toutes taxes comprises (TTC). 
              La plateforme se réserve le droit de modifier ses prix à tout moment, étant entendu 
              que le prix affiché au moment de la commande sera le seul applicable à l'acheteur.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Article 3 - Commande</h2>
            <p className="text-muted-foreground leading-relaxed">
              L'utilisateur peut passer commande sur le site. La validation de la commande implique 
              l'acceptation des présentes CGV. Un récapitulatif de la commande sera envoyé par email.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Article 4 - Paiement</h2>
            <p className="text-muted-foreground leading-relaxed">
              Le paiement s'effectue en ligne par carte bancaire ou tout autre moyen de paiement 
              proposé sur la plateforme. Le paiement est sécurisé par notre prestataire de paiement.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Article 5 - Livraison</h2>
            <p className="text-muted-foreground leading-relaxed">
              Les produits numériques sont mis à disposition immédiatement après validation du paiement. 
              Les Koi Coins achetés sont crédités instantanément sur le compte de l'utilisateur.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Article 6 - Droit de rétractation</h2>
            <p className="text-muted-foreground leading-relaxed">
              Conformément à l'article L221-28 du Code de la consommation, le droit de rétractation 
              ne peut être exercé pour les contenus numériques fournis immédiatement et auxquels 
              le consommateur a renoncé à son droit de rétractation.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Article 7 - Remboursement</h2>
            <p className="text-muted-foreground leading-relaxed">
              Les remboursements sont traités au cas par cas. En cas de problème technique empêchant 
              l'utilisation des services achetés, l'utilisateur peut contacter le support pour 
              demander un remboursement.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Article 8 - Responsabilité</h2>
            <p className="text-muted-foreground leading-relaxed">
              La plateforme ne saurait être tenue responsable des dommages résultant d'une mauvaise 
              utilisation des produits ou services achetés. La responsabilité de la plateforme est 
              limitée au montant de la commande.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Article 9 - Propriété intellectuelle</h2>
            <p className="text-muted-foreground leading-relaxed">
              Tous les contenus présents sur la plateforme sont protégés par le droit de la propriété 
              intellectuelle. Toute reproduction ou utilisation sans autorisation est interdite.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Article 10 - Litiges</h2>
            <p className="text-muted-foreground leading-relaxed">
              En cas de litige, une solution amiable sera recherchée avant toute action judiciaire. 
              À défaut, les tribunaux français seront seuls compétents.
            </p>
          </section>
        </div>

        <p className="mt-12 text-sm text-muted-foreground">
          Dernière mise à jour : Janvier 2025
        </p>
      </div>
    </div>
  );
};

export default TermsOfSale;
