import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Mail, RefreshCw, CheckCircle } from "lucide-react";

interface EmailVerificationRequiredProps {
  email: string;
  onSignOut: () => void;
}

export const EmailVerificationRequired = ({ email, onSignOut }: EmailVerificationRequiredProps) => {
  const [resending, setResending] = useState(false);
  const [lastResent, setLastResent] = useState<Date | null>(null);
  const { toast } = useToast();

  const canResend = !lastResent || (new Date().getTime() - lastResent.getTime()) > 60000; // 1 minute cooldown

  const handleResendConfirmation = async () => {
    if (!canResend || resending) return;

    setResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
        },
      });

      if (error) {
        toast({
          title: "Erreur",
          description: error.message,
          variant: "destructive",
        });
      } else {
        setLastResent(new Date());
        toast({
          title: "Email envoyé",
          description: "Un nouvel email de confirmation a été envoyé à votre adresse.",
        });
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur s'est produite lors de l'envoi de l'email.",
        variant: "destructive",
      });
    } finally {
      setResending(false);
    }
  };

  const getRemainingSeconds = () => {
    if (!lastResent) return 0;
    const elapsed = Math.floor((new Date().getTime() - lastResent.getTime()) / 1000);
    return Math.max(0, 60 - elapsed);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="w-20 h-20 mx-auto bg-crimson/20 rounded-full flex items-center justify-center">
          <Mail className="w-10 h-10 text-crimson" />
        </div>

        <div className="space-y-4">
          <h1 className="font-serif text-3xl font-bold text-gold-soft">
            Confirmez votre email
          </h1>
          <p className="text-muted-foreground">
            Nous avons envoyé un email de confirmation à :
          </p>
          <p className="text-foreground font-medium bg-muted/50 py-2 px-4 rounded-lg inline-block">
            {email}
          </p>
        </div>

        <div className="bg-card/50 border border-border/50 rounded-xl p-6 space-y-4">
          <div className="flex items-start gap-3 text-left">
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-muted-foreground">
              Cliquez sur le lien dans l'email pour activer votre compte
            </p>
          </div>
          <div className="flex items-start gap-3 text-left">
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-muted-foreground">
              Si vous ne trouvez pas l'email, vérifiez votre dossier spam
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Vous n'avez pas reçu l'email ?
          </p>
          <Button
            onClick={handleResendConfirmation}
            disabled={!canResend || resending}
            variant="outline"
            className="w-full"
          >
            {resending ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Envoi en cours...
              </>
            ) : !canResend ? (
              `Renvoyer dans ${getRemainingSeconds()}s`
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Renvoyer l'email de confirmation
              </>
            )}
          </Button>
        </div>

        <div className="pt-4 border-t border-border/50">
          <button
            onClick={onSignOut}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Utiliser une autre adresse email
          </button>
        </div>
      </div>
    </div>
  );
};
