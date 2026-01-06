import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { ArrowLeft, User, Settings2, Lock, HelpCircle, History, Video, LogOut, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import CreatorDonationsHistory from "@/components/profile/CreatorDonationsHistory";
import LivesHistory from "@/components/profile/LivesHistory";

const CreatorSettings = () => {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [showDonationsHistory, setShowDonationsHistory] = useState(false);
  const [showLivesHistory, setShowLivesHistory] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <>
      <Helmet>
        <title>Gestion du compte | Créateur</title>
        <meta name="description" content="Gérez les paramètres de votre compte créateur" />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/50">
          <div className="flex items-center justify-between px-4 py-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/creator")}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-serif font-medium">Gestion du compte</h1>
            <div className="w-10" />
          </div>
        </header>

        <main className="p-4 pb-24 space-y-4">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Paramètres</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border/10 p-0">
              <button 
                onClick={() => navigate("/settings/account")}
                className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Compte</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>

              <button 
                onClick={() => navigate("/settings/preferences")}
                className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Settings2 className="w-5 h-5 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Préférences</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>

              <button 
                onClick={() => navigate("/settings/security")}
                className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Sécurité & confidentialité</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>

              <button 
                onClick={() => navigate("/settings/help")}
                className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <HelpCircle className="w-5 h-5 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Aide</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Historique</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border/10 p-0">
              <button 
                onClick={() => setShowDonationsHistory(true)}
                className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <History className="w-5 h-5 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Historique des dons</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>

              <button 
                onClick={() => setShowLivesHistory(true)}
                className="w-full flex items-center justify-between py-3 px-4 hover:bg-background/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Video className="w-5 h-5 text-crimson" />
                  <span className="text-sm font-semibold text-foreground">Historique des lives</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-0">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-between py-3 px-4 hover:bg-destructive/10 transition-colors text-destructive"
              >
                <div className="flex items-center gap-3">
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm font-semibold">Se déconnecter</span>
                </div>
              </button>
            </CardContent>
          </Card>
        </main>

        {/* Donations History Modal */}
        <CreatorDonationsHistory
          isOpen={showDonationsHistory}
          onClose={() => setShowDonationsHistory(false)}
        />

        {/* Lives History Modal */}
        <LivesHistory
          isOpen={showLivesHistory}
          onClose={() => setShowLivesHistory(false)}
        />
      </div>
    </>
  );
};

export default CreatorSettings;
