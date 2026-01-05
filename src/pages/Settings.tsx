import { useState } from "react";
import { Helmet } from "react-helmet";
import { ArrowLeft, Shield, Lock, ShoppingBag, ChevronRight, ChevronDown, Ban, Bell, HelpCircle, MessageSquare, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import UserNotifications from "@/components/profile/UserNotifications";
import PurchaseHistory from "@/components/profile/PurchaseHistory";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useNoAds } from "@/hooks/useNoAds";

const Settings = () => {
  const navigate = useNavigate();
  const { isActive, isLifetime, remainingText, isLoading } = useNoAds();
  const [isPurchaseHistoryOpen, setIsPurchaseHistoryOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const handleBack = () => {
    navigate(-1);
  };

  const handleSecurityClick = () => {
    navigate("/security");
  };

  const handleNoAdsClick = () => {
    navigate("/shop");
  };

  // Determine the display text for No Ads button
  const getNoAdsDisplayText = () => {
    if (isLoading) return "Chargement...";
    if (isLifetime) return "∞";
    if (isActive && remainingText) return remainingText;
    return "Inactif";
  };

  return (
    <>
      <Helmet>
        <title>Paramètres | Velours</title>
        <meta name="description" content="Paramètres de votre compte Velours" />
      </Helmet>

      <main className="min-h-screen bg-background">
        {/* Fixed header for back button only */}
        <header className="fixed top-0 left-0 z-50 p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            className="rounded-full bg-card/40 border border-border/40 text-foreground/80 hover:text-foreground hover:bg-card/60"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </header>

        <div className="pt-16 pb-24">
          <div className="space-y-3 px-6">
            {/* Notifications - Collapsible */}
            <Collapsible open={isNotificationsOpen} onOpenChange={setIsNotificationsOpen}>
              <CollapsibleTrigger asChild>
                <button className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-rose/10 flex items-center justify-center">
                      <Bell className="w-5 h-5 text-rose" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-foreground">Notifications</p>
                      <p className="text-xs text-muted-foreground">Gérer vos alertes</p>
                    </div>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${isNotificationsOpen ? "rotate-180" : ""}`} />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3">
                <UserNotifications isEmbedded />
              </CollapsibleContent>
            </Collapsible>

            {/* Sécurité & Consentement */}
            <button 
              onClick={handleSecurityClick}
              className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors"
            >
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

            {/* Aide - Collapsible */}
            <Collapsible open={isHelpOpen} onOpenChange={setIsHelpOpen}>
              <CollapsibleTrigger asChild>
                <button className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                      <HelpCircle className="w-5 h-5 text-blue-400" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-foreground">Aide</p>
                      <p className="text-xs text-muted-foreground">Support et feedback</p>
                    </div>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${isHelpOpen ? "rotate-180" : ""}`} />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3 space-y-2 pl-4">
                <button className="w-full flex items-center gap-3 py-3 px-4 bg-card/20 rounded-lg hover:bg-card/40 transition-colors">
                  <AlertTriangle className="w-4 h-4 text-orange-400" />
                  <span className="text-sm text-foreground">Signaler un problème</span>
                </button>
                <button className="w-full flex items-center gap-3 py-3 px-4 bg-card/20 rounded-lg hover:bg-card/40 transition-colors">
                  <MessageSquare className="w-4 h-4 text-green-400" />
                  <span className="text-sm text-foreground">Donnez-nous votre avis</span>
                </button>
              </CollapsibleContent>
            </Collapsible>

            {/* No Ads - Button with countdown */}
            <button
              onClick={handleNoAdsClick}
              className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                  <Ban className="w-5 h-5 text-destructive" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-foreground">No Ads</p>
                  <p className="text-xs text-muted-foreground">
                    {isActive ? "Sans publicités" : "Désactiver les publicités"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-sm font-medium ${isActive ? (isLifetime ? "text-gold" : "text-primary") : "text-muted-foreground"}`}>
                  {getNoAdsDisplayText()}
                </span>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </button>
          </div>
        </div>
      </main>
    </>
  );
};

export default Settings;
