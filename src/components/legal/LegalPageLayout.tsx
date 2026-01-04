/**
 * LegalPageLayout - Composant réutilisable pour les pages légales
 * Centralise le header et le layout commun à toutes les pages légales
 */

import { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface LegalPageLayoutProps {
  title: string;
  lastUpdated?: string;
  children: ReactNode;
}

const LegalPageLayout = ({ title, lastUpdated, children }: LegalPageLayoutProps) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-serif text-xl font-medium">{title}</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 pb-24 lg:pb-8">
        <div className="prose prose-invert prose-sm sm:prose-base max-w-none">
          {lastUpdated && (
            <p className="text-muted-foreground text-sm">Dernière mise à jour : {lastUpdated}</p>
          )}
          {children}
        </div>
      </div>
    </div>
  );
};

export default LegalPageLayout;
