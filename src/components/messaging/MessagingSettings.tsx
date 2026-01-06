import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { MessageCircle, Coins, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface MessagingSettingsProps {
  onSettingsChange?: () => void;
}

export const MessagingSettings = ({ onSettingsChange }: MessagingSettingsProps) => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const [messagingEnabled, setMessagingEnabled] = useState(false);
  const [messagePrice, setMessagePrice] = useState(50);
  const [firstMessagePrice, setFirstMessagePrice] = useState(10);
  const [firstMessageDiscountEnabled, setFirstMessageDiscountEnabled] = useState(true);

  const [originalSettings, setOriginalSettings] = useState({
    messagingEnabled: false,
    messagePrice: 50,
    firstMessagePrice: 10,
    firstMessageDiscountEnabled: true,
  });

  // Fetch current settings
  useEffect(() => {
    const fetchSettings = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from("profiles")
        .select(
          "messaging_enabled, message_price, first_message_price, first_message_discount_enabled"
        )
        .eq("id", user.id)
        .single();

      if (!error && data) {
        setMessagingEnabled(data.messaging_enabled || false);
        setMessagePrice(data.message_price || 50);
        setFirstMessagePrice(data.first_message_price || 10);
        setFirstMessageDiscountEnabled(data.first_message_discount_enabled ?? true);

        setOriginalSettings({
          messagingEnabled: data.messaging_enabled || false,
          messagePrice: data.message_price || 50,
          firstMessagePrice: data.first_message_price || 10,
          firstMessageDiscountEnabled: data.first_message_discount_enabled ?? true,
        });
      }

      setIsLoading(false);
    };

    fetchSettings();
  }, [user]);

  // Check for changes
  useEffect(() => {
    const changed =
      messagingEnabled !== originalSettings.messagingEnabled ||
      messagePrice !== originalSettings.messagePrice ||
      firstMessagePrice !== originalSettings.firstMessagePrice ||
      firstMessageDiscountEnabled !== originalSettings.firstMessageDiscountEnabled;

    setHasChanges(changed);
  }, [
    messagingEnabled,
    messagePrice,
    firstMessagePrice,
    firstMessageDiscountEnabled,
    originalSettings,
  ]);

  const handleSave = async () => {
    if (!user) return;

    setIsSaving(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        messaging_enabled: messagingEnabled,
        message_price: messagePrice,
        first_message_price: firstMessagePrice,
        first_message_discount_enabled: firstMessageDiscountEnabled,
      })
      .eq("id", user.id);

    setIsSaving(false);

    if (error) {
      toast.error("Erreur lors de la sauvegarde");
      return;
    }

    setOriginalSettings({
      messagingEnabled,
      messagePrice,
      firstMessagePrice,
      firstMessageDiscountEnabled,
    });
    setHasChanges(false);
    toast.success("Paramètres de messagerie sauvegardés");
    onSettingsChange?.();
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageCircle className="h-5 w-5" />
          Messages privés
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Enable/disable messaging */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Activer la messagerie</Label>
            <p className="text-xs text-muted-foreground">
              Permettre aux utilisateurs de vous envoyer des messages payants
            </p>
          </div>
          <Switch
            checked={messagingEnabled}
            onCheckedChange={setMessagingEnabled}
          />
        </div>

        {messagingEnabled && (
          <>
            {/* Standard price */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Coins className="h-4 w-4 text-amber-500" />
                Prix standard par message
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={1}
                  max={1000}
                  value={messagePrice}
                  onChange={(e) =>
                    setMessagePrice(Math.max(1, parseInt(e.target.value) || 1))
                  }
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground">Koi Coins</span>
              </div>
            </div>

            {/* First message discount */}
            <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-500" />
                    Tarif réduit premier message
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Offrir un prix réduit pour le premier message
                  </p>
                </div>
                <Switch
                  checked={firstMessageDiscountEnabled}
                  onCheckedChange={setFirstMessageDiscountEnabled}
                />
              </div>

              {firstMessageDiscountEnabled && (
                <div className="space-y-2">
                  <Label>Prix premier message</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={1}
                      max={messagePrice - 1}
                      value={firstMessagePrice}
                      onChange={(e) =>
                        setFirstMessagePrice(
                          Math.max(
                            1,
                            Math.min(
                              messagePrice - 1,
                              parseInt(e.target.value) || 1
                            )
                          )
                        )
                      }
                      className="w-24"
                    />
                    <span className="text-sm text-muted-foreground">
                      Koi Coins
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Économie de {messagePrice - firstMessagePrice} Koi Coins pour
                    le premier message
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {/* Save button */}
        {hasChanges && (
          <Button onClick={handleSave} disabled={isSaving} className="w-full">
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            Sauvegarder
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
