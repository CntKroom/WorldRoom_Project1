import { useState, useEffect } from "react";
import { MessageSquareHeart, Loader2, Check, Lock, Globe, ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface TipNoteSettingsProps {
  onSettingsChange?: () => void;
}

const TipNoteSettings = ({ onSettingsChange }: TipNoteSettingsProps) => {
  const { user } = useAuth();
  const [tipNotesEnabled, setTipNotesEnabled] = useState(false);
  const [publicPrice, setPublicPrice] = useState(50);
  const [privatePrice, setPrivatePrice] = useState(100);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [originalValues, setOriginalValues] = useState({ 
    enabled: false, 
    publicPrice: 50, 
    privatePrice: 100 
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("tip_notes_enabled, tip_note_public_price, tip_note_private_price")
        .eq("id", user.id)
        .maybeSingle();

      if (profile) {
        const enabled = profile.tip_notes_enabled ?? false;
        const pubPrice = profile.tip_note_public_price ?? 50;
        const privPrice = profile.tip_note_private_price ?? 100;
        setTipNotesEnabled(enabled);
        setPublicPrice(pubPrice);
        setPrivatePrice(privPrice);
        setOriginalValues({ enabled, publicPrice: pubPrice, privatePrice: privPrice });
      }

      setIsLoading(false);
    };

    fetchSettings();
  }, [user]);

  useEffect(() => {
    const changed = 
      tipNotesEnabled !== originalValues.enabled || 
      publicPrice !== originalValues.publicPrice ||
      privatePrice !== originalValues.privatePrice;
    setHasChanges(changed);
  }, [tipNotesEnabled, publicPrice, privatePrice, originalValues]);

  const handleSave = async () => {
    if (!user) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          tip_notes_enabled: tipNotesEnabled,
          tip_note_public_price: publicPrice,
          tip_note_private_price: privatePrice,
        })
        .eq("id", user.id);

      if (error) throw error;

      setOriginalValues({ enabled: tipNotesEnabled, publicPrice, privatePrice });
      setHasChanges(false);
      
      toast({
        title: "Paramètres enregistrés",
        description: tipNotesEnabled 
          ? `Tip Notes activées (public: ${publicPrice}, privé: ${privatePrice} KoiCoins)`
          : "Tip Notes désactivées",
      });

      onSettingsChange?.();
    } catch (error) {
      console.error("Error saving settings:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'enregistrer les paramètres",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-card/50 border border-border/50 rounded-xl p-6">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="bg-card/50 border border-border/50 rounded-xl p-4">
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-crimson/10 flex items-center justify-center">
                <MessageSquareHeart className="w-5 h-5 text-crimson" />
              </div>
              <div className="text-left">
                <h3 className="font-medium text-foreground">Tip Notes</h3>
                <p className="text-sm text-muted-foreground">
                  {tipNotesEnabled ? `Public: ${publicPrice} • Privé: ${privatePrice}` : "Désactivées"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={tipNotesEnabled}
                onCheckedChange={(checked) => {
                  setTipNotesEnabled(checked);
                  if (checked) setIsOpen(true);
                }}
                onClick={(e) => e.stopPropagation()}
              />
              <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="pt-4 mt-4 border-t border-border/50 space-y-5">
            {/* Public price */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-gold" />
                <Label htmlFor="public-price" className="text-sm text-muted-foreground">
                  Prix Tip Note publique (KoiCoins)
                </Label>
              </div>
              <div className="flex items-center gap-3">
                <Input
                  id="public-price"
                  type="number"
                  min={10}
                  max={1000}
                  step={10}
                  value={publicPrice}
                  onChange={(e) => setPublicPrice(Math.max(10, parseInt(e.target.value) || 10))}
                  className="w-32 bg-background/50"
                />
                <span className="text-sm text-muted-foreground">KoiCoins</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Visible par tous les viewers du live
              </p>
            </div>

            {/* Private price */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-plum-light" />
                <Label htmlFor="private-price" className="text-sm text-muted-foreground">
                  Prix Tip Note privée (KoiCoins)
                </Label>
              </div>
              <div className="flex items-center gap-3">
                <Input
                  id="private-price"
                  type="number"
                  min={10}
                  max={5000}
                  step={10}
                  value={privatePrice}
                  onChange={(e) => setPrivatePrice(Math.max(10, parseInt(e.target.value) || 10))}
                  className="w-32 bg-background/50"
                />
                <span className="text-sm text-muted-foreground">KoiCoins</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Visible uniquement par vous sur le live
              </p>
            </div>

            {hasChanges && (
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="w-full bg-primary hover:bg-primary/90"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Check className="w-4 h-4 mr-2" />
                )}
                Enregistrer
              </Button>
            )}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
};

export default TipNoteSettings;
