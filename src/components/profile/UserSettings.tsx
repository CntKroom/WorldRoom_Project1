import { useState } from "react";
import { Settings, Ban, ChevronRight, ChevronDown, HelpCircle, AlertTriangle, MessageSquare } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useNavigate } from "react-router-dom";
import BlockedUsersSection from "./BlockedUsersSection";
import ContentPreference from "./ContentPreference";
import { useNoAds } from "@/hooks/useNoAds";

const UserSettings = () => {
  const [isBlockedUsersOpen, setIsBlockedUsersOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const navigate = useNavigate();
  const { isActive, isLifetime, remainingText, isLoading } = useNoAds();

  // Determine the display text for No Ads button
  const getNoAdsDisplayText = () => {
    if (isLoading) return "Chargement...";
    if (isLifetime) return "∞";
    if (isActive && remainingText) return remainingText;
    return "Inactif";
  };

  return (
    <section className="px-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
        Gestion du compte
      </h3>
      
      <div className="space-y-2">
        {/* Content Preference */}
        <ContentPreference />

        {/* Paramètres - Settings gear that navigates to settings page */}
        <button 
          onClick={() => navigate("/settings")}
          className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-muted/30 flex items-center justify-center">
              <Settings className="w-5 h-5 text-foreground" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-foreground">Paramètres</p>
              <p className="text-xs text-muted-foreground">Sécurité, confidentialité, achats</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </button>

        {/* Blocked Users - Collapsible */}
        <Collapsible open={isBlockedUsersOpen} onOpenChange={setIsBlockedUsersOpen}>
          <CollapsibleTrigger className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <Ban className="w-5 h-5 text-destructive" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Utilisateurs bloqués</p>
                <p className="text-xs text-muted-foreground">Gérer les blocages</p>
              </div>
            </div>
            {isBlockedUsersOpen ? (
              <ChevronDown className="w-5 h-5 text-muted-foreground" />
            ) : (
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <div className="bg-card/20 rounded-xl p-4">
              <BlockedUsersSection compact />
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* No Ads - Button with countdown */}
        <button
          onClick={() => navigate("/shop")}
          className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center">
              <Ban className="w-5 h-5 text-gold" />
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

        {/* Aide - Collapsible */}
        <Collapsible open={isHelpOpen} onOpenChange={setIsHelpOpen}>
          <CollapsibleTrigger className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                <HelpCircle className="w-5 h-5 text-blue-400" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Aide</p>
                <p className="text-xs text-muted-foreground">Support et feedback</p>
              </div>
            </div>
            {isHelpOpen ? (
              <ChevronDown className="w-5 h-5 text-muted-foreground" />
            ) : (
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <div className="bg-card/20 rounded-xl p-3 space-y-2">
              <button className="w-full flex items-center gap-3 py-3 px-4 bg-card/20 rounded-lg hover:bg-card/40 transition-colors">
                <AlertTriangle className="w-4 h-4 text-orange-400" />
                <span className="text-sm text-foreground">Signaler un problème</span>
              </button>
              <button className="w-full flex items-center gap-3 py-3 px-4 bg-card/20 rounded-lg hover:bg-card/40 transition-colors">
                <MessageSquare className="w-4 h-4 text-green-400" />
                <span className="text-sm text-foreground">Donnez-nous votre avis</span>
              </button>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </section>
  );
};

export default UserSettings;
