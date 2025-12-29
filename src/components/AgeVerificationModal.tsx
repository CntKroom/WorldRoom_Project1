import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

interface AgeVerificationModalProps {
  onConfirm: () => void;
}

const AgeVerificationModal = ({ onConfirm }: AgeVerificationModalProps) => {
  const [isChecked, setIsChecked] = useState(false);

  const handleEnter = () => {
    if (isChecked) {
      onConfirm();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Blurred backdrop */}
      <div className="absolute inset-0 bg-background/60 backdrop-blur-xl" />
      
      {/* Modal content */}
      <div className="relative z-10 mx-4 max-w-md w-full bg-card/95 backdrop-blur-md border border-border/50 rounded-2xl p-8 shadow-2xl">
        <div className="text-center space-y-6">
          {/* Warning icon */}
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-3xl">🔞</span>
          </div>
          
          {/* Title */}
          <h2 className="text-xl font-semibold text-foreground">
            Contenu réservé aux adultes
          </h2>
          
          {/* Message */}
          <p className="text-muted-foreground text-sm leading-relaxed">
            Ce site contient du contenu réservé aux adultes (18 ans et plus). 
            En entrant, vous confirmez avoir au moins 18 ans.
          </p>
          
          {/* Checkbox */}
          <div className="flex items-center justify-center gap-3 py-4">
            <Checkbox
              id="age-confirm"
              checked={isChecked}
              onCheckedChange={(checked) => setIsChecked(checked === true)}
              className="h-5 w-5"
            />
            <label
              htmlFor="age-confirm"
              className="text-sm font-medium text-foreground cursor-pointer select-none"
            >
              Je confirme avoir 18 ans ou plus
            </label>
          </div>
          
          {/* Enter button */}
          <Button
            onClick={handleEnter}
            disabled={!isChecked}
            className="w-full py-6 text-base font-medium"
          >
            Entrer
          </Button>
          
          {/* Exit link */}
          <a
            href="https://google.com"
            className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Quitter ce site
          </a>
        </div>
      </div>
    </div>
  );
};

export default AgeVerificationModal;
