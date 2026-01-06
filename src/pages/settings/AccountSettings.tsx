import { ArrowLeft, Mail, Receipt, Ban, CreditCard, ChevronRight, Crown } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useAuth } from "@/hooks/useAuth";
import { useNoAds } from "@/hooks/useNoAds";
import { toast } from "@/hooks/use-toast";
import PurchaseHistory from "@/components/profile/PurchaseHistory";
import UserSubscriptions from "@/components/profile/UserSubscriptions";
import { ChangeEmailDialog } from "@/components/security";

const SettingItem = ({ 
  icon: Icon, 
  iconColor = "text-foreground",
  iconBg = "bg-muted/30",
  label, 
  sublabel,
  rightContent,
  onClick,
}: {
  icon: React.ElementType;
  iconColor?: string;
  iconBg?: string;
  label: string;
  sublabel?: string;
  rightContent?: React.ReactNode;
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
    {rightContent || <ChevronRight className="w-4 h-4 text-muted-foreground" />}
  </button>
);

const CollapsibleSettingItem = ({
  icon: Icon,
  iconColor = "text-foreground",
  iconBg = "bg-muted/30",
  label,
  sublabel,
  isOpen,
  onOpenChange,
  children
}: {
  icon: React.ElementType;
  iconColor?: string;
  iconBg?: string;
  label: string;
  sublabel?: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) => (
  <Collapsible open={isOpen} onOpenChange={onOpenChange}>
    <CollapsibleTrigger className="w-full flex items-center justify-between py-3 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-full ${iconBg} flex items-center justify-center`}>
          <Icon className={`w-4 h-4 ${iconColor}`} />
        </div>
        <div className="text-left">
          <p className="text-sm font-medium text-foreground">{label}</p>
          {sublabel && <p className="text-xs text-muted-foreground">{sublabel}</p>}
        </div>
      </div>
      <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? "rotate-90" : ""}`} />
    </CollapsibleTrigger>
    <CollapsibleContent className="mt-2">
      <div className="bg-card/20 rounded-xl p-4">
        {children}
      </div>
    </CollapsibleContent>
  </Collapsible>
);

const AccountSettings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isActive, isLifetime, remainingText, isLoading } = useNoAds();
  
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
  const [isPurchaseHistoryOpen, setIsPurchaseHistoryOpen] = useState(false);
  const [isSubscriptionsOpen, setIsSubscriptionsOpen] = useState(false);

  const getNoAdsDisplayText = () => {
    if (isLoading) return "...";
    if (isLifetime) return "∞";
    if (isActive && remainingText) return remainingText;
    return "Inactif";
  };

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
          <h1 className="text-lg font-semibold">Compte</h1>
        </div>
      </header>

      <main className="px-4 py-6 space-y-3">
        <SettingItem 
          icon={Mail}
          iconColor="text-primary"
          iconBg="bg-primary/10"
          label="Modifier l'adresse email" 
          sublabel={user?.email || "Non défini"}
          onClick={() => setIsEmailDialogOpen(true)}
        />
        
        <SettingItem 
          icon={Ban}
          iconColor="text-gold"
          iconBg="bg-gold/10"
          label="No Ads" 
          sublabel={isActive ? "Sans publicités" : "Désactiver les publicités"}
          rightContent={
            <div className="flex items-center gap-2">
              <span className={`text-xs font-medium ${isActive ? (isLifetime ? "text-gold" : "text-primary") : "text-muted-foreground"}`}>
                {getNoAdsDisplayText()}
              </span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </div>
          }
          onClick={() => navigate("/shop")}
        />

        <CollapsibleSettingItem
          icon={Crown}
          iconColor="text-amber-400"
          iconBg="bg-amber-500/10"
          label="Mes abonnements"
          sublabel="Gérer vos abonnements créateurs"
          isOpen={isSubscriptionsOpen}
          onOpenChange={setIsSubscriptionsOpen}
        >
          <UserSubscriptions embedded />
        </CollapsibleSettingItem>

        <SettingItem 
          icon={CreditCard}
          iconColor="text-blue-400"
          iconBg="bg-blue-500/10"
          label="Méthodes de paiement" 
          sublabel="Gérer vos moyens de paiement"
          onClick={() => toast({ title: "Bientôt disponible", description: "Cette fonctionnalité arrive prochainement" })}
        />

        <CollapsibleSettingItem
          icon={Receipt}
          iconColor="text-primary"
          iconBg="bg-primary/10"
          label="Historique d'achat"
          sublabel="Consulter vos transactions"
          isOpen={isPurchaseHistoryOpen}
          onOpenChange={setIsPurchaseHistoryOpen}
        >
          <PurchaseHistory />
        </CollapsibleSettingItem>
      </main>

      <ChangeEmailDialog
        open={isEmailDialogOpen}
        onOpenChange={setIsEmailDialogOpen}
        currentEmail={user?.email || ""}
      />
    </div>
  );
};

export default AccountSettings;
