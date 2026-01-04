import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { X, FileText, Shield, Cookie, Users, Scale, ChevronRight, ShieldAlert, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RulesModal = ({ isOpen, onClose }: RulesModalProps) => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
    } else {
      const timer = setTimeout(() => setIsVisible(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isVisible) return null;

  const legalPages = [
    {
      icon: ShieldAlert,
      title: "Accès réservé aux 18+",
      description: "Informations sur la restriction d'âge",
      path: "/legal/adult-only"
    },
    {
      icon: Users,
      title: "Règles de la communauté",
      description: "Code de conduite et bonnes pratiques",
      path: "/legal/community"
    },
    {
      icon: FileText,
      title: "Mentions légales",
      description: "Informations légales obligatoires",
      path: "/legal/notice"
    },
    {
      icon: Shield,
      title: "Politique de confidentialité",
      description: "Protection de vos données personnelles",
      path: "/legal/privacy"
    },
    {
      icon: Cookie,
      title: "Politique de cookies",
      description: "Utilisation des cookies sur le site",
      path: "/legal/cookies"
    },
    {
      icon: FileText,
      title: "Conditions Générales d'Utilisation",
      description: "Règles d'utilisation de la plateforme",
      path: "/legal/terms"
    },
    {
      icon: Scale,
      title: "Conditions Générales de Vente",
      description: "Conditions applicables aux achats",
      path: "/legal/sales"
    },
    {
      icon: MessageSquare,
      title: "Contact",
      description: "Nous contacter pour toute question",
      path: "/legal/contact"
    }
  ];

  const handleNavigate = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <div 
      className={cn(
        "fixed inset-0 z-50 flex items-end justify-center transition-all duration-300",
        isOpen ? "bg-background/80 backdrop-blur-sm" : "bg-transparent pointer-events-none"
      )}
      onClick={onClose}
    >
      <div 
        className={cn(
          "w-full max-w-lg bg-card border-t border-border rounded-t-3xl p-6 pb-10 transition-transform duration-300",
          isOpen ? "translate-y-0" : "translate-y-full"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-2xl font-medium">Règles & Informations Légales</h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-2">
          {legalPages.map((page, index) => (
            <button
              key={index}
              onClick={() => handleNavigate(page.path)}
              className="w-full flex items-center gap-4 p-4 rounded-xl bg-muted/50 border border-border/50 hover:bg-muted/80 hover:border-border transition-colors text-left"
            >
              <div className="p-2 rounded-lg bg-crimson/20 shrink-0">
                <page.icon className="w-5 h-5 text-crimson" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm">{page.title}</h3>
                <p className="text-xs text-muted-foreground truncate">{page.description}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
            </button>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          En utilisant la plateforme, vous acceptez nos conditions.
        </p>
      </div>
    </div>
  );
};

export default RulesModal;
