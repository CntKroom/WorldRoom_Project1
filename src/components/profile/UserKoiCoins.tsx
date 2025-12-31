import { Button } from "@/components/ui/button";
import { KoiCoinsCounter } from "@/components/KoiCoinsCounter";
import { useNavigate } from "react-router-dom";

const UserKoiCoins = () => {
  const navigate = useNavigate();

  return (
    <section className="px-6 mb-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">
        Mon Portefeuille
      </h3>
      <div className="bg-gradient-to-br from-card/80 via-card/60 to-velvet/30 backdrop-blur-sm border border-gold/20 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gold/20 flex items-center justify-center">
              <KoiCoinsCounter variant="inline" className="!p-0" />
            </div>
            <div>
              <p className="text-foreground font-medium">Koi Coins</p>
              <p className="text-xs text-muted-foreground">Utilisez-les pour soutenir vos créateurs favoris</p>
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
    </section>
  );
};

export default UserKoiCoins;