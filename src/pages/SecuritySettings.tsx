import { useState } from "react";
import { Helmet } from "react-helmet";
import { ArrowLeft, Mail, Lock, Trash2, Shield, FileText, History, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  ChangeEmailDialog,
  ChangePasswordDialog,
  DeleteAccountDialog,
  TwoFactorSection,
  GDPRSection,
  LoginHistorySection,
} from "@/components/security";

const SecuritySettings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  const [is2FAOpen, setIs2FAOpen] = useState(false);
  const [isGDPROpen, setIsGDPROpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <>
      <Helmet>
        <title>Sécurité | Velours</title>
        <meta name="description" content="Gérez la sécurité de votre compte Velours" />
      </Helmet>

      <main className="min-h-screen bg-background">
        {/* Fixed header */}
        <header className="fixed top-0 left-0 right-0 z-50 p-4 bg-background/80 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              className="rounded-full bg-card/40 border border-border/40 text-foreground/80 hover:text-foreground hover:bg-card/60"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold text-foreground">Sécurité</h1>
          </div>
        </header>

        <div className="pt-20 pb-24 px-4">
          <div className="max-w-lg mx-auto space-y-4">
            {/* Modifier l'email */}
            <button
              onClick={() => setIsEmailDialogOpen(true)}
              className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-primary" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-foreground">Modifier l'adresse email</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
              </div>
            </button>

            {/* Modifier le mot de passe */}
            <button
              onClick={() => setIsPasswordDialogOpen(true)}
              className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-gold" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-foreground">Modifier le mot de passe</p>
                  <p className="text-xs text-muted-foreground">Dernière modification : jamais</p>
                </div>
              </div>
            </button>

            {/* 2FA Section - Collapsible */}
            <Collapsible open={is2FAOpen} onOpenChange={setIs2FAOpen}>
              <CollapsibleTrigger asChild>
                <button className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                      <Shield className="w-5 h-5 text-green-500" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-foreground">Sécurité du compte</p>
                      <p className="text-xs text-muted-foreground">Authentification à deux facteurs</p>
                    </div>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${is2FAOpen ? "rotate-180" : ""}`} />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3 px-1">
                <TwoFactorSection />
              </CollapsibleContent>
            </Collapsible>

            {/* GDPR Section - Collapsible */}
            <Collapsible open={isGDPROpen} onOpenChange={setIsGDPROpen}>
              <CollapsibleTrigger asChild>
                <button className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-400" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-foreground">Données personnelles</p>
                      <p className="text-xs text-muted-foreground">RGPD, consentements et export</p>
                    </div>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${isGDPROpen ? "rotate-180" : ""}`} />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3 px-1">
                <GDPRSection />
              </CollapsibleContent>
            </Collapsible>

            {/* Login History - Collapsible */}
            <Collapsible open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
              <CollapsibleTrigger asChild>
                <button className="w-full flex items-center justify-between py-4 px-4 bg-card/30 rounded-xl hover:bg-card/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-plum/30 flex items-center justify-center">
                      <History className="w-5 h-5 text-plum-light" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-foreground">Activité du compte</p>
                      <p className="text-xs text-muted-foreground">Historique et sessions actives</p>
                    </div>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${isHistoryOpen ? "rotate-180" : ""}`} />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3 px-1">
                <LoginHistorySection />
              </CollapsibleContent>
            </Collapsible>

            {/* Danger Zone */}
            <div className="pt-6 mt-6 border-t border-border/30">
              <h3 className="text-sm font-medium text-destructive mb-3">Zone de danger</h3>
              <button
                onClick={() => setIsDeleteDialogOpen(true)}
                className="w-full flex items-center justify-between py-4 px-4 bg-destructive/5 border border-destructive/20 rounded-xl hover:bg-destructive/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                    <Trash2 className="w-5 h-5 text-destructive" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-destructive">Supprimer mon compte</p>
                    <p className="text-xs text-muted-foreground">Action irréversible</p>
                  </div>
                </div>
              </button>
            </div>
          </div>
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
      </main>
    </>
  );
};

export default SecuritySettings;
