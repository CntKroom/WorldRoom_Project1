import { useState, useEffect } from "react";
import { X, Shield, Heart, MessageCircle, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RulesModal = ({ isOpen, onClose }: RulesModalProps) => {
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

  const rules = [
    {
      icon: Heart,
      title: "Respect mutuel",
      description: "Chaque interaction doit être basée sur le respect et le consentement."
    },
    {
      icon: MessageCircle,
      title: "Communication bienveillante",
      description: "Les messages doivent rester élégants, jamais vulgaires ou agressifs."
    },
    {
      icon: Shield,
      title: "Protection des utilisateurs",
      description: "Aucun contenu impliquant des mineurs. Signalement immédiat de tout comportement suspect."
    },
    {
      icon: AlertTriangle,
      title: "Contenu approprié",
      description: "Atmosphère suggestive et coquine, sans nudité ni contenu explicite."
    }
  ];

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
          <h2 className="font-serif text-2xl font-medium">Règles de conduite</h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {rules.map((rule, index) => (
            <div 
              key={index}
              className="flex gap-4 p-4 rounded-xl bg-muted/50 border border-border/50"
            >
              <div className="p-2 rounded-lg bg-crimson/20 shrink-0">
                <rule.icon className="w-5 h-5 text-crimson" />
              </div>
              <div>
                <h3 className="font-medium mb-1">{rule.title}</h3>
                <p className="text-sm text-muted-foreground">{rule.description}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Le non-respect de ces règles entraînera une suspension immédiate.
        </p>
      </div>
    </div>
  );
};

export default RulesModal;
