import { useState } from "react";
import {
  Video,
  MessageSquare,
  Clock,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { AMBIANCE_TAGS } from "@/lib/constants";
import type { LiveConfig } from "@/hooks/useLive";

interface PreLiveSetupProps {
  onStartLive: (config: LiveConfig) => Promise<void>;
  onOpenRules: () => void;
  isLoading: boolean;
}

const PreLiveSetup = ({ onStartLive, onOpenRules, isLoading }: PreLiveSetupProps) => {
  const [title, setTitle] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [chatEnabled, setChatEnabled] = useState(true);
  const [slowChatEnabled, setSlowChatEnabled] = useState(false);
  const [rulesAccepted, setRulesAccepted] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const canStartLive = title.trim() !== "" && rulesAccepted && !isLoading;

  const handleSubmit = async () => {
    if (!canStartLive) return;

    await onStartLive({
      title: title.trim(),
      description: undefined,
      type: "video",
      tags: selectedTags,
      chatEnabled,
      slowChatEnabled,
      muteByDefault: false,
      videoEnabled: true,
      audioEnabled: true,
    });
  };

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-serif text-lg flex items-center gap-2">
          <Video className="w-5 h-5 text-crimson" />
          Préparation du live
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="live-title">Titre du live *</Label>
          <Input
            id="live-title"
            placeholder="Ex: Soirée détente & discussion..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-background/50 border-border/50"
            maxLength={100}
          />
        </div>


        {/* Ambiance Tags */}
        <div className="space-y-2">
          <Label>Ambiance</Label>
          <div className="flex flex-wrap gap-2">
            {AMBIANCE_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-sm transition-all",
                  selectedTags.includes(tag)
                    ? "bg-crimson text-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Options */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-background/30">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">Chat activé</span>
            </div>
            <Switch checked={chatEnabled} onCheckedChange={setChatEnabled} />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-background/30">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">Slow chat (5s)</span>
            </div>
            <Switch checked={slowChatEnabled} onCheckedChange={setSlowChatEnabled} />
          </div>
        </div>

        {/* Rules acceptance */}
        <div className="flex items-start gap-3 p-4 rounded-lg bg-crimson/10 border border-crimson/20">
          <button
            type="button"
            onClick={() => setRulesAccepted(!rulesAccepted)}
            className={cn(
              "mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center transition-all flex-shrink-0",
              rulesAccepted
                ? "bg-crimson border-crimson"
                : "border-muted-foreground hover:border-crimson"
            )}
          >
            {rulesAccepted && <CheckCircle2 className="w-3 h-3 text-foreground" />}
          </button>
          <div className="flex-1">
            <p className="text-sm text-foreground">
              J'accepte les règles de la plateforme et je m'engage à respecter
              les limites de ma communauté.
            </p>
            <button
              type="button"
              onClick={onOpenRules}
              className="text-xs text-crimson-glow hover:underline mt-1"
            >
              Lire les règles
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          disabled={!canStartLive}
          size="lg"
          className={cn(
            "w-full bg-gradient-to-r from-crimson to-crimson-glow hover:from-crimson-glow hover:to-crimson",
            "text-foreground font-medium glow-crimson",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Préparation...
            </>
          ) : (
            <>
              <Video className="w-5 h-5 mr-2" />
              Lancer le live
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};

export default PreLiveSetup;
