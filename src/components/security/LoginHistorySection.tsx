import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Monitor, Smartphone, Tablet, MapPin, Clock, LogOut, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface LoginEntry {
  id: string;
  logged_in_at: string;
  device_type: string | null;
  location_city: string | null;
  location_country: string | null;
  user_agent: string | null;
  is_current: boolean;
}

const LoginHistorySection = () => {
  const { user, signOut } = useAuth();
  const [loginHistory, setLoginHistory] = useState<LoginEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    if (user) {
      fetchLoginHistory();
    }
  }, [user]);

  const fetchLoginHistory = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from("login_history")
      .select("id, logged_in_at, device_type, location_city, location_country, user_agent, is_current")
      .eq("user_id", user.id)
      .order("logged_in_at", { ascending: false })
      .limit(10);
    
    if (!error && data) {
      setLoginHistory(data);
    }
    setIsLoading(false);
  };

  const handleSignOutAll = async () => {
    setIsSigningOut(true);
    try {
      // Sign out from all sessions
      await supabase.auth.signOut({ scope: "global" });
      
      toast({
        title: "Déconnexion réussie",
        description: "Vous avez été déconnecté de tous les appareils.",
      });
      
      // Redirect will happen automatically via auth state change
    } catch {
      toast({
        title: "Erreur",
        description: "Une erreur est survenue. Veuillez réessayer.",
        variant: "destructive",
      });
      setIsSigningOut(false);
    }
  };

  const getDeviceIcon = (deviceType: string | null) => {
    switch (deviceType) {
      case "mobile":
        return <Smartphone className="w-4 h-4" />;
      case "tablet":
        return <Tablet className="w-4 h-4" />;
      default:
        return <Monitor className="w-4 h-4" />;
    }
  };

  const parseUserAgent = (userAgent: string | null): string => {
    if (!userAgent) return "Appareil inconnu";
    
    if (userAgent.includes("iPhone")) return "iPhone";
    if (userAgent.includes("iPad")) return "iPad";
    if (userAgent.includes("Android")) return "Android";
    if (userAgent.includes("Windows")) return "Windows";
    if (userAgent.includes("Mac")) return "Mac";
    if (userAgent.includes("Linux")) return "Linux";
    
    return "Navigateur web";
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-foreground">Historique des connexions</h4>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSignOutAll}
          disabled={isSigningOut}
          className="text-destructive border-destructive/30 hover:bg-destructive/10"
        >
          {isSigningOut ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <LogOut className="w-4 h-4 mr-2" />
          )}
          Déconnecter tout
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : loginHistory.length === 0 ? (
        <div className="text-center py-8">
          <Clock className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Aucun historique de connexion</p>
          <p className="text-xs text-muted-foreground mt-1">
            Les prochaines connexions apparaîtront ici
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {loginHistory.map((entry) => (
            <div
              key={entry.id}
              className={`p-3 rounded-lg ${entry.is_current ? "bg-primary/10 border border-primary/20" : "bg-card/30"}`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${entry.is_current ? "bg-primary/20 text-primary" : "bg-muted/30 text-muted-foreground"}`}>
                  {getDeviceIcon(entry.device_type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">
                      {parseUserAgent(entry.user_agent)}
                    </p>
                    {entry.is_current && (
                      <span className="text-xs px-2 py-0.5 bg-primary/20 text-primary rounded-full shrink-0">
                        Session actuelle
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>
                      {format(new Date(entry.logged_in_at), "d MMM yyyy 'à' HH:mm", { locale: fr })}
                    </span>
                    {(entry.location_city || entry.location_country) && (
                      <>
                        <span>•</span>
                        <MapPin className="w-3 h-3" />
                        <span>
                          {[entry.location_city, entry.location_country].filter(Boolean).join(", ")}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground text-center">
        Seules les 10 dernières connexions sont affichées
      </p>
    </div>
  );
};

export default LoginHistorySection;
