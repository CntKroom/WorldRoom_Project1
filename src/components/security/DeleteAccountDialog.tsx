import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, AlertTriangle, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

interface DeleteAccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DeleteAccountDialog = ({ open, onOpenChange }: DeleteAccountDialogProps) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<"warning" | "confirm">("warning");
  const [password, setPassword] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleProceed = () => {
    setStep("confirm");
  };

  const handleDeleteAccount = async () => {
    if (confirmText !== "SUPPRIMER") {
      toast({
        title: "Erreur",
        description: "Veuillez taper SUPPRIMER pour confirmer.",
        variant: "destructive",
      });
      return;
    }

    if (!password) {
      toast({
        title: "Erreur",
        description: "Veuillez entrer votre mot de passe.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Verify password first
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user?.email || "",
        password,
      });

      if (signInError) {
        toast({
          title: "Mot de passe incorrect",
          description: "Le mot de passe saisi est incorrect.",
          variant: "destructive",
        });
        return;
      }

      // Create a data deletion request
      const { error: requestError } = await supabase
        .from("data_requests")
        .insert({
          user_id: user?.id,
          request_type: "deletion",
          status: "pending",
        });

      if (requestError) {
        console.error("Error creating deletion request:", requestError);
      }

      // Sign out the user
      await signOut();
      
      toast({
        title: "Demande de suppression enregistrée",
        description: "Votre demande de suppression de compte a été enregistrée. Vous recevrez un email de confirmation.",
      });
      
      navigate("/");
      onOpenChange(false);
    } catch {
      toast({
        title: "Erreur",
        description: "Une erreur est survenue. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setStep("warning");
    setPassword("");
    setConfirmText("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <Trash2 className="w-5 h-5" />
            Supprimer mon compte
          </DialogTitle>
          <DialogDescription>
            {step === "warning" && "Cette action est irréversible."}
            {step === "confirm" && "Confirmez la suppression de votre compte."}
          </DialogDescription>
        </DialogHeader>

        {step === "warning" && (
          <div className="space-y-4">
            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
              <div className="flex gap-3">
                <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                <div className="space-y-2 text-sm">
                  <p className="font-medium text-destructive">Attention : cette action est définitive</p>
                  <ul className="text-muted-foreground space-y-1">
                    <li>• Toutes vos données seront supprimées</li>
                    <li>• Vos favoris et historique seront perdus</li>
                    <li>• Votre solde de Koi Coins sera perdu</li>
                    <li>• Cette action ne peut pas être annulée</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={handleClose} className="flex-1">
                Annuler
              </Button>
              <Button variant="destructive" onClick={handleProceed} className="flex-1">
                Continuer
              </Button>
            </div>
          </div>
        )}

        {step === "confirm" && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Entrez votre mot de passe"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm">Tapez SUPPRIMER pour confirmer</Label>
              <Input
                id="confirm"
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="SUPPRIMER"
                className="uppercase"
              />
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep("warning")} className="flex-1">
                Retour
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteAccount}
                disabled={isLoading || confirmText !== "SUPPRIMER" || !password}
                className="flex-1"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Supprimer définitivement
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default DeleteAccountDialog;
