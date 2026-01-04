import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const LegalNotice = () => {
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
          <h1 className="font-serif text-xl font-medium">Mentions légales</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 pb-24 lg:pb-8">
        <div className="prose prose-invert prose-sm sm:prose-base max-w-none">
          <p className="text-muted-foreground text-sm">Dernière mise à jour : Janvier 2026</p>

          <h2 className="text-lg font-semibold mt-8 mb-4">1. Éditeur du site</h2>
          <p className="text-muted-foreground leading-relaxed">
            [Nom de la société]<br />
            [Forme juridique]<br />
            Capital social : [Montant] €<br />
            RCS : [Numéro d'immatriculation]<br />
            Siège social : [Adresse complète]<br />
            Numéro de TVA : [Numéro]
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">2. Directeur de la publication</h2>
          <p className="text-muted-foreground leading-relaxed">
            [Nom et prénom du directeur de publication]<br />
            Contact : [Email de contact]
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">3. Hébergeur</h2>
          <p className="text-muted-foreground leading-relaxed">
            [Nom de l'hébergeur]<br />
            [Adresse de l'hébergeur]<br />
            [Téléphone de l'hébergeur]
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">4. Propriété intellectuelle</h2>
          <p className="text-muted-foreground leading-relaxed">
            L'ensemble de ce site relève de la législation française et internationale sur le droit d'auteur 
            et la propriété intellectuelle. Tous les droits de reproduction sont réservés, y compris pour 
            les documents téléchargeables et les représentations iconographiques et photographiques.
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">5. Crédits</h2>
          <p className="text-muted-foreground leading-relaxed">
            Conception et développement : [Nom de l'agence ou développeur]<br />
            Design : [Nom du designer]<br />
            Photographies : [Crédits photos]
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">6. Contact</h2>
          <p className="text-muted-foreground leading-relaxed">
            Pour toute question ou réclamation, vous pouvez nous contacter :
          </p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-2">
            <li>Par email : [Email de contact]</li>
            <li>Par courrier : [Adresse postale]</li>
          </ul>

          <h2 className="text-lg font-semibold mt-8 mb-4">7. Médiation</h2>
          <p className="text-muted-foreground leading-relaxed">
            Conformément aux dispositions du Code de la consommation concernant le règlement amiable des litiges, 
            vous pouvez recourir au service de médiation proposé par [Nom du médiateur]. 
            Le médiateur peut être saisi via [Coordonnées du médiateur].
          </p>

          <h2 className="text-lg font-semibold mt-8 mb-4">8. Droit applicable</h2>
          <p className="text-muted-foreground leading-relaxed">
            Les présentes mentions légales sont soumises au droit français. 
            En cas de litige, les tribunaux français seront seuls compétents.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LegalNotice;
