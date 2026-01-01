import { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Camera,
  CameraOff,
  Radio,
  Users,
  Coins,
  PhoneOff,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import type { LiveSession, LiveStats } from "@/hooks/useLive";

interface LiveInterfaceProps {
  live: LiveSession;
  onEndLive: () => Promise<LiveStats | null>;
  isLoading: boolean;
}

const LiveInterface = ({ live, onEndLive, isLoading }: LiveInterfaceProps) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [duration, setDuration] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Format duration as HH:MM:SS
  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Timer for duration
  useEffect(() => {
    if (live.status !== "live") return;

    const interval = setInterval(() => {
      if (live.startedAt) {
        const startTime = new Date(live.startedAt).getTime();
        const now = Date.now();
        setDuration(Math.floor((now - startTime) / 1000));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [live.status, live.startedAt]);

  // Initialize camera/mic
  useEffect(() => {
    const initStream = async () => {
      try {
        const constraints: MediaStreamConstraints = {
          audio: live.audioEnabled,
          video: live.videoEnabled,
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;

        if (videoRef.current && live.videoEnabled) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Error accessing media devices:", error);
      }
    };

    if (live.status === "live") {
      initStream();
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [live.status, live.videoEnabled, live.audioEnabled]);

  const toggleMute = () => {
    if (streamRef.current) {
      const audioTracks = streamRef.current.getAudioTracks();
      audioTracks.forEach((track) => {
        track.enabled = isMuted;
      });
    }
    setIsMuted(!isMuted);
  };

  const toggleCamera = () => {
    if (streamRef.current) {
      const videoTracks = streamRef.current.getVideoTracks();
      videoTracks.forEach((track) => {
        track.enabled = isCameraOff;
      });
    }
    setIsCameraOff(!isCameraOff);
  };

  const handleEndLive = async () => {
    setShowEndConfirm(false);
    await onEndLive();
  };

  return (
    <div className="space-y-4">
      {/* Live Status Bar */}
      <Card className="border-crimson/50 bg-crimson/10 backdrop-blur-sm overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-crimson text-foreground animate-pulse">
                <Radio className="w-4 h-4" />
                <span className="text-sm font-medium">EN DIRECT</span>
              </div>
              <span className="text-lg font-mono text-foreground">
                {formatDuration(duration)}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="w-4 h-4" />
                <span className="text-sm">{live.viewerCount} spectateurs</span>
              </div>
              <div className="flex items-center gap-2 text-gold">
                <Coins className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {live.totalCoinsReceived} reçus
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Video Preview */}
      {live.videoEnabled && (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden aspect-video">
          <div className="relative w-full h-full bg-black">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={cn(
                "w-full h-full object-cover",
                isCameraOff && "hidden"
              )}
            />
            {isCameraOff && (
              <div className="absolute inset-0 flex items-center justify-center bg-muted">
                <CameraOff className="w-16 h-16 text-muted-foreground" />
              </div>
            )}

            {/* Live Title Overlay */}
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-background/80 backdrop-blur-sm rounded-lg p-3">
                <h3 className="font-medium text-foreground truncate">
                  {live.title}
                </h3>
                {live.description && (
                  <p className="text-sm text-muted-foreground truncate">
                    {live.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Audio-only mode */}
      {!live.videoEnabled && (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-8 flex flex-col items-center justify-center gap-4">
            <div className="w-24 h-24 rounded-full bg-crimson/20 flex items-center justify-center">
              <Mic className={cn("w-12 h-12", isMuted ? "text-muted-foreground" : "text-crimson animate-pulse")} />
            </div>
            <div className="text-center">
              <h3 className="font-medium text-foreground">{live.title}</h3>
              <p className="text-sm text-muted-foreground">Live audio en cours</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        <Button
          variant="outline"
          size="lg"
          onClick={toggleMute}
          className={cn(
            "w-14 h-14 rounded-full p-0",
            isMuted && "border-destructive text-destructive"
          )}
        >
          {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
        </Button>

        {live.videoEnabled && (
          <Button
            variant="outline"
            size="lg"
            onClick={toggleCamera}
            className={cn(
              "w-14 h-14 rounded-full p-0",
              isCameraOff && "border-destructive text-destructive"
            )}
          >
            {isCameraOff ? (
              <CameraOff className="w-6 h-6" />
            ) : (
              <Camera className="w-6 h-6" />
            )}
          </Button>
        )}

        <Button
          variant="destructive"
          size="lg"
          onClick={() => setShowEndConfirm(true)}
          disabled={isLoading}
          className="w-14 h-14 rounded-full p-0"
        >
          {isLoading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <PhoneOff className="w-6 h-6" />
          )}
        </Button>
      </div>

      {/* End Live Confirmation */}
      <AlertDialog open={showEndConfirm} onOpenChange={setShowEndConfirm}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Terminer le live ?</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir terminer votre live ? Cette action est
              irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border">Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleEndLive}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Terminer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default LiveInterface;
