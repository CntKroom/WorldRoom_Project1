import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      <div className="text-center space-y-6">
        <h1 className="font-serif text-6xl font-medium text-gold-soft">404</h1>
        <p className="text-xl text-muted-foreground">Page introuvable</p>
        <Button
          onClick={() => navigate("/")}
          className="bg-crimson hover:bg-crimson/90 text-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour à l'accueil
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
