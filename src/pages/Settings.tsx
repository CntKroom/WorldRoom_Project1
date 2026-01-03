import { useState } from "react";
import { Helmet } from "react-helmet";
import { ArrowLeft, Shield, Lock, ShoppingBag, ChevronRight, ChevronDown, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import UserNotifications from "@/components/profile/UserNotifications";
import PurchaseHistory from "@/components/profile/PurchaseHistory";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Switch } from "@/components/ui/switch";
const Settings = () => {
  const navigate = useNavigate();
  const [noAdsEnabled, setNoAdsEnabled] = useState(false);
  const [isPurchaseHistoryOpen, setIsPurchaseHistoryOpen] = useState(false);

  const handleBack = () => {
    navigate("/profile", { replace: true });
  };

  return (
    <>
      <Helmet>
        <title>Paramètres | Velours</title>
        <meta name="description" content="Paramètres de votre compte Velours" />
      </Helmet>

      <main className="min-h-screen bg-background">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-background via-background/95 to-transparent backdrop-blur-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            className="text-foreground/80 hover:text-foreground"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-serif text-lg">Paramètres</h1>
          <div className="w-10" />
        </header>

        <div className="pt-20 pb-24">
          {/* Notifications Section */}
          <UserNotifications />

          <div className="space-y-3 px-6">
            {/* Sécurité & Consentement */}
            <button className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-gold" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-foreground">Sécurité & Consentement</p>
                  <p className="text-xs text-muted-foreground">Protection du compte</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>

            {/* Confidentialité */}
            <button className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-plum/30 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-plum-light" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-foreground">Confidentialité</p>
                  <p className="text-xs text-muted-foreground">Gérer la visibilité</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>

            {/* Historique d'achat - Collapsible */}
            <Collapsible open={isPurchaseHistoryOpen} onOpenChange={setIsPurchaseHistoryOpen}>
              <CollapsibleTrigger asChild>
                <button className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <ShoppingBag className="w-5 h-5 text-primary" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-foreground">Historique d'achat</p>
                      <p className="text-xs text-muted-foreground">Voir vos transactions</p>
                    </div>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${isPurchaseHistoryOpen ? "rotate-180" : ""}`} />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3">
                <PurchaseHistory />
              </CollapsibleContent>
            </Collapsible>

            {/* No Ads */}
            <div className="flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                  <Ban className="w-5 h-5 text-destructive" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-foreground">No Ads</p>
                  <p className="text-xs text-muted-foreground">Désactiver les publicités</p>
                </div>
              </div>
              <Switch
                checked={noAdsEnabled}
                onCheckedChange={setNoAdsEnabled}
              />
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default Settings;
