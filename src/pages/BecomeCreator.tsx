import { useState } from "react";
import { Helmet } from "react-helmet";
import { ArrowLeft, Sparkles, Loader2, User, FileText, Users, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { allCountries } from "@/lib/countries";

type CreatorGender = "female" | "male";

const BecomeCreator = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    displayName: "",
    bio: "",
    gender: null as CreatorGender | null,
    country: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour devenir créateur.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    if (!formData.displayName.trim()) {
      toast({
        title: "Nom requis",
        description: "Veuillez entrer un nom de créateur.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.gender) {
      toast({
        title: "Genre requis",
        description: "Veuillez sélectionner votre genre.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        is_creator: true,
        username: formData.displayName.trim(),
        creator_bio: formData.bio.trim() || null,
        creator_tags: [],
        creator_activated_at: new Date().toISOString(),
        creator_gender: formData.gender,
        creator_country: formData.country || null,
      })
      .eq("id", user.id);

    if (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'activer le statut créateur.",
        variant: "destructive",
      });
      setIsSubmitting(false);
      return;
    }

    toast({
      title: "Bienvenue créateur !",
      description: "Votre espace créateur est maintenant accessible.",
    });

    navigate("/creator");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    navigate("/auth");
    return null;
  }

  return (
    <>
      <Helmet>
        <title>Devenir Créateur | Velours</title>
        <meta
          name="description"
          content="Rejoignez la communauté des créateurs Velours et partagez vos ambiances avec votre audience."
        />
      </Helmet>

      <main className="min-h-screen bg-background">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-background via-background/95 to-transparent backdrop-blur-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/profile")}
            className="text-foreground/80 hover:text-foreground"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-serif text-lg">Devenir Créateur</h1>
          <div className="w-10" />
        </header>

        <div className="pt-20 pb-24 px-6 max-w-lg mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-8 animate-fade-in-up">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/20 to-gold/20 flex items-center justify-center">
              <Sparkles className="w-10 h-10 text-gold" />
            </div>
            <h2 className="font-serif text-2xl font-medium text-foreground mb-2">
              Rejoins l'aventure
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Partage tes ambiances, crée ta communauté et vis des moments uniques
              avec ton audience.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Display Name */}
            <div className="animate-fade-in-up" style={{ animationDelay: "100ms" }}>
              <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                <User className="w-4 h-4 text-muted-foreground" />
                Nom de créateur
              </label>
              <Input
                type="text"
                placeholder="Ton pseudo créateur"
                value={formData.displayName}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, displayName: e.target.value }))
                }
                className="bg-card/50 border-border/50 focus:border-primary"
                maxLength={30}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {formData.displayName.length}/30 caractères
              </p>
            </div>

            {/* Bio */}
            <div className="animate-fade-in-up" style={{ animationDelay: "150ms" }}>
              <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                Bio (optionnel)
              </label>
              <Textarea
                placeholder="Décris ton univers en quelques mots..."
                value={formData.bio}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, bio: e.target.value }))
                }
                className="bg-card/50 border-border/50 focus:border-primary min-h-[100px] resize-none"
                maxLength={200}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {formData.bio.length}/200 caractères
              </p>
            </div>

            {/* Gender Selection */}
            <div className="animate-fade-in-up" style={{ animationDelay: "200ms" }}>
              <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                Genre <span className="text-destructive">*</span>
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, gender: "female" }))}
                  className={cn(
                    "flex-1 py-3 px-4 rounded-xl border-2 transition-all",
                    formData.gender === "female"
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border/50 bg-card/50 text-muted-foreground hover:border-primary/50"
                  )}
                >
                  Femme
                </button>
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, gender: "male" }))}
                  className={cn(
                    "flex-1 py-3 px-4 rounded-xl border-2 transition-all",
                    formData.gender === "male"
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border/50 bg-card/50 text-muted-foreground hover:border-primary/50"
                  )}
                >
                  Homme
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Ce choix ne pourra pas être modifié après validation
              </p>
            </div>

            {/* Country Selection */}
            <div className="animate-fade-in-up" style={{ animationDelay: "250ms" }}>
              <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                Pays (optionnel)
              </label>
              <select
                value={formData.country}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, country: e.target.value }))
                }
                className="w-full h-11 px-3 rounded-md border border-border/50 bg-card/50 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">Sélectionner un pays</option>
                {allCountries.map((country) => (
                  <option key={country.code} value={country.name}>
                    {country.name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground mt-1">
                Affiché sur votre profil public
              </p>
            </div>

            {/* Submit Button */}
            <div className="pt-4 animate-fade-in-up" style={{ animationDelay: "300ms" }}>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-6 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground font-medium text-lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Activation...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Activer mon espace créateur
                  </>
                )}
              </Button>
            </div>
          </form>

          {/* Info */}
          <p className="text-center text-xs text-muted-foreground mt-6 animate-fade-in-up" style={{ animationDelay: "350ms" }}>
            En devenant créateur, tu acceptes nos conditions d'utilisation et notre
            charte de contenu.
          </p>
        </div>
      </main>
    </>
  );
};

export default BecomeCreator;
