import { Bell, Shield, Lock, Heart, ChevronRight } from "lucide-react";
import { Switch } from "@/components/ui/switch";

const ProfileSettings = () => {
  return (
    <section className="px-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
        Paramètres
      </h3>
      
      <div className="space-y-1">
        {/* Notifications */}
        <div className="flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl mb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Bell className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Notifications</p>
              <p className="text-xs text-muted-foreground">Alertes de lives</p>
            </div>
          </div>
          <Switch defaultChecked />
        </div>

        {/* Privacy */}
        <div className="flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl mb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-plum/30 flex items-center justify-center">
              <Lock className="w-5 h-5 text-plum-light" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Confidentialité</p>
              <p className="text-xs text-muted-foreground">Gérer la visibilité</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </div>

        {/* Security & Consent */}
        <div className="flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl mb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-gold" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Sécurité & Consentement</p>
              <p className="text-xs text-muted-foreground">Protection du compte</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </div>

        {/* Favorites */}
        <div className="flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-rose/10 flex items-center justify-center">
              <Heart className="w-5 h-5 text-rose" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Mes favoris</p>
              <p className="text-xs text-muted-foreground">Créateurs suivis</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </div>
      </div>
    </section>
  );
};

export default ProfileSettings;
