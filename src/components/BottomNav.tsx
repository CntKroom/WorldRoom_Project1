import { Home, Gift, Search, User, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate, useLocation } from "react-router-dom";

interface BottomNavProps {
  onRulesClick: () => void;
}

const BottomNav = ({ onRulesClick }: BottomNavProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: User, label: "Profil", path: "/profile" },
    { icon: Gift, label: "Cadeaux", path: "/gifts" },
    { icon: Home, label: "Accueil", path: "/" },
    { icon: Search, label: "Recherche", path: "/search" },
    { icon: Shield, label: "Règles", onClick: onRulesClick },
  ];

  const handleClick = (item: typeof navItems[0]) => {
    if (item.onClick) {
      item.onClick();
    } else if (item.path) {
      navigate(item.path);
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-t border-border/50">
      <div className="flex items-center justify-around py-3 px-4">
        {navItems.map((item, index) => {
          const isActive = item.path ? location.pathname === item.path : false;
          return (
            <button
              key={index}
              onClick={() => handleClick(item)}
              className={cn(
                "flex flex-col items-center gap-1 transition-all duration-200 outline-none focus:outline-none focus-visible:outline-none",
                isActive ? "text-crimson" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon 
                className={cn(
                  "w-6 h-6",
                  isActive && "glow-crimson"
                )} 
              />
              <span className="text-xs">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
