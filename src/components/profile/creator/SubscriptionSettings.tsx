import { useState, useEffect } from "react";
import { Crown, Users, Loader2, Check, ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface SubscriptionSettingsProps {
  onSettingsChange?: () => void;
}

const SubscriptionSettings = ({ onSettingsChange }: SubscriptionSettingsProps) => {
  const { user } = useAuth();
  const [subscriptionsEnabled, setSubscriptionsEnabled] = useState(false);
  const [subscriptionPrice, setSubscriptionPrice] = useState(500);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [originalValues, setOriginalValues] = useState({ enabled: false, price: 500 });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      if (!user) return;

      // Fetch creator settings
      const { data: profile } = await supabase
        .from("profiles")
        .select("subscriptions_enabled, subscription_price")
        .eq("id", user.id)
        .maybeSingle();

      if (profile) {
        const enabled = profile.subscriptions_enabled ?? false;
        const price = profile.subscription_price ?? 500;
        setSubscriptionsEnabled(enabled);
        setSubscriptionPrice(price);
        setOriginalValues({ enabled, price });
      }

      // Fetch subscriber count
      const { count } = await supabase
        .from("creator_subscriptions")
        .select("*", { count: "exact", head: true })
        .eq("creator_id", user.id)
        .eq("is_active", true)
        .eq("status", "active");

      setSubscriberCount(count || 0);
      setIsLoading(false);
    };

    fetchSettings();
  }, [user]);

  useEffect(() => {
    const changed = 
      subscriptionsEnabled !== originalValues.enabled || 
      subscriptionPrice !== originalValues.price;
    setHasChanges(changed);
  }, [subscriptionsEnabled, subscriptionPrice, originalValues]);

  const handleSave = async () => {
    if (!user) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          subscriptions_enabled: subscriptionsEnabled,
          subscription_price: subscriptionPrice,
        })
        .eq("id", user.id);

      if (error) throw error;

      setOriginalValues({ enabled: subscriptionsEnabled, price: subscriptionPrice });
      setHasChanges(false);
      
      toast({
        title: "Paramètres enregistrés",
        description: subscriptionsEnabled 
          ? `Abonnements activés à ${subscriptionPrice} KoiCoins/mois`
          : "Abonnements désactivés",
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
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Crown className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <h3 className="font-medium text-foreground">Abonnements</h3>
                <p className="text-sm text-muted-foreground">
                  {subscriptionsEnabled ? `${subscriptionPrice} KoiCoins/mois` : "Désactivés"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={subscriptionsEnabled}
                onCheckedChange={(checked) => {
                  setSubscriptionsEnabled(checked);
                  if (checked) setIsOpen(true);
                }}
                onClick={(e) => e.stopPropagation()}
              />
              <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="pt-4 mt-4 border-t border-border/50 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subscription-price" className="text-sm text-muted-foreground">
                Prix mensuel (KoiCoins)
              </Label>
              <div className="flex items-center gap-3">
                <Input
                  id="subscription-price"
                  type="number"
                  min={100}
                  max={10000}
                  step={50}
                  value={subscriptionPrice}
                  onChange={(e) => setSubscriptionPrice(Math.max(100, parseInt(e.target.value) || 100))}
                  className="w-32 bg-background/50"
                />
                <span className="text-sm text-muted-foreground">KoiCoins / mois</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Minimum: 100 KoiCoins • Maximum: 10 000 KoiCoins
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/30 rounded-lg p-3">
              <Users className="w-4 h-4" />
              <span>{subscriberCount} abonné{subscriberCount !== 1 ? "s" : ""} actif{subscriberCount !== 1 ? "s" : ""}</span>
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

export default SubscriptionSettings;
