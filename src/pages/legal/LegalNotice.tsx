import LegalPageLayout from "@/components/legal/LegalPageLayout";

const LegalNotice = () => {
  return (
    <LegalPageLayout title="Mentions légales" lastUpdated="Janvier 2026">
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
    </LegalPageLayout>
  );
};

export default LegalNotice;
