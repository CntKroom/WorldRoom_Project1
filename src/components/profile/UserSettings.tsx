import { 
  User, 
  Settings2,
  Lock,
  HelpCircle,
  ChevronRight
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const SectionLink = ({
  icon: Icon,
  title,
  onClick
}: {
  icon: React.ElementType;
  title: string;
  onClick: () => void;
}) => (
  <button 
    onClick={onClick}
    className="w-full flex items-center justify-between py-3 px-4 bg-card/50 rounded-xl hover:bg-card/70 transition-colors border border-border/20"
  >
    <div className="flex items-center gap-3">
      <Icon className="w-5 h-5 text-primary" />
      <span className="text-sm font-semibold text-foreground">{title}</span>
    </div>
    <ChevronRight className="w-4 h-4 text-muted-foreground" />
  </button>
);

const UserSettings = () => {
  const navigate = useNavigate();

  return (
    <section className="px-6 mt-4">
      <div className="bg-card/50 rounded-xl border border-border/20 overflow-hidden">
        <h3 className="text-sm font-medium text-muted-foreground px-4 py-3 uppercase tracking-wider border-b border-border/10">
          Paramètres
        </h3>
        
        <div className="divide-y divide-border/10">
          <button 
            onClick={() => navigate("/settings/account")}
            className="w-full flex items-center justify-between py-3 px-4 hover:bg-card/70 transition-colors"
          >
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-primary" />
              <span className="text-sm font-semibold text-foreground">Compte</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>

          <button 
            onClick={() => navigate("/settings/preferences")}
            className="w-full flex items-center justify-between py-3 px-4 hover:bg-card/70 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Settings2 className="w-5 h-5 text-primary" />
              <span className="text-sm font-semibold text-foreground">Préférences</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>

          <button 
            onClick={() => navigate("/settings/security")}
            className="w-full flex items-center justify-between py-3 px-4 hover:bg-card/70 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-primary" />
              <span className="text-sm font-semibold text-foreground">Sécurité & confidentialité</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>

          <button 
            onClick={() => navigate("/settings/help")}
            className="w-full flex items-center justify-between py-3 px-4 hover:bg-card/70 transition-colors"
          >
            <div className="flex items-center gap-3">
              <HelpCircle className="w-5 h-5 text-primary" />
              <span className="text-sm font-semibold text-foreground">Aide</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default UserSettings;
