import { useState } from "react";
import { ChevronDown, ChevronUp, Coins, Award, TrendingUp, Heart, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useNavigate } from "react-router-dom";
import UserBadges from "./UserBadges";
import UserProgression from "./UserProgression";
import UserFavorites from "./UserFavorites";
import UserSubscriptions from "./UserSubscriptions";
import { KoiCoinsCounter } from "@/components/KoiCoinsCounter";

interface CreatorPersonalSectionProps {
  koiCoins: number;
  totalXp: number;
}

const CreatorPersonalSection = ({ koiCoins, totalXp }: CreatorPersonalSectionProps) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className="w-full h-auto py-4 px-4 justify-between hover:bg-card/80"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center">
                <Coins className="w-5 h-5 text-gold" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Mon espace personnel</p>
                <p className="text-xs text-muted-foreground">
                  {koiCoins.toLocaleString()} Koi Coins • Badges, progression, favoris
                </p>
              </div>
            </div>
            {isOpen ? (
              <ChevronUp className="w-5 h-5 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-5 h-5 text-muted-foreground" />
            )}
          </Button>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="pt-0 pb-4 space-y-4">
            {/* Wallet Section */}
            <div className="bg-gradient-to-br from-card/80 via-card/60 to-velvet/30 border border-gold/20 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <KoiCoinsCounter variant="inline" className="!p-0" />
                  <div>
                    <p className="text-foreground font-medium">Koi Coins</p>
                    <p className="text-xs text-muted-foreground">Soutenez vos créateurs favoris</p>
                  </div>
                </div>
                <Button 
                  onClick={() => navigate("/shop")}
                  size="sm"
                  className="bg-gold hover:bg-gold-bright text-accent-foreground font-medium"
                >
                  Acheter
                </Button>
              </div>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-4 gap-2">
              <button 
                className="flex flex-col items-center gap-1 p-3 rounded-lg bg-card/30 hover:bg-card/50 transition-colors"
                onClick={() => {}}
              >
                <Award className="w-5 h-5 text-gold" />
                <span className="text-xs text-muted-foreground">Badges</span>
              </button>
              <button 
                className="flex flex-col items-center gap-1 p-3 rounded-lg bg-card/30 hover:bg-card/50 transition-colors"
                onClick={() => {}}
              >
                <TrendingUp className="w-5 h-5 text-plum-light" />
                <span className="text-xs text-muted-foreground">Progression</span>
              </button>
              <button 
                className="flex flex-col items-center gap-1 p-3 rounded-lg bg-card/30 hover:bg-card/50 transition-colors"
                onClick={() => {}}
              >
                <Heart className="w-5 h-5 text-crimson" />
                <span className="text-xs text-muted-foreground">Favoris</span>
              </button>
              <button 
                className="flex flex-col items-center gap-1 p-3 rounded-lg bg-card/30 hover:bg-card/50 transition-colors"
                onClick={() => {}}
              >
                <CreditCard className="w-5 h-5 text-gold" />
                <span className="text-xs text-muted-foreground">Abonnements</span>
              </button>
            </div>

            {/* Content Sections */}
            <div className="space-y-0">
              <UserBadges />
              <UserProgression totalXp={totalXp} />
              <UserFavorites />
              <UserSubscriptions />
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};

export default CreatorPersonalSection;
