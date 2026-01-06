import { useState } from "react";
import { 
  User, 
  Mail, 
  Receipt, 
  Ban,
  Settings2,
  Bell,
  Globe,
  UserX,
  Lock,
  Shield,
  Database,
  FileCheck,
  Activity,
  LogOut,
  Trash2,
  HelpCircle,
  MessageSquare,
  AlertTriangle,
  BookOpen,
  Scale,
  ChevronRight,
  ChevronDown
} from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useNavigate } from "react-router-dom";
import BlockedUsersSection from "./BlockedUsersSection";
import ContentPreference from "./ContentPreference";
import UserNotifications from "./UserNotifications";
import PurchaseHistory from "./PurchaseHistory";
import { useNoAds } from "@/hooks/useNoAds";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import {
  ChangeEmailDialog,
  ChangePasswordDialog,
  DeleteAccountDialog,
  TwoFactorSection,
  GDPRSection,
  LoginHistorySection,
} from "@/components/security";

// Reusable setting item component
const SettingItem = ({ 
  icon: Icon, 
  iconColor = "text-foreground",
  iconBg = "bg-muted/30",
  label, 
  sublabel,
  rightContent,
  onClick,
  danger = false
}: {
  icon: React.ElementType;
  iconColor?: string;
  iconBg?: string;
  label: string;
  sublabel?: string;
  rightContent?: React.ReactNode;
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
    {rightContent || <ChevronRight className="w-4 h-4 text-muted-foreground" />}
  </button>
);

// Collapsible setting item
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
      <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
    </CollapsibleTrigger>
    <CollapsibleContent className="mt-2">
      <div className="bg-card/20 rounded-xl p-4">
        {children}
      </div>
    </CollapsibleContent>
  </Collapsible>
);

// Section accordion component
const SectionAccordion = ({
  icon: Icon,
  title,
  isOpen,
  onOpenChange,
  children
}: {
  icon: React.ElementType;
  title: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) => (
  <Collapsible open={isOpen} onOpenChange={onOpenChange}>
    <CollapsibleTrigger className="w-full flex items-center justify-between py-3 px-4 bg-card/50 rounded-xl hover:bg-card/70 transition-colors border border-border/20">
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5 text-primary" />
        <span className="text-sm font-semibold text-foreground">{title}</span>
      </div>
      <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
    </CollapsibleTrigger>
    <CollapsibleContent className="mt-2 ml-2 space-y-1">
      {children}
    </CollapsibleContent>
  </Collapsible>
);

const UserSettings = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { isActive, isLifetime, remainingText, isLoading } = useNoAds();

  // Dialog states
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Section accordion states
  const [isCompteOpen, setIsCompteOpen] = useState(false);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [isSecurityOpen, setIsSecurityOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // Nested collapsible states
  const [isPurchaseHistoryOpen, setIsPurchaseHistoryOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isBlockedUsersOpen, setIsBlockedUsersOpen] = useState(false);
  const [is2FAOpen, setIs2FAOpen] = useState(false);
  const [isGDPROpen, setIsGDPROpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const getNoAdsDisplayText = () => {
    if (isLoading) return "...";
    if (isLifetime) return "∞";
    if (isActive && remainingText) return remainingText;
    return "Inactif";
  };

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
    <section className="px-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
        Gestion du compte
      </h3>
      
      <div className="space-y-3">
        {/* ========== 1. COMPTE ========== */}
        <SectionAccordion
          icon={User}
          title="Compte"
          isOpen={isCompteOpen}
          onOpenChange={setIsCompteOpen}
        >
          <SettingItem 
            icon={Mail}
            iconColor="text-primary"
            iconBg="bg-primary/10"
            label="Modifier l'adresse email" 
            sublabel={user?.email || "Non défini"}
            onClick={() => setIsEmailDialogOpen(true)}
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
        </SectionAccordion>

        {/* ========== 2. PRÉFÉRENCES ========== */}
        <SectionAccordion
          icon={Settings2}
          title="Préférences"
          isOpen={isPreferencesOpen}
          onOpenChange={setIsPreferencesOpen}
        >
          <ContentPreference />

          <CollapsibleSettingItem
            icon={Bell}
            label="Notifications"
            sublabel="Gérer les alertes"
            isOpen={isNotificationsOpen}
            onOpenChange={setIsNotificationsOpen}
          >
            <UserNotifications isEmbedded />
          </CollapsibleSettingItem>

          <SettingItem 
            icon={Globe} 
            label="Langue & thème" 
            sublabel="Apparence de l'application"
            onClick={() => toast({ title: "Bientôt disponible", description: "Cette fonctionnalité arrive prochainement" })}
          />

          <CollapsibleSettingItem
            icon={UserX}
            iconColor="text-destructive"
            iconBg="bg-destructive/10"
            label="Utilisateurs bloqués"
            sublabel="Gérer les blocages"
            isOpen={isBlockedUsersOpen}
            onOpenChange={setIsBlockedUsersOpen}
          >
            <BlockedUsersSection compact />
          </CollapsibleSettingItem>
        </SectionAccordion>

        {/* ========== 3. SÉCURITÉ & CONFIDENTIALITÉ ========== */}
        <SectionAccordion
          icon={Lock}
          title="Sécurité & confidentialité"
          isOpen={isSecurityOpen}
          onOpenChange={setIsSecurityOpen}
        >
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

          <div className="pt-2 space-y-1">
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
        </SectionAccordion>

        {/* ========== 4. AIDE ========== */}
        <SectionAccordion
          icon={HelpCircle}
          title="Aide"
          isOpen={isHelpOpen}
          onOpenChange={setIsHelpOpen}
        >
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
        </SectionAccordion>
      </div>

      {/* Dialogs */}
      <ChangeEmailDialog
        open={isEmailDialogOpen}
        onOpenChange={setIsEmailDialogOpen}
        currentEmail={user?.email || ""}
      />
      <ChangePasswordDialog
        open={isPasswordDialogOpen}
        onOpenChange={setIsPasswordDialogOpen}
      />
      <DeleteAccountDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      />
    </section>
  );
};

export default UserSettings;