import { Lock, Shield, ChevronRight } from "lucide-react";

const UserSettings = () => {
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
      </div>
    </section>
  );
};

export default UserSettings;