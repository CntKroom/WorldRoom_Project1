import { useState } from "react";
import { Lock, Shield, Ban, ChevronRight, ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import BlockedUsersSection from "./BlockedUsersSection";

const UserSettings = () => {
  const [isBlockedUsersOpen, setIsBlockedUsersOpen] = useState(false);

  return (
    <section className="px-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
        Paramètres
      </h3>
      
      <div className="space-y-2">
        {/* Privacy */}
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

        {/* Security & Consent */}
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
      </div>
    </section>
  );
};

export default UserSettings;
