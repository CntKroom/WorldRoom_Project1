import { ArrowLeft, AlertTriangle, MessageSquare, BookOpen, Scale, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

const SettingItem = ({ 
  icon: Icon, 
  iconColor = "text-foreground",
  iconBg = "bg-muted/30",
  label, 
  sublabel,
  onClick,
}: {
  icon: React.ElementType;
  iconColor?: string;
  iconBg?: string;
  label: string;
  sublabel?: string;
  onClick?: () => void;
}) => (
  <button 
    onClick={onClick}
    className="w-full flex items-center justify-between py-3 px-4 rounded-xl transition-colors bg-card/30 hover:bg-card/50"
  >
    <div className="flex items-center gap-3">
      <div className={`w-9 h-9 rounded-full ${iconBg} flex items-center justify-center`}>
        <Icon className={`w-4 h-4 ${iconColor}`} />
      </div>
      <div className="text-left">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {sublabel && <p className="text-xs text-muted-foreground">{sublabel}</p>}
      </div>
    </div>
    <ChevronRight className="w-4 h-4 text-muted-foreground" />
  </button>
);

const HelpSettings = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/20">
        <div className="flex items-center gap-3 px-4 py-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/profile")}
            className="shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Aide</h1>
        </div>
      </header>

      <main className="px-4 py-6 space-y-3">
        <SettingItem 
          icon={AlertTriangle}
          iconColor="text-orange-400"
          iconBg="bg-orange-500/10"
          label="Signaler un problème" 
          sublabel="Contactez le support"
          onClick={() => navigate("/legal/contact")}
        />

        <SettingItem 
          icon={MessageSquare}
          iconColor="text-green-400"
          iconBg="bg-green-500/10"
          label="Donnez-nous votre avis" 
          sublabel="Feedback et suggestions"
          onClick={() => toast({ title: "Bientôt disponible", description: "Cette fonctionnalité arrive prochainement" })}
        />

        <SettingItem 
          icon={BookOpen} 
          label="FAQ" 
          sublabel="Questions fréquentes"
          onClick={() => navigate("/legal/community-guidelines")}
        />
        
        <SettingItem 
          icon={Scale} 
          label="Mentions légales" 
          sublabel="CGU, CGV, confidentialité"
          onClick={() => navigate("/legal/terms-of-use")}
        />
      </main>
    </div>
  );
};

export default HelpSettings;
