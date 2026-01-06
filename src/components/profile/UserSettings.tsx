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
    <section className="px-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
        Gestion du compte
      </h3>
      
      <div className="space-y-3">
        <SectionLink
          icon={User}
          title="Compte"
          onClick={() => navigate("/settings/account")}
        />

        <SectionLink
          icon={Settings2}
          title="Préférences"
          onClick={() => navigate("/settings/preferences")}
        />

        <SectionLink
          icon={Lock}
          title="Sécurité & confidentialité"
          onClick={() => navigate("/settings/security")}
        />

        <SectionLink
          icon={HelpCircle}
          title="Aide"
          onClick={() => navigate("/settings/help")}
        />
      </div>
    </section>
  );
};

export default UserSettings;
