import { useState } from "react";
import { 
  User, 
  Mail, 
  Receipt, 
  Ban,
  Settings2,
  Eye,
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
import { useNoAds } from "@/hooks/useNoAds";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

// Reusable setting item component
const SettingItem = ({ 
  icon: Icon, 
  iconColor = "text-foreground",
  iconBg = "bg-muted/30",
  label, 
  sublabel,
  rightContent,
  onClick 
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
    className="w-full flex items-center justify-between py-3 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors"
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

// Section header component
const SectionHeader = ({ icon: Icon, title }: { icon: React.ElementType; title: string }) => (
  <div className="flex items-center gap-2 mb-3 mt-6 first:mt-0">
    <Icon className="w-4 h-4 text-muted-foreground" />
    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</h4>
  </div>
);

const UserSettings = () => {
  const [isBlockedUsersOpen, setIsBlockedUsersOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { isActive, isLifetime, remainingText, isLoading } = useNoAds();

  const getNoAdsDisplayText = () => {
    if (isLoading) return "...";
    if (isLifetime) return "∞";
    if (isActive && remainingText) return remainingText;
    return "Inactif";
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate("/auth");
      toast({ title: "Déconnexion réussie" });
    } catch (error) {
      toast({ title: "Erreur lors de la déconnexion", variant: "destructive" });
    }
  };

  return (
    <section className="px-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
        Gestion du compte
      </h3>
      
      <div className="space-y-1">
        {/* ========== 1. COMPTE ========== */}
        <SectionHeader icon={User} title="Compte" />
        
        <SettingItem 
          icon={Mail} 
          label="Modifier l'adresse email" 
          sublabel="Changer votre email de connexion"
          onClick={() => navigate("/security")}
        />
        
        <SettingItem 
          icon={Receipt} 
          label="Historique d'achat" 
          sublabel="Consulter vos transactions"
          onClick={() => navigate("/settings")}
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

        {/* ========== 2. PRÉFÉRENCES ========== */}
        <SectionHeader icon={Settings2} title="Préférences" />
        
        <ContentPreference />

        {/* Notifications - Collapsible */}
        <Collapsible open={isNotificationsOpen} onOpenChange={setIsNotificationsOpen}>
          <CollapsibleTrigger className="w-full flex items-center justify-between py-3 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-muted/30 flex items-center justify-center">
                <Bell className="w-4 h-4 text-foreground" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Notifications</p>
                <p className="text-xs text-muted-foreground">Gérer les alertes</p>
              </div>
            </div>
            {isNotificationsOpen ? (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <div className="bg-card/20 rounded-xl p-4">
              <UserNotifications />
            </div>
          </CollapsibleContent>
        </Collapsible>

        <SettingItem 
          icon={Globe} 
          label="Langue & thème" 
          sublabel="Apparence de l'application"
          onClick={() => navigate("/settings")}
        />

        {/* Blocked Users - Collapsible */}
        <Collapsible open={isBlockedUsersOpen} onOpenChange={setIsBlockedUsersOpen}>
          <CollapsibleTrigger className="w-full flex items-center justify-between py-3 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-destructive/10 flex items-center justify-center">
                <UserX className="w-4 h-4 text-destructive" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Utilisateurs bloqués</p>
                <p className="text-xs text-muted-foreground">Gérer les blocages</p>
              </div>
            </div>
            {isBlockedUsersOpen ? (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <div className="bg-card/20 rounded-xl p-4">
              <BlockedUsersSection compact />
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* ========== 3. SÉCURITÉ & CONFIDENTIALITÉ ========== */}
        <SectionHeader icon={Lock} title="Sécurité & confidentialité" />
        
        <SettingItem 
          icon={Lock} 
          label="Modifier le mot de passe" 
          sublabel="Changer votre mot de passe"
          onClick={() => navigate("/security")}
        />
        
        <SettingItem 
          icon={Shield} 
          label="Authentification à deux facteurs" 
          sublabel="Activer la double authentification"
          onClick={() => navigate("/security")}
        />
        
        <SettingItem 
          icon={Database} 
          label="Mes données personnelles" 
          sublabel="Télécharger ou supprimer vos données"
          onClick={() => navigate("/security")}
        />
        
        <SettingItem 
          icon={FileCheck} 
          label="Gérer mes consentements" 
          sublabel="Cookies, marketing, analytics"
          onClick={() => navigate("/security")}
        />
        
        <SettingItem 
          icon={Activity} 
          label="Historique de connexion" 
          sublabel="Voir l'activité de votre compte"
          onClick={() => navigate("/security")}
        />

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
          
          <button 
            onClick={() => navigate("/security")}
            className="w-full flex items-center gap-3 py-3 px-4 bg-card/30 rounded-xl hover:bg-destructive/10 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-destructive/10 flex items-center justify-center">
              <Trash2 className="w-4 h-4 text-destructive" />
            </div>
            <span className="text-sm font-medium text-destructive">Supprimer le compte</span>
          </button>
        </div>

        {/* ========== 4. AIDE ========== */}
        <SectionHeader icon={HelpCircle} title="Aide" />
        
        <Collapsible open={isHelpOpen} onOpenChange={setIsHelpOpen}>
          <CollapsibleTrigger className="w-full flex items-center justify-between py-3 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-blue-500/10 flex items-center justify-center">
                <HelpCircle className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Support & feedback</p>
                <p className="text-xs text-muted-foreground">Contactez-nous</p>
              </div>
            </div>
            {isHelpOpen ? (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <div className="bg-card/20 rounded-xl p-3 space-y-1">
              <button className="w-full flex items-center gap-3 py-2.5 px-4 bg-card/20 rounded-lg hover:bg-card/40 transition-colors">
                <AlertTriangle className="w-4 h-4 text-orange-400" />
                <span className="text-sm text-foreground">Signaler un problème</span>
              </button>
              <button className="w-full flex items-center gap-3 py-2.5 px-4 bg-card/20 rounded-lg hover:bg-card/40 transition-colors">
                <MessageSquare className="w-4 h-4 text-green-400" />
                <span className="text-sm text-foreground">Donnez-nous votre avis</span>
              </button>
            </div>
          </CollapsibleContent>
        </Collapsible>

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
      </div>
    </section>
  );
};

export default UserSettings;
