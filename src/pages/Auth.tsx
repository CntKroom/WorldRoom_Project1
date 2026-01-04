import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, ArrowLeft, Check } from "lucide-react";
import { z } from "zod";

type ContentPreferenceValue = "female" | "male" | "both";

const PREFERENCE_OPTIONS: { value: ContentPreferenceValue; label: string }[] = [
  { value: "female", label: "Femmes" },
  { value: "male", label: "Hommes" },
  { value: "both", label: "Femmes et Hommes" },
];

const authSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
  username: z.string().min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères").optional(),
  contentPreference: z.enum(["female", "male", "both"]).optional(),
});

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [contentPreference, setContentPreference] = useState<ContentPreferenceValue | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; username?: string; contentPreference?: string; terms?: string }>({});
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        navigate("/");
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        navigate("/");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const validateForm = () => {
    const fieldErrors: typeof errors = {};
    
    try {
      if (isLogin) {
        authSchema.pick({ email: true, password: true }).parse({ email, password });
      } else {
        authSchema.parse({ email, password, username });
        
        // Validate content preference for signup
        if (!contentPreference) {
          fieldErrors.contentPreference = "Veuillez sélectionner une préférence de contenu";
        }
        
        // Validate terms acceptance for signup
        if (!acceptedTerms) {
          fieldErrors.terms = "Vous devez accepter les CGU et CGV pour vous inscrire";
        }
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        error.errors.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as keyof typeof errors] = err.message;
          }
        });
      }
    }
    
    setErrors(fieldErrors);
    return Object.keys(fieldErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          if (error.message.includes("Invalid login credentials")) {
            toast({
              title: "Erreur de connexion",
              description: "Email ou mot de passe incorrect",
              variant: "destructive",
            });
          } else {
            toast({
              title: "Erreur",
              description: error.message,
              variant: "destructive",
            });
          }
          return;
        }

        toast({
          title: "Connexion réussie",
          description: "Bienvenue !",
        });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: {
              username: username,
            },
          },
        });

        if (error) {
          if (error.message.includes("User already registered")) {
            toast({
              title: "Compte existant",
              description: "Cet email est déjà utilisé. Essayez de vous connecter.",
              variant: "destructive",
            });
          } else {
            toast({
              title: "Erreur",
              description: error.message,
              variant: "destructive",
            });
          }
          return;
        }

        // Update the profile with content preference
        if (data.user && contentPreference) {
          const { error: updateError } = await supabase
            .from("profiles")
            .update({ content_preference: contentPreference })
            .eq("id", data.user.id);

          if (updateError) {
            console.error("Error updating content preference:", updateError);
          }
        }

        toast({
          title: "Inscription réussie",
          description: "Votre compte a été créé !",
        });
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur inattendue s'est produite",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="p-4">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Retour</span>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 pb-20">
        <div className="w-full max-w-md space-y-8">
          {/* Logo/Title */}
          <div className="text-center">
            <h1 className="font-serif text-4xl font-bold text-gold-soft mb-2">
              {isLogin ? "Connexion" : "Inscription"}
            </h1>
            <p className="text-muted-foreground">
              {isLogin
                ? "Connectez-vous pour participer au chat"
                : "Créez un compte pour rejoindre la communauté"}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="username">Nom d'utilisateur</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Votre pseudo"
                  className="bg-background/60 border-border/50"
                />
                {errors.username && (
                  <p className="text-sm text-destructive">{errors.username}</p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com"
                className="bg-background/60 border-border/50"
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-background/60 border-border/50 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password}</p>
              )}
            </div>

            {/* Content Preference - Only for signup */}
            {!isLogin && (
              <div className="space-y-3">
                <Label>Préférences de contenu <span className="text-destructive">*</span></Label>
                <p className="text-xs text-muted-foreground">
                  Choisissez le type de créateurs que vous souhaitez voir
                </p>
                <div className="space-y-2">
                  {PREFERENCE_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setContentPreference(option.value);
                        setErrors((prev) => ({ ...prev, contentPreference: undefined }));
                      }}
                      className={`w-full flex items-center justify-between py-3 px-4 rounded-lg border transition-all ${
                        contentPreference === option.value
                          ? "border-pink-500 bg-pink-500/10"
                          : "border-border/50 bg-background/60 hover:border-border"
                      }`}
                    >
                      <span className="text-sm text-foreground">{option.label}</span>
                      {contentPreference === option.value && (
                        <Check className="w-4 h-4 text-pink-400" />
                      )}
                    </button>
                  ))}
                </div>
                {errors.contentPreference && (
                  <p className="text-sm text-destructive">{errors.contentPreference}</p>
                )}
              </div>
            )}

            {/* Terms acceptance - Only for signup */}
            {!isLogin && (
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="terms"
                    checked={acceptedTerms}
                    onCheckedChange={(checked) => {
                      setAcceptedTerms(checked === true);
                      setErrors((prev) => ({ ...prev, terms: undefined }));
                    }}
                    className="mt-1"
                  />
                  <label htmlFor="terms" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
                    J'accepte les{" "}
                    <Link to="/legal/terms" className="text-crimson hover:underline" target="_blank">
                      Conditions Générales d'Utilisation
                    </Link>{" "}
                    et les{" "}
                    <Link to="/legal/sales" className="text-crimson hover:underline" target="_blank">
                      Conditions Générales de Vente
                    </Link>
                  </label>
                </div>
                {errors.terms && (
                  <p className="text-sm text-destructive">{errors.terms}</p>
                )}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-crimson hover:bg-crimson/90 text-white"
            >
              {loading ? "Chargement..." : isLogin ? "Se connecter" : "S'inscrire"}
            </Button>
          </form>

          {/* Toggle */}
          <div className="text-center">
            <button
            onClick={() => {
              setIsLogin(!isLogin);
              setErrors({});
              setContentPreference(null);
              setAcceptedTerms(false);
            }}
              className="text-gold-soft hover:text-gold transition-colors"
            >
              {isLogin
                ? "Pas encore de compte ? Inscrivez-vous"
                : "Déjà un compte ? Connectez-vous"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
