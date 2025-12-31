import { useState } from "react";
import { ArrowLeft, Coins, Sparkles, Star, Gem, Loader2, TvMinimalPlay } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import BottomNav from "@/components/BottomNav";
import RulesModal from "@/components/RulesModal";
import { KoiCoinsCounter } from "@/components/KoiCoinsCounter";
import { useAuth } from "@/hooks/useAuth";
import { useKoiCoins } from "@/hooks/useKoiCoins";
import { toast } from "@/hooks/use-toast";

interface CoinPack {
  id: string;
  name: string;
  coins: number;
  price: number;
  pricePerCoin: number;
  discount: number | null;
  icon?: React.ReactNode;
  featured?: boolean;
}

interface AdFreePack {
  id: string;
  name: string;
  duration: string;
  price: number;
  featured?: boolean;
}

const coinPacks: CoinPack[] = [
  {
    id: "mini",
    name: "Mini",
    coins: 20,
    price: 2.99,
    pricePerCoin: 0.15,
    discount: null,
  },
  {
    id: "starter",
    name: "Starter",
    coins: 100,
    price: 10.99,
    pricePerCoin: 0.11,
    discount: null,
  },
  {
    id: "small",
    name: "Small",
    coins: 250,
    price: 24.99,
    pricePerCoin: 0.10,
    discount: 9,
  },
  {
    id: "medium",
    name: "Medium",
    coins: 500,
    price: 48.99,
    pricePerCoin: 0.098,
    discount: 11,
  },
  {
    id: "large",
    name: "Large",
    coins: 1000,
    price: 94.99,
    pricePerCoin: 0.095,
    discount: 14,
  },
  {
    id: "xl",
    name: "XL",
    coins: 2500,
    price: 224.99,
    pricePerCoin: 0.09,
    discount: 18,
    icon: <Star className="w-4 h-4 text-gold" />,
    featured: true,
  },
  {
    id: "xxl",
    name: "XXL",
    coins: 5000,
    price: 439.99,
    pricePerCoin: 0.088,
    discount: 20,
    icon: <Gem className="w-4 h-4 text-gold" />,
    featured: true,
  },
];

const adFreePacks: AdFreePack[] = [
  { id: "ad-1day", name: "1 Jour", duration: "1 jour", price: 2.99 },
  { id: "ad-7days", name: "1 Semaine", duration: "7 jours", price: 10.99 },
  { id: "ad-1month", name: "1 Mois", duration: "1 mois", price: 24.99 },
  { id: "ad-3months", name: "3 Mois", duration: "3 mois", price: 48.99 },
  { id: "ad-6months", name: "6 Mois", duration: "6 mois", price: 94.99 },
  { id: "ad-1year", name: "1 An", duration: "1 an", price: 224.99, featured: true },
  { id: "ad-lifetime", name: "À Vie", duration: "à vie", price: 439.99, featured: true },
];

const Shop = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addCoins, isProcessing } = useKoiCoins();
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [selectedPack, setSelectedPack] = useState<CoinPack | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isPurchaseSuccess, setIsPurchaseSuccess] = useState(false);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [purchasedCoins, setPurchasedCoins] = useState<number>(0);

  const handleBuyClick = (pack: CoinPack) => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Veuillez vous connecter pour acheter des Koi Coins.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }
    setSelectedPack(pack);
    setIsConfirmOpen(true);
  };

  const handleConfirmPurchase = async () => {
    if (!selectedPack || !user) return;
    
    // Use secure server-side function for adding coins
    const result = await addCoins(selectedPack.coins, {
      pack_id: selectedPack.id,
      pack_name: selectedPack.name,
      price: selectedPack.price,
    });
    
    if (!result.success) {
      toast({
        title: "Erreur",
        description: result.error || "L'achat a échoué. Veuillez réessayer.",
        variant: "destructive",
      });
      return;
    }
    
    // Success - close confirm, show success
    setPurchasedCoins(selectedPack.coins);
    setIsConfirmOpen(false);
    setIsPurchaseSuccess(true);
    
    // Reset success state after animation
    setTimeout(() => {
      setIsPurchaseSuccess(false);
      setSelectedPack(null);
      setPurchasedCoins(0);
    }, 3000);
  };

  const formatPrice = (price: number) => {
    return price.toFixed(2).replace(".", ",") + " €";
  };

  const formatPricePerCoin = (price: number) => {
    return price.toFixed(3).replace(".", ",") + " €";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-lg border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 sm:gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/")}
                className="text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl sm:text-2xl font-serif text-foreground">Shop</h1>
                <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">
                  Achetez des Koi Coins pour soutenir vos créateurs préférés
                </p>
              </div>
            </div>
            
            {/* Koi Coins Counter - Responsive */}
            <div className="block sm:hidden">
              <KoiCoinsCounter variant="minimal" />
            </div>
            <div className="hidden sm:block lg:hidden">
              <KoiCoinsCounter variant="compact" />
            </div>
            <div className="hidden lg:block">
              <KoiCoinsCounter variant="default" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8 pb-24 lg:pb-8">
        {/* Intro Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/10 border border-gold/20 mb-4">
            <Coins className="w-5 h-5 text-gold" />
            <span className="text-gold font-medium">Koi Coins</span>
          </div>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Débloquez des interactions exclusives et montrez votre soutien à vos créateurs favoris.
          </p>
        </div>

        {/* Packs Table */}
        <div className="rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-border/50 hover:bg-transparent">
                <TableHead className="text-muted-foreground font-medium">Pack</TableHead>
                <TableHead className="text-muted-foreground font-medium text-right">Coins</TableHead>
                <TableHead className="text-muted-foreground font-medium text-right">Prix total</TableHead>
                <TableHead className="text-muted-foreground font-medium text-right hidden sm:table-cell">Prix / coin</TableHead>
                <TableHead className="text-muted-foreground font-medium text-center">Réduction</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coinPacks.map((pack) => (
                <TableRow
                  key={pack.id}
                  className={cn(
                    "border-b border-border/30 transition-all duration-200 cursor-pointer",
                    hoveredRow === pack.id && "bg-muted/30",
                    pack.featured && "bg-gold/5"
                  )}
                  onMouseEnter={() => setHoveredRow(pack.id)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {pack.icon}
                      <span className={cn(pack.featured && "text-gold")}>
                        {pack.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Coins className="w-4 h-4 text-gold" />
                      <span className="font-medium">{pack.coins.toLocaleString("fr-FR")}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatPrice(pack.price)}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground hidden sm:table-cell">
                    {formatPricePerCoin(pack.pricePerCoin)}
                  </TableCell>
                  <TableCell className="text-center">
                    {pack.discount ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-crimson/20 text-crimson-glow">
                        –{pack.discount}%
                      </span>
                    ) : (
                      <span className="text-muted-foreground/50">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      onClick={() => handleBuyClick(pack)}
                      className={cn(
                        "transition-all duration-200",
                        pack.featured
                          ? "bg-gold hover:bg-gold/90 text-background glow-gold"
                          : "bg-crimson hover:bg-crimson-glow text-foreground"
                      )}
                      size="sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                      Acheter
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Ad-Free Section */}
        <div className="mt-12">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-crimson/10 border border-crimson/20 mb-4">
              <div className="relative">
                <TvMinimalPlay className="w-5 h-5 text-crimson" />
                <div className="absolute -top-0.5 -right-0.5 w-3 h-3 flex items-center justify-center">
                  <span className="text-crimson font-bold text-[10px]">✕</span>
                </div>
              </div>
              <span className="text-crimson font-medium">Sans Publicités</span>
            </div>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Profitez d'une expérience sans interruption publicitaire.
            </p>
          </div>

          <div className="rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border/50 hover:bg-transparent">
                  <TableHead className="text-muted-foreground font-medium">Durée</TableHead>
                  <TableHead className="text-muted-foreground font-medium text-right">Prix</TableHead>
                  <TableHead className="text-right"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {adFreePacks.map((pack) => (
                  <TableRow
                    key={pack.id}
                    className={cn(
                      "border-b border-border/30 transition-all duration-200 cursor-pointer",
                      hoveredRow === pack.id && "bg-muted/30",
                      pack.featured && "bg-crimson/5"
                    )}
                    onMouseEnter={() => setHoveredRow(pack.id)}
                    onMouseLeave={() => setHoveredRow(null)}
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <TvMinimalPlay className={cn("w-4 h-4", pack.featured ? "text-crimson" : "text-muted-foreground")} />
                          <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 flex items-center justify-center">
                            <span className={cn("font-bold text-[8px]", pack.featured ? "text-crimson" : "text-muted-foreground")}>✕</span>
                          </div>
                        </div>
                        <span className={cn(pack.featured && "text-crimson")}>
                          {pack.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatPrice(pack.price)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        onClick={() => {
                          if (!user) {
                            toast({
                              title: "Connexion requise",
                              description: "Veuillez vous connecter pour acheter.",
                              variant: "destructive",
                            });
                            navigate("/auth");
                            return;
                          }
                          toast({
                            title: "Fonctionnalité bientôt disponible",
                            description: `L'achat sans pub ${pack.duration} sera disponible prochainement.`,
                          });
                        }}
                        className={cn(
                          "transition-all duration-200",
                          pack.featured
                            ? "bg-crimson hover:bg-crimson-glow text-foreground glow-crimson"
                            : "bg-muted hover:bg-muted/80 text-foreground"
                        )}
                        size="sm"
                      >
                        <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                        Acheter
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Info Note */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          Les achats sont non remboursables. Voir nos conditions d'utilisation.
        </p>
      </main>

      {/* Confirmation Dialog */}
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border/50">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Confirmer votre achat</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Vous êtes sur le point d'acheter le pack suivant :
            </DialogDescription>
          </DialogHeader>
          
          {selectedPack && (
            <div className="py-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border/30">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center">
                    <Coins className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <p className="font-medium flex items-center gap-1.5">
                      {selectedPack.icon}
                      {selectedPack.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {selectedPack.coins.toLocaleString("fr-FR")} Koi Coins
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-medium text-gold">
                    {formatPrice(selectedPack.price)}
                  </p>
                  {selectedPack.discount && (
                    <p className="text-xs text-crimson-glow">
                      –{selectedPack.discount}% de réduction
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="ghost"
              onClick={() => setIsConfirmOpen(false)}
              className="text-muted-foreground"
              disabled={isProcessing}
            >
              Annuler
            </Button>
            <Button
              onClick={handleConfirmPurchase}
              className="bg-gold hover:bg-gold/90 text-background glow-gold"
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Traitement...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Confirmer l'achat
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog open={isPurchaseSuccess} onOpenChange={setIsPurchaseSuccess}>
        <DialogContent className="sm:max-w-md bg-card border-border/50">
          <div className="flex flex-col items-center py-6 text-center">
            <div className="relative w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center mb-4">
              <Coins className="w-8 h-8 text-gold animate-bounce" />
              {/* Animated coins effect */}
              <div className="absolute inset-0 animate-ping">
                <div className="w-full h-full rounded-full bg-gold/30" />
              </div>
            </div>
            <h3 className="text-xl font-serif text-foreground mb-2">
              Achat réussi !
            </h3>
            <p className="text-muted-foreground">
              <span className="text-gold font-semibold">+{purchasedCoins.toLocaleString("fr-FR")}</span> Koi Coins ont été ajoutés à votre compte.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bottom Navigation */}
      <BottomNav onRulesClick={() => setIsRulesOpen(true)} />

      {/* Rules Modal */}
      <RulesModal 
        isOpen={isRulesOpen} 
        onClose={() => setIsRulesOpen(false)} 
      />
    </div>
  );
};

export default Shop;
