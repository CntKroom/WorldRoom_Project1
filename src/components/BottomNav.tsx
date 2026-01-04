import { useState } from "react";
import { Radio, ShoppingBag, Search, User, Scale } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import AuthPromptDialog from "@/components/AuthPromptDialog";

interface BottomNavProps {
  onRulesClick: () => void;
}

const BottomNav = ({ onRulesClick }: BottomNavProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  // Creator link removed - access only through profile page
  const navItems = [
    { icon: User, label: "Profil", path: "/profile", requiresAuth: true },
    { icon: ShoppingBag, label: "Shop", path: "/shop", requiresAuth: true },
    { icon: Radio, label: "Live", path: "/", requiresAuth: false },
    { icon: Search, label: "Recherche", path: "/search", requiresAuth: true },
    { icon: Scale, label: "Règles\n& Légal", onClick: onRulesClick, requiresAuth: false },
  ];

  const handleClick = (item: typeof navItems[0]) => {
    if (item.onClick) {
      item.onClick();
    } else if (item.path) {
      // Check if auth is required and user is not logged in
      if (item.requiresAuth && !user) {
        setShowAuthPrompt(true);
        return;
      }
      navigate(item.path);
    }
  };

  return (
    <>
      {/* Mobile/Tablet Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-t border-border/50 lg:hidden">
        <div className="flex items-center justify-around py-3 px-4">
          {navItems.map((item, index) => {
            const isActive = item.path ? location.pathname === item.path : false;
            return (
              <button
                key={index}
                onClick={() => handleClick(item)}
                className={cn(
                  "flex flex-col items-center gap-1 transition-all duration-200 select-none bg-transparent outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 active:bg-transparent [-webkit-tap-highlight-color:transparent]",
                  isActive ? "text-crimson" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <item.icon className={cn("w-6 h-6", isActive && "glow-crimson-icon")} />
                <span className="text-xs whitespace-pre-wrap text-center leading-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Desktop Right Side Stacked Nav */}
      <nav className="hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 z-50 flex-col gap-2 bg-background/80 backdrop-blur-lg border border-border/50 rounded-2xl p-3">
        {navItems.map((item, index) => {
          const isActive = item.path ? location.pathname === item.path : false;
          return (
            <button
              key={index}
              onClick={() => handleClick(item)}
              className={cn(
                "flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-200 select-none bg-transparent outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 active:bg-transparent [-webkit-tap-highlight-color:transparent] hover:bg-muted/50",
                isActive ? "text-crimson" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className={cn("w-5 h-5", isActive && "glow-crimson-icon")} />
              <span className="text-[10px] whitespace-pre-wrap text-center leading-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Auth Prompt Dialog */}
      <AuthPromptDialog 
        open={showAuthPrompt} 
        onOpenChange={setShowAuthPrompt}
        title="Connectez-vous pour continuer"
        description="Créez un compte ou connectez-vous pour accéder à toutes les fonctionnalités de l'application."
      />
    </>
  );
};

export default BottomNav;
