import { useState, useEffect, useRef } from "react";
import {
  Mic,
  Camera,
  Wifi,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useMediaDevices } from "@/hooks/useMediaDevices";

interface TechnicalCheckProps {
  videoEnabled: boolean;
  audioEnabled: boolean;
  onReady: () => void;
  onCancel: () => void;
  isLoading: boolean;
}

const TechnicalCheck = ({
  videoEnabled,
  audioEnabled,
  onReady,
  onCancel,
  isLoading,
}: TechnicalCheckProps) => {
  const [networkStatus, setNetworkStatus] = useState<"checking" | "good" | "poor">("checking");
  const [streamReady, setStreamReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const {
    hasCamera,
    hasMicrophone,
    cameraPermission,
    microphonePermission,
    isChecking,
    requestPermissions,
  } = useMediaDevices();

  // Check network status
  useEffect(() => {
    const checkNetwork = async () => {
      setNetworkStatus("checking");

      // Simple check using navigator.onLine and connection API
      const connection = (navigator as any).connection;

      setTimeout(() => {
        if (!navigator.onLine) {
          setNetworkStatus("poor");
        } else if (connection) {
          const effectiveType = connection.effectiveType;
          if (effectiveType === "4g" || effectiveType === "3g") {
            setNetworkStatus("good");
          } else {
            setNetworkStatus("poor");
          }
        } else {
          setNetworkStatus("good");
        }
      }, 1000);
    };

    checkNetwork();
  }, []);

  // Initialize preview stream
  useEffect(() => {
    const initStream = async () => {
      try {
        const constraints: MediaStreamConstraints = {};
        if (videoEnabled) constraints.video = true;
        if (audioEnabled) constraints.audio = true;

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;

        if (videoRef.current && videoEnabled) {
          videoRef.current.srcObject = stream;
        }

        setStreamReady(true);
      } catch (error) {
        console.error("Error accessing media devices:", error);
        setStreamReady(false);
      }
    };

    if (!isChecking) {
      initStream();
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [videoEnabled, audioEnabled, isChecking]);

  const cameraReady = !videoEnabled || (hasCamera && cameraPermission !== "denied" && streamReady);
  const micReady = !audioEnabled || (hasMicrophone && microphonePermission !== "denied" && streamReady);
  const networkReady = networkStatus === "good";

  const allReady = cameraReady && micReady && networkReady && !isChecking;

  const checks = [
    ...(videoEnabled
      ? [
          {
            icon: Camera,
            label: "Caméra",
            status: isChecking
              ? "checking"
              : cameraReady
              ? "ready"
              : "error",
            message: isChecking
              ? "Vérification..."
              : cameraReady
              ? "Prête"
              : cameraPermission === "denied"
              ? "Accès refusé"
              : "Non détectée",
          },
        ]
      : []),
    ...(audioEnabled
      ? [
          {
            icon: Mic,
            label: "Microphone",
            status: isChecking
              ? "checking"
              : micReady
              ? "ready"
              : "error",
            message: isChecking
              ? "Vérification..."
              : micReady
              ? "Prêt"
              : microphonePermission === "denied"
              ? "Accès refusé"
              : "Non détecté",
          },
        ]
      : []),
    {
      icon: Wifi,
      label: "Connexion",
      status: networkStatus === "checking" ? "checking" : networkStatus === "good" ? "ready" : "error",
      message:
        networkStatus === "checking"
          ? "Vérification..."
          : networkStatus === "good"
          ? "Bonne connexion"
          : "Connexion instable",
    },
  ];

  const readyCount = checks.filter((c) => c.status === "ready").length;
  const progress = (readyCount / checks.length) * 100;

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Fullscreen Video Background */}
      {videoEnabled && (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Audio-only background */}
      {!videoEnabled && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-background to-muted">
          <Mic className="w-24 h-24 text-muted-foreground/30" />
        </div>
      )}

      {/* Technical checks overlay */}
      <div className="absolute inset-0 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <Card className="w-full max-w-md border-border/50 bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-serif text-lg">Vérifications techniques</CardTitle>
            <Progress value={progress} className="h-2 mt-2" />
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Checks */}
            <div className="space-y-3">
              {checks.map((check) => (
                <div
                  key={check.label}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg transition-colors",
                    check.status === "ready" && "bg-green-500/10",
                    check.status === "error" && "bg-destructive/10",
                    check.status === "checking" && "bg-muted"
                  )}
                >
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center",
                      check.status === "ready" && "bg-green-500/20 text-green-500",
                      check.status === "error" && "bg-destructive/20 text-destructive",
                      check.status === "checking" && "bg-muted text-muted-foreground"
                    )}
                  >
                    {check.status === "checking" ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : check.status === "ready" ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <AlertCircle className="w-5 h-5" />
                    )}
                  </div>

                  <div className="flex-1">
                    <p
                      className={cn(
                        "text-sm font-medium",
                        check.status === "ready" && "text-green-500",
                        check.status === "error" && "text-destructive",
                        check.status === "checking" && "text-muted-foreground"
                      )}
                    >
                      {check.label}
                    </p>
                    <p className="text-xs text-muted-foreground">{check.message}</p>
                  </div>

                  <check.icon className="w-5 h-5 text-muted-foreground" />
                </div>
              ))}
            </div>

            {/* Error state - retry button */}
            {!allReady && !isChecking && (
              <Button
                variant="outline"
                onClick={() => requestPermissions(videoEnabled, audioEnabled)}
                className="w-full"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Réessayer
              </Button>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Button variant="outline" onClick={onCancel} className="flex-1">
                Annuler
              </Button>
              <Button
                onClick={onReady}
                disabled={!allReady || isLoading}
                className={cn(
                  "flex-1 bg-gradient-to-r from-crimson to-crimson-glow",
                  "hover:from-crimson-glow hover:to-crimson text-foreground"
                )}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Démarrage...
                  </>
                ) : (
                  "Démarrer le live"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TechnicalCheck;
