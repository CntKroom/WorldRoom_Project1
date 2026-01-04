import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Download, Trash2, Check, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface Consent {
  consent_type: string;
  accepted: boolean;
  accepted_at: string | null;
}

const consentLabels: Record<string, string> = {
  terms_of_use: "Conditions Générales d'Utilisation",
  terms_of_sale: "Conditions Générales de Vente",
  privacy_policy: "Politique de Confidentialité",
  cookies: "Politique des Cookies",
  marketing: "Communications Marketing",
};

const GDPRSection = () => {
  const { user } = useAuth();
  const [consents, setConsents] = useState<Consent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isDeletionRequested, setIsDeletionRequested] = useState(false);

  useEffect(() => {
    if (user) {
      fetchConsents();
      checkDeletionRequest();
    }
  }, [user]);

  const fetchConsents = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from("user_consents")
      .select("consent_type, accepted, accepted_at")
      .eq("user_id", user.id);
    
    if (!error && data) {
      setConsents(data);
    }
    setIsLoading(false);
  };

  const checkDeletionRequest = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from("data_requests")
      .select("id")
      .eq("user_id", user.id)
      .eq("request_type", "deletion")
      .eq("status", "pending")
      .maybeSingle();
    
    setIsDeletionRequested(!!data);
  };

  const handleExportData = async () => {
    if (!user) return;
    
    setIsExporting(true);
    try {
      // Create export request
      const { error } = await supabase
        .from("data_requests")
        .insert({
          user_id: user.id,
          request_type: "export",
          status: "pending",
        });

      if (error) throw error;

      toast({
        title: "Demande d'export enregistrée",
        description: "Vous recevrez vos données par email dans les 30 jours.",
      });
    } catch {
      toast({
        title: "Erreur",
        description: "Une erreur est survenue. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleWithdrawConsent = async (consentType: string) => {
    if (!user) return;
    
    const { error } = await supabase
      .from("user_consents")
      .update({
        accepted: false,
        withdrawn_at: new Date().toISOString(),
      })
      .eq("user_id", user.id)
      .eq("consent_type", consentType);

    if (error) {
      toast({
        title: "Erreur",
        description: "Impossible de retirer le consentement.",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Consentement retiré",
      description: `Votre consentement pour "${consentLabels[consentType]}" a été retiré.`,
    });
    
    fetchConsents();
  };

  return (
    <div className="space-y-6">
      {/* Consentements */}
      <div>
        <h4 className="text-sm font-medium text-foreground mb-3">Consentements acceptés</h4>
        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : consents.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">Aucun consentement enregistré</p>
        ) : (
          <div className="space-y-2">
            {consents.filter(c => c.accepted).map((consent) => (
              <div
                key={consent.consent_type}
                className="flex items-center justify-between p-3 bg-card/30 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                    <Check className="w-4 h-4 text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{consentLabels[consent.consent_type] || consent.consent_type}</p>
                    {consent.accepted_at && (
                      <p className="text-xs text-muted-foreground">
                        Accepté le {format(new Date(consent.accepted_at), "d MMMM yyyy", { locale: fr })}
                      </p>
                    )}
                  </div>
                </div>
                {consent.consent_type === "marketing" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleWithdrawConsent(consent.consent_type)}
                    className="text-xs text-muted-foreground hover:text-destructive"
                  >
                    Retirer
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions sur les données */}
      <div>
        <h4 className="text-sm font-medium text-foreground mb-3">Gestion de vos données</h4>
        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full justify-start gap-3"
            onClick={handleExportData}
            disabled={isExporting}
          >
            {isExporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Demander l'export de mes données
          </Button>
          
          <div className="p-3 bg-muted/20 rounded-lg">
            <div className="flex items-start gap-3">
              <FileText className="w-4 h-4 text-muted-foreground mt-0.5" />
              <div className="text-xs text-muted-foreground">
                <p className="font-medium mb-1">Vos droits RGPD</p>
                <ul className="space-y-0.5">
                  <li>• Droit d'accès à vos données personnelles</li>
                  <li>• Droit de rectification des données inexactes</li>
                  <li>• Droit à l'effacement (droit à l'oubli)</li>
                  <li>• Droit à la portabilité des données</li>
                </ul>
              </div>
            </div>
          </div>

          {isDeletionRequested && (
            <div className="p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg">
              <div className="flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-orange-500" />
                <p className="text-sm text-orange-500">
                  Une demande de suppression est en cours de traitement
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GDPRSection;
