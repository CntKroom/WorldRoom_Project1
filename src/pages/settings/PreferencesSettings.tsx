import { ArrowLeft, Bell, Globe, UserX, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { toast } from "@/hooks/use-toast";
import ContentPreference from "@/components/profile/ContentPreference";
import UserNotifications from "@/components/profile/UserNotifications";
import BlockedUsersSection from "@/components/profile/BlockedUsersSection";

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

const PreferencesSettings = () => {
  const navigate = useNavigate();
  
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isBlockedUsersOpen, setIsBlockedUsersOpen] = useState(false);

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
          <h1 className="text-lg font-semibold">Préférences</h1>
        </div>
      </header>

      <main className="px-4 py-6 space-y-3">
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
      </main>
    </div>
  );
};

export default PreferencesSettings;
