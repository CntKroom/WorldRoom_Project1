import { Home, Heart, Bell, User, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

interface BottomNavProps {
  onRulesClick: () => void;
}

const BottomNav = ({ onRulesClick }: BottomNavProps) => {
  const navItems = [
    { icon: Home, label: "Accueil", isActive: true },
    { icon: Heart, label: "Favoris", isActive: false },
    { icon: Bell, label: "Notifications", isActive: false },
    { icon: Shield, label: "Règles", isActive: false, onClick: onRulesClick },
    { icon: User, label: "Profil", isActive: false },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-t border-border/50">
      <div className="flex items-center justify-around py-3 px-4">
        {navItems.map((item, index) => (
          <button
            key={index}
            onClick={item.onClick}
            className={cn(
              "flex flex-col items-center gap-1 transition-all duration-200",
              item.isActive ? "text-crimson" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <item.icon 
              className={cn(
                "w-6 h-6",
                item.isActive && "glow-crimson"
              )} 
            />
            <span className="text-xs">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
