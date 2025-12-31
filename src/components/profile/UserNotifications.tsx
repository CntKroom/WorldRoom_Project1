import { Bell, Radio, Calendar, Coins, Smartphone, MessageSquare, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

interface NotificationSettings {
  creator_live: boolean;
  scheduled_live: boolean;
  koi_coins_purchase: boolean;
  push_enabled: boolean;
  in_app_enabled: boolean;
}

const defaultSettings: NotificationSettings = {
  creator_live: true,
  scheduled_live: true,
  koi_coins_purchase: true,
  push_enabled: true,
  in_app_enabled: true,
};

const UserNotifications = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<NotificationSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    const fetchSettings = async () => {
      // Use any to bypass type checking for new tables
      const { data, error } = await supabase
        .from("notification_settings" as any)
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!error && data) {
        const d = data as any;
        setSettings({
          creator_live: d.creator_live,
          scheduled_live: d.scheduled_live,
          koi_coins_purchase: d.koi_coins_purchase,
          push_enabled: d.push_enabled,
          in_app_enabled: d.in_app_enabled,
        });
      } else if (!data) {
        // Create default settings
        await supabase.from("notification_settings" as any).insert({
          user_id: user.id,
          ...defaultSettings,
        });
      }
      setIsLoading(false);
    };

    fetchSettings();
  }, [user]);

  const updateSetting = async (key: keyof NotificationSettings, value: boolean) => {
    if (!user) return;
    
    setIsSaving(true);
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);

    const { error } = await supabase
      .from("notification_settings" as any)
      .upsert({
        user_id: user.id,
        ...newSettings,
      });

    if (error) {
      // Revert on error
      setSettings(settings);
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder les paramètres.",
        variant: "destructive",
      });
    }
    setIsSaving(false);
  };

  if (isLoading) {
    return (
      <section className="px-6 mb-6">
        <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
          Notifications
        </h3>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </section>
    );
  }

  return (
    <section className="px-6 mb-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
        Notifications
      </h3>

      <div className="space-y-2">
        {/* Type de notifications */}
        <div className="bg-card/30 backdrop-blur-sm border border-border/30 rounded-xl p-4">
          <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider">Type</p>
          
          {/* Créateur en live */}
          <div className="flex items-center justify-between py-3 border-b border-border/20">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-rose/10 flex items-center justify-center">
                <Radio className="w-4 h-4 text-rose" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Créateur en live</p>
                <p className="text-xs text-muted-foreground">Quand un favori démarre</p>
              </div>
            </div>
            <Switch
              checked={settings.creator_live}
              onCheckedChange={(checked) => updateSetting("creator_live", checked)}
              disabled={isSaving}
            />
          </div>

          {/* Live programmé */}
          <div className="flex items-center justify-between py-3 border-b border-border/20">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-plum/20 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-plum-light" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Live programmé</p>
                <p className="text-xs text-muted-foreground">Rappel avant le début</p>
              </div>
            </div>
            <Switch
              checked={settings.scheduled_live}
              onCheckedChange={(checked) => updateSetting("scheduled_live", checked)}
              disabled={isSaving}
            />
          </div>

          {/* Koi Coins */}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gold/10 flex items-center justify-center">
                <Coins className="w-4 h-4 text-gold" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Koi Coins</p>
                <p className="text-xs text-muted-foreground">Achats et confirmations</p>
              </div>
            </div>
            <Switch
              checked={settings.koi_coins_purchase}
              onCheckedChange={(checked) => updateSetting("koi_coins_purchase", checked)}
              disabled={isSaving}
            />
          </div>
        </div>

        {/* Canaux de notification */}
        <div className="bg-card/30 backdrop-blur-sm border border-border/30 rounded-xl p-4">
          <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider">Canaux</p>
          
          {/* Push */}
          <div className="flex items-center justify-between py-3 border-b border-border/20">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                <Smartphone className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Push</p>
                <p className="text-xs text-muted-foreground">Notifications système</p>
              </div>
            </div>
            <Switch
              checked={settings.push_enabled}
              onCheckedChange={(checked) => updateSetting("push_enabled", checked)}
              disabled={isSaving}
            />
          </div>

          {/* In-app */}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-velvet/30 flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-rose" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">In-app</p>
                <p className="text-xs text-muted-foreground">Dans l'application</p>
              </div>
            </div>
            <Switch
              checked={settings.in_app_enabled}
              onCheckedChange={(checked) => updateSetting("in_app_enabled", checked)}
              disabled={isSaving}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default UserNotifications;