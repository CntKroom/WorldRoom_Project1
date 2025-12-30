import { useEffect, useState } from "react";
import { Coins } from "lucide-react";
import { cn } from "@/lib/utils";

interface FlyingCoin {
  id: number;
  x: number;
  delay: number;
  size: number;
}

interface FlyingCoinsProps {
  amount: number;
  onComplete?: () => void;
}

const FlyingCoins = ({ amount, onComplete }: FlyingCoinsProps) => {
  const [coins, setCoins] = useState<FlyingCoin[]>([]);
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    // Generate coins based on amount (max 20 coins for performance)
    const coinCount = Math.min(Math.max(Math.floor(amount / 5), 3), 20);
    
    const newCoins: FlyingCoin[] = Array.from({ length: coinCount }, (_, i) => ({
      id: i,
      x: Math.random() * 60 - 30, // Random horizontal spread
      delay: Math.random() * 0.3, // Staggered start
      size: 16 + Math.random() * 12, // Random size 16-28px
    }));
    
    setCoins(newCoins);

    // Cleanup after animation
    const timer = setTimeout(() => {
      setIsAnimating(false);
      onComplete?.();
    }, 1200);

    return () => clearTimeout(timer);
  }, [amount, onComplete]);

  if (!isAnimating) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {coins.map((coin) => (
        <div
          key={coin.id}
          className={cn(
            "absolute",
            "animate-[fly-to-center_0.8s_ease-out_forwards]"
          )}
          style={{
            right: "100px",
            bottom: "280px",
            animationDelay: `${coin.delay}s`,
            transform: `translateX(${coin.x}px)`,
          }}
        >
          <Coins 
            className="text-gold drop-shadow-lg"
            style={{ 
              width: coin.size, 
              height: coin.size,
              filter: "drop-shadow(0 0 8px hsl(var(--gold) / 0.6))"
            }}
          />
        </div>
      ))}
    </div>
  );
};

export default FlyingCoins;
