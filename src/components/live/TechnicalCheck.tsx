import { useState, useEffect, useRef } from "react";
import {
  Mic,
  Camera,
  Wifi,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const [audioReturnEnabled, setAudioReturnEnabled] = useState(false);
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

  // Handle audio return (mute/unmute video element)
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = !audioReturnEnabled;
    }
  }, [audioReturnEnabled]);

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
          },
        ]
      : []),
    ...(audioEnabled
      ? [
          {
            icon: Mic,
            label: "Micro",
            status: isChecking
              ? "checking"
              : micReady
              ? "ready"
              : "error",
          },
        ]
      : []),
    {
      icon: Wifi,
      label: "Réseau",
      status: networkStatus === "checking" ? "checking" : networkStatus === "good" ? "ready" : "error",
    },
  ];

  return (
    <div className="fixed inset-0 bg-black flex flex-col">
      {/* Fullscreen video preview */}
      <div className="flex-1 relative">
        {videoEnabled ? (
          <video
            ref={videoRef}
            autoPlay
            muted={!audioReturnEnabled}
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-muted/20">
            <div className="text-center">
              <Mic className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Live audio uniquement</p>
            </div>
          </div>
        )}

        {/* Status indicators overlay */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          {/* Technical checks */}
          <div className="flex items-center gap-2">
            {checks.map((check) => (
              <div
                key={check.label}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-full backdrop-blur-md",
                  check.status === "ready" && "bg-green-500/20 text-green-400",
                  check.status === "error" && "bg-destructive/20 text-destructive",
                  check.status === "checking" && "bg-background/40 text-muted-foreground"
                )}
              >
                {check.status === "checking" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : check.status === "ready" ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
                <check.icon className="w-4 h-4" />
                <span className="text-xs font-medium">{check.label}</span>
              </div>
            ))}
          </div>

          {/* Audio return toggle */}
          {audioEnabled && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setAudioReturnEnabled(!audioReturnEnabled)}
              className={cn(
                "rounded-full px-3 py-2 backdrop-blur-md h-auto",
                audioReturnEnabled
                  ? "bg-primary/20 text-primary"
                  : "bg-background/40 text-muted-foreground"
              )}
            >
              {audioReturnEnabled ? (
                <Volume2 className="w-4 h-4 mr-2" />
              ) : (
                <VolumeX className="w-4 h-4 mr-2" />
              )}
              <span className="text-xs font-medium">Retour audio</span>
            </Button>
          )}
        </div>

        {/* Retry button if error */}
        {!allReady && !isChecking && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <Button
              variant="outline"
              onClick={() => requestPermissions(videoEnabled, audioEnabled)}
              className="bg-background/60 backdrop-blur-md"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Réessayer les vérifications
            </Button>
          </div>
        )}
      </div>

      {/* Bottom actions */}
      <div className="p-4 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex gap-3 max-w-md mx-auto">
          <Button
            variant="outline"
            onClick={onCancel}
            className="flex-1 bg-background/20 backdrop-blur-sm border-border/50"
          >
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
      </div>
    </div>
  );
};

export default TechnicalCheck;
