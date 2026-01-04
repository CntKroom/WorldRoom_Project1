import { Heart, MessageCircle, Shield, AlertTriangle, Ban, Users } from "lucide-react";
import LegalPageLayout from "@/components/legal/LegalPageLayout";

const CommunityGuidelines = () => {
  const rules = [
    {
      icon: Heart,
      title: "Respect mutuel",
      description: "Chaque interaction doit être basée sur le respect et le consentement. Traitez les autres comme vous aimeriez être traité."
    },
    {
      icon: MessageCircle,
      title: "Communication bienveillante",
      description: "Les messages doivent rester élégants, jamais vulgaires ou agressifs. Privilégiez toujours un ton respectueux."
    },
    {
      icon: Shield,
      title: "Protection des utilisateurs",
      description: "Aucun contenu impliquant des mineurs. Signalement immédiat de tout comportement suspect ou inapproprié."
    },
    {
      icon: AlertTriangle,
      title: "Contenu approprié",
      description: "Atmosphère suggestive et coquine autorisée, sans nudité explicite ni contenu pornographique."
    }
  ];

  return (
    <LegalPageLayout title="Règles de la communauté">
      {/* Quick Rules Cards */}
      <div className="grid gap-4 mb-10 not-prose">
        {rules.map((rule, index) => (
          <div 
            key={index}
            className="flex gap-4 p-4 rounded-xl bg-muted/50 border border-border/50"
          >
            <div className="p-2 rounded-lg bg-crimson/20 shrink-0">
              <rule.icon className="w-5 h-5 text-crimson" />
            </div>
            <div>
              <h3 className="font-medium mb-1">{rule.title}</h3>
              <p className="text-sm text-muted-foreground">{rule.description}</p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="text-lg font-semibold mt-8 mb-4 flex items-center gap-2">
        <Users className="w-5 h-5 text-gold" />
        Pour les créateurs
      </h2>
      <ul className="list-disc pl-6 text-muted-foreground space-y-2">
        <li>Vous êtes responsable du contenu que vous diffusez</li>
        <li>Vérifiez votre identité et votre âge avant de créer du contenu</li>
        <li>Ne partagez jamais d'informations personnelles sensibles en live</li>
        <li>Respectez les horaires et prévenez votre audience en cas d'annulation</li>
        <li>Modérez votre chat de manière proactive</li>
      </ul>

      <h2 className="text-lg font-semibold mt-8 mb-4 flex items-center gap-2">
        <Heart className="w-5 h-5 text-crimson" />
        Pour les spectateurs
      </h2>
      <ul className="list-disc pl-6 text-muted-foreground space-y-2">
        <li>Interagissez de manière respectueuse avec les créateurs</li>
        <li>Ne demandez pas d'informations personnelles aux créateurs</li>
        <li>Les dons sont volontaires et non remboursables</li>
        <li>Signalez tout comportement inapproprié</li>
        <li>Respectez les règles spécifiques de chaque live</li>
      </ul>

      <h2 className="text-lg font-semibold mt-8 mb-4 flex items-center gap-2">
        <Ban className="w-5 h-5 text-destructive" />
        Comportements interdits
      </h2>
      <ul className="list-disc pl-6 text-muted-foreground space-y-2">
        <li>Harcèlement, intimidation ou menaces</li>
        <li>Contenu impliquant des mineurs</li>
        <li>Discours haineux ou discriminatoire</li>
        <li>Spam ou publicité non autorisée</li>
        <li>Usurpation d'identité</li>
        <li>Diffusion de contenu illégal</li>
        <li>Tentative de contourner les règles de la plateforme</li>
      </ul>

      <h2 className="text-lg font-semibold mt-8 mb-4">Sanctions</h2>
      <p className="text-muted-foreground leading-relaxed">
        Le non-respect de ces règles peut entraîner :
      </p>
      <ul className="list-disc pl-6 text-muted-foreground space-y-2">
        <li>Un avertissement</li>
        <li>Une suspension temporaire du compte</li>
        <li>Une suspension définitive du compte</li>
        <li>Un signalement aux autorités compétentes si nécessaire</li>
      </ul>

      <div className="mt-8 p-4 rounded-xl bg-crimson/10 border border-crimson/30 not-prose">
        <p className="text-sm text-center text-crimson font-medium">
          Le non-respect de ces règles entraînera une suspension immédiate.
        </p>
      </div>
    </LegalPageLayout>
  );
};

export default CommunityGuidelines;
