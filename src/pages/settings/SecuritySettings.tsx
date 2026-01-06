import { ArrowLeft, Lock, Shield, Database, FileCheck, Activity, LogOut, Trash2, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import {
  ChangePasswordDialog,
  DeleteAccountDialog,
  TwoFactorSection,
  GDPRSection,
  LoginHistorySection,
} from "@/components/security";

const SettingItem = ({ 
  icon: Icon, 
  iconColor = "text-foreground",
  iconBg = "bg-muted/30",
  label, 
  sublabel,
  onClick,
  danger = false
}: {
  icon: React.ElementType;
  iconColor?: string;
  iconBg?: string;
  label: string;
  sublabel?: string;
  onClick?: () => void;
  danger?: boolean;
}) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-between py-3 px-4 rounded-xl transition-colors ${
      danger 
        ? "bg-destructive/5 border border-destructive/20 hover:bg-destructive/10" 
        : "bg-card/30 hover:bg-card/50"
    }`}
  >
    <div className="flex items-center gap-3">
      <div className={`w-9 h-9 rounded-full ${iconBg} flex items-center justify-center`}>
        <Icon className={`w-4 h-4 ${iconColor}`} />
      </div>
      <div className="text-left">
        <p className={`text-sm font-medium ${danger ? "text-destructive" : "text-foreground"}`}>{label}</p>
        {sublabel && <p className="text-xs text-muted-foreground">{sublabel}</p>}
      </div>
    </div>
    <ChevronRight className="w-4 h-4 text-muted-foreground" />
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

const SecuritySettings = () => {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [is2FAOpen, setIs2FAOpen] = useState(false);
  const [isGDPROpen, setIsGDPROpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut();
      toast({
        title: "Déconnexion réussie",
        description: "À bientôt !",
      });
      navigate("/");
    } catch (error) {
      toast({ title: "Erreur lors de la déconnexion", variant: "destructive" });
    }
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
          <h1 className="text-lg font-semibold">Sécurité & confidentialité</h1>
        </div>
      </header>

      <main className="px-4 py-6 space-y-3">
        <SettingItem 
          icon={Lock}
          iconColor="text-gold"
          iconBg="bg-gold/10"
          label="Modifier le mot de passe" 
          sublabel="Changer votre mot de passe"
          onClick={() => setIsPasswordDialogOpen(true)}
        />
        
        <CollapsibleSettingItem
          icon={Shield}
          iconColor="text-green-500"
          iconBg="bg-green-500/10"
          label="Authentification à deux facteurs"
          sublabel="Sécurité renforcée"
          isOpen={is2FAOpen}
          onOpenChange={setIs2FAOpen}
        >
          <TwoFactorSection />
        </CollapsibleSettingItem>
        
        <CollapsibleSettingItem
          icon={Database}
          iconColor="text-blue-400"
          iconBg="bg-blue-500/10"
          label="Mes données personnelles"
          sublabel="Télécharger ou supprimer vos données"
          isOpen={isGDPROpen}
          onOpenChange={setIsGDPROpen}
        >
          <GDPRSection />
        </CollapsibleSettingItem>
        
        <SettingItem 
          icon={FileCheck}
          iconColor="text-purple-400"
          iconBg="bg-purple-500/10"
          label="Gérer mes consentements" 
          sublabel="Cookies, marketing, analytics"
          onClick={() => navigate("/legal/privacy-policy")}
        />
        
        <CollapsibleSettingItem
          icon={Activity}
          iconColor="text-plum-light"
          iconBg="bg-plum/30"
          label="Historique de connexion"
          sublabel="Voir l'activité de votre compte"
          isOpen={isHistoryOpen}
          onOpenChange={setIsHistoryOpen}
        >
          <LoginHistorySection />
        </CollapsibleSettingItem>

        <div className="pt-4 space-y-3">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 py-3 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-orange-500/10 flex items-center justify-center">
              <LogOut className="w-4 h-4 text-orange-400" />
            </div>
            <span className="text-sm font-medium text-orange-400">Se déconnecter</span>
          </button>
          
          <SettingItem
            icon={Trash2}
            iconColor="text-destructive"
            iconBg="bg-destructive/10"
            label="Supprimer le compte"
            sublabel="Action irréversible"
            danger
            onClick={() => setIsDeleteDialogOpen(true)}
          />
        </div>
      </main>

      <ChangePasswordDialog
        open={isPasswordDialogOpen}
        onOpenChange={setIsPasswordDialogOpen}
      />
      <DeleteAccountDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      />
    </div>
  );
};

export default SecuritySettings;
