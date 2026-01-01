import { useState } from "react";
import {
  Video,
  Mic,
  Camera,
  MessageSquare,
  Clock,
  VolumeX,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Headphones,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { AMBIANCE_TAGS } from "@/lib/constants";
import { useMediaDevices } from "@/hooks/useMediaDevices";
import type { LiveConfig } from "@/hooks/useLive";

interface PreLiveSetupProps {
  onStartLive: (config: LiveConfig) => Promise<void>;
  onOpenRules: () => void;
  isLoading: boolean;
}

const PreLiveSetup = ({ onStartLive, onOpenRules, isLoading }: PreLiveSetupProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [liveType, setLiveType] = useState<"video" | "audio">("video");
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [chatEnabled, setChatEnabled] = useState(true);
  const [slowChatEnabled, setSlowChatEnabled] = useState(false);
  const [muteByDefault, setMuteByDefault] = useState(true);
  const [rulesAccepted, setRulesAccepted] = useState(false);

  const {
    hasCamera,
    hasMicrophone,
    cameraPermission,
    microphonePermission,
    isChecking,
    error: deviceError,
    requestPermissions,
  } = useMediaDevices();

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleTypeChange = (type: "video" | "audio") => {
    setLiveType(type);
    if (type === "audio") {
      setVideoEnabled(false);
    } else {
      setVideoEnabled(true);
    }
  };

  const deviceReady = liveType === "audio" 
    ? hasMicrophone 
    : hasCamera && hasMicrophone;

  const permissionsReady = liveType === "audio"
    ? microphonePermission !== "denied"
    : cameraPermission !== "denied" && microphonePermission !== "denied";

  const canStartLive =
    title.trim() !== "" &&
    rulesAccepted &&
    deviceReady &&
    permissionsReady &&
    !isLoading;

  const handleSubmit = async () => {
    if (!canStartLive) return;

    await onStartLive({
      title: title.trim(),
      description: description.trim() || undefined,
      type: liveType,
      tags: selectedTags,
      chatEnabled,
      slowChatEnabled,
      muteByDefault,
      videoEnabled: liveType === "video" ? videoEnabled : false,
      audioEnabled,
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

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="live-description">Description courte</Label>
          <Textarea
            id="live-description"
            placeholder="Décrivez l'ambiance de votre live..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-background/50 border-border/50 resize-none"
            rows={3}
            maxLength={500}
          />
        </div>

        {/* Live Type */}
        <div className="space-y-2">
          <Label>Type de live</Label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => handleTypeChange("video")}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 p-4 rounded-lg border transition-all",
                liveType === "video"
                  ? "border-crimson bg-crimson/10 text-foreground"
                  : "border-border/50 bg-background/30 text-muted-foreground hover:border-crimson/50"
              )}
            >
              <Video className="w-5 h-5" />
              <span>Vidéo</span>
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange("audio")}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 p-4 rounded-lg border transition-all",
                liveType === "audio"
                  ? "border-crimson bg-crimson/10 text-foreground"
                  : "border-border/50 bg-background/30 text-muted-foreground hover:border-crimson/50"
              )}
            >
              <Headphones className="w-5 h-5" />
              <span>Audio</span>
            </button>
          </div>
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

        {/* Device Status */}
        <div className="space-y-2">
          <Label>Vérifications techniques</Label>
          <div className="grid sm:grid-cols-2 gap-3">
            {liveType === "video" && (
              <div
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg",
                  hasCamera && cameraPermission !== "denied"
                    ? "bg-green-500/10 text-green-500"
                    : "bg-destructive/10 text-destructive"
                )}
              >
                {isChecking ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : hasCamera && cameraPermission !== "denied" ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <AlertCircle className="w-5 h-5" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium">Caméra</p>
                  <p className="text-xs opacity-80">
                    {isChecking
                      ? "Vérification..."
                      : hasCamera
                      ? cameraPermission === "denied"
                        ? "Accès refusé"
                        : "Prête"
                      : "Non détectée"}
                  </p>
                </div>
                <Camera className="w-5 h-5 opacity-50" />
              </div>
            )}

            <div
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg",
                hasMicrophone && microphonePermission !== "denied"
                  ? "bg-green-500/10 text-green-500"
                  : "bg-destructive/10 text-destructive"
              )}
            >
              {isChecking ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : hasMicrophone && microphonePermission !== "denied" ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium">Microphone</p>
                <p className="text-xs opacity-80">
                  {isChecking
                    ? "Vérification..."
                    : hasMicrophone
                    ? microphonePermission === "denied"
                      ? "Accès refusé"
                      : "Prêt"
                    : "Non détecté"}
                </p>
              </div>
              <Mic className="w-5 h-5 opacity-50" />
            </div>
          </div>

          {deviceError && (
            <p className="text-sm text-destructive">{deviceError}</p>
          )}

          {(!deviceReady || !permissionsReady) && !isChecking && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => requestPermissions(liveType === "video", true)}
              className="mt-2"
            >
              Autoriser l'accès
            </Button>
          )}
        </div>

        {/* Options */}
        <div className="grid sm:grid-cols-2 gap-4">
          {liveType === "video" && (
            <div className="flex items-center justify-between p-3 rounded-lg bg-background/30">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">Vidéo</span>
              </div>
              <Switch checked={videoEnabled} onCheckedChange={setVideoEnabled} />
            </div>
          )}

          <div className="flex items-center justify-between p-3 rounded-lg bg-background/30">
            <div className="flex items-center gap-2">
              <Mic className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">Audio</span>
            </div>
            <Switch checked={audioEnabled} onCheckedChange={setAudioEnabled} />
          </div>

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

          <div className="flex items-center justify-between p-3 rounded-lg bg-background/30 sm:col-span-2">
            <div className="flex items-center gap-2">
              <VolumeX className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">Mute par défaut pour les viewers</span>
            </div>
            <Switch checked={muteByDefault} onCheckedChange={setMuteByDefault} />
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
