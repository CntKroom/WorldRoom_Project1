import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import BottomNav from "@/components/BottomNav";
import UserKoiCoins from "@/components/profile/UserKoiCoins";
import UserBadges from "@/components/profile/UserBadges";
import UserProgression from "@/components/profile/UserProgression";
import UserFavorites from "@/components/profile/UserFavorites";
import UserSubscriptions from "@/components/profile/UserSubscriptions";
import { UserConversations } from "@/components/messaging";

import RulesModal from "@/components/RulesModal";

const PersonalSpace = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [totalXp, setTotalXp] = useState(0);
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("total_xp")
        .eq("id", user.id)
        .maybeSingle();

      if (data) {
        setTotalXp(data.total_xp || 0);
      }
    };

    fetchProfile();
  }, [user]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Chargement...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <>
      <Helmet>
        <title>Mon espace personnel - Velours</title>
        <meta name="description" content="Gérez votre portefeuille, vos badges, votre progression et vos favoris." />
      </Helmet>

      <div className="min-h-screen bg-background pb-24 lg:pb-8">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-lg border-b border-border/50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate(-1)}
                className="text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl sm:text-2xl font-serif text-foreground">
                  Mon espace personnel
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Portefeuille, badges, progression et favoris
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          <UserKoiCoins />
          <UserConversations />
          <UserBadges />
          <UserProgression totalXp={totalXp} />
          <UserFavorites />
          <UserSubscriptions />
        </main>

        <BottomNav onRulesClick={() => setIsRulesOpen(true)} />
        <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
      </div>
    </>
  );
};

export default PersonalSpace;
