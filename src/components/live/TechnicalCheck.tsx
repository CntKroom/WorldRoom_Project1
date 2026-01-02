import { useState, useEffect, useRef, useCallback } from "react";
import {
  Mic,
  MicOff,
  Camera,
  CameraOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  ChevronDown,
  X,
  Play,
  Volume2,
  VolumeX,
  FlipHorizontal2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useMediaDevices } from "@/hooks/useMediaDevices";

interface TechnicalCheckProps {
  videoEnabled: boolean;
  audioEnabled: boolean;
  mirrorEnabled: boolean;
  onReady: (mirrorEnabled: boolean) => void;
  onCancel: () => void;
  isLoading: boolean;
}

interface MediaDeviceInfo {
  deviceId: string;
  label: string;
}

const TechnicalCheck = ({
  videoEnabled,
  audioEnabled,
  mirrorEnabled: initialMirrorEnabled,
  onReady,
  onCancel,
  isLoading,
}: TechnicalCheckProps) => {
  const [mirrorEnabled, setMirrorEnabled] = useState(initialMirrorEnabled);
  const [networkStatus, setNetworkStatus] = useState<"checking" | "good" | "poor">("checking");
  const [streamReady, setStreamReady] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [cameraOn, setCameraOn] = useState(videoEnabled);
  const [micOn, setMicOn] = useState(audioEnabled);
  const [audioMonitoring, setAudioMonitoring] = useState(false);
  const [availableCameras, setAvailableCameras] = useState<MediaDeviceInfo[]>([]);
  const [availableMics, setAvailableMics] = useState<MediaDeviceInfo[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string>("");
  const [selectedMic, setSelectedMic] = useState<string>("");
  const [showCameraSelector, setShowCameraSelector] = useState(false);
  const [showMicSelector, setShowMicSelector] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const hideControlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    hasCamera,
    hasMicrophone,
    cameraPermission,
    microphonePermission,
    isChecking,
    requestPermissions,
  } = useMediaDevices();

  // Auto-hide controls after inactivity
  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    if (hideControlsTimeoutRef.current) {
      clearTimeout(hideControlsTimeoutRef.current);
    }
    hideControlsTimeoutRef.current = setTimeout(() => {
      setShowControls(false);
    }, 4000);
  }, []);

  // Handle user interaction
  const handleInteraction = useCallback(() => {
    resetHideTimer();
  }, [resetHideTimer]);

  useEffect(() => {
    resetHideTimer();
    return () => {
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
    };
  }, [resetHideTimer]);

  // Enumerate available devices
  useEffect(() => {
    const getDevices = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const cameras = devices
          .filter((d) => d.kind === "videoinput")
          .map((d) => ({ deviceId: d.deviceId, label: d.label || `Caméra ${d.deviceId.slice(0, 5)}` }));
        const mics = devices
          .filter((d) => d.kind === "audioinput")
          .map((d) => ({ deviceId: d.deviceId, label: d.label || `Micro ${d.deviceId.slice(0, 5)}` }));
        
        setAvailableCameras(cameras);
        setAvailableMics(mics);
        
        if (cameras.length > 0 && !selectedCamera) {
          setSelectedCamera(cameras[0].deviceId);
        }
        if (mics.length > 0 && !selectedMic) {
          setSelectedMic(mics[0].deviceId);
        }
      } catch (error) {
        console.error("Error enumerating devices:", error);
      }
    };

    if (!isChecking) {
      getDevices();
    }
  }, [isChecking, selectedCamera, selectedMic]);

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

  // Initialize/update preview stream
  useEffect(() => {
    const initStream = async () => {
      // Stop previous stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      try {
        const constraints: MediaStreamConstraints = {};
        
        if (cameraOn && selectedCamera) {
          constraints.video = { deviceId: { exact: selectedCamera } };
        } else if (cameraOn) {
          constraints.video = true;
        }
        
        if (micOn && selectedMic) {
          constraints.audio = { deviceId: { exact: selectedMic } };
        } else if (micOn) {
          constraints.audio = true;
        }

        if (!constraints.video && !constraints.audio) {
          setStreamReady(false);
          if (videoRef.current) {
            videoRef.current.srcObject = null;
          }
          return;
        }

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        // Setup audio monitoring element
        if (audioRef.current && micOn) {
          audioRef.current.srcObject = stream;
          audioRef.current.muted = !audioMonitoring;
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
  }, [cameraOn, micOn, selectedCamera, selectedMic, isChecking, audioMonitoring]);

  // Update audio monitoring state
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = !audioMonitoring;
    }
  }, [audioMonitoring]);

  // Toggle camera
  const toggleCamera = () => {
    setCameraOn((prev) => !prev);
    resetHideTimer();
  };

  // Toggle mic
  const toggleMic = () => {
    setMicOn((prev) => !prev);
    if (!micOn === false) {
      setAudioMonitoring(false);
    }
    resetHideTimer();
  };

  // Toggle audio monitoring (hear yourself)
  const toggleAudioMonitoring = () => {
    setAudioMonitoring((prev) => !prev);
    resetHideTimer();
  };

  // Toggle mirror
  const toggleMirror = () => {
    setMirrorEnabled((prev) => !prev);
    resetHideTimer();
  };

  // Status calculations
  const cameraReady = !videoEnabled || (hasCamera && cameraPermission !== "denied" && cameraOn && streamReady);
  const micReady = !audioEnabled || (hasMicrophone && microphonePermission !== "denied" && micOn && streamReady);
  const networkReady = networkStatus === "good";
  const permissionsGranted = cameraPermission === "granted" && microphonePermission === "granted";

  const allReady = cameraReady && micReady && networkReady && !isChecking && permissionsGranted;

  const getStatusIcon = (status: "ready" | "warning" | "error" | "checking") => {
    switch (status) {
      case "ready":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "warning":
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case "checking":
        return <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />;
    }
  };

  const getCameraStatus = (): "ready" | "warning" | "error" | "checking" => {
    if (isChecking) return "checking";
    if (!hasCamera) return "error";
    if (cameraPermission === "denied") return "error";
    if (!cameraOn) return "warning";
    if (!streamReady) return "warning";
    return "ready";
  };

  const getMicStatus = (): "ready" | "warning" | "error" | "checking" => {
    if (isChecking) return "checking";
    if (!hasMicrophone) return "error";
    if (microphonePermission === "denied") return "error";
    if (!micOn) return "warning";
    if (!streamReady) return "warning";
    return "ready";
  };

  const getNetworkStatus = (): "ready" | "warning" | "error" | "checking" => {
    if (networkStatus === "checking") return "checking";
    if (networkStatus === "poor") return "warning";
    return "ready";
  };

  const getPermissionStatus = (): "ready" | "warning" | "error" | "checking" => {
    if (isChecking) return "checking";
    if (cameraPermission === "denied" || microphonePermission === "denied") return "error";
    if (cameraPermission === "granted" && microphonePermission === "granted") return "ready";
    return "warning";
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black"
      onClick={handleInteraction}
      onTouchStart={handleInteraction}
    >
      {/* Hidden audio element for monitoring */}
      <audio ref={audioRef} autoPlay playsInline className="hidden" />

      {/* Full-screen 9:16 video feed */}
      <div className="absolute inset-0 flex items-center justify-center">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className={cn(
            "h-full w-full object-cover",
            !cameraOn && "hidden"
          )}
          style={{ transform: mirrorEnabled ? "scaleX(-1)" : "none" }}
        />
        
        {/* Camera off placeholder */}
        {!cameraOn && (
          <div className="flex flex-col items-center justify-center gap-4 text-muted-foreground">
            <CameraOff className="w-16 h-16" />
            <p className="text-lg">Caméra désactivée</p>
          </div>
        )}
      </div>

      {/* Overlay controls - with fade transition */}
      <div 
        className={cn(
          "absolute inset-0 transition-opacity duration-300",
          showControls ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      >
        {/* Top bar - Cancel button */}
        <div className="absolute top-0 left-0 right-0 p-4 pt-6 bg-gradient-to-b from-black/70 to-transparent safe-area-inset-top">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="icon"
              onClick={onCancel}
              className="w-14 h-14 rounded-full text-white hover:bg-white/20"
            >
              <X className="!w-5 !h-5" strokeWidth={2.5} />
            </Button>
            <span className="text-white font-medium text-sm absolute left-1/2 -translate-x-1/2">Vérification technique</span>
            <div className="w-14" />
          </div>
        </div>

        {/* Technical checks overlay */}
        <div className="absolute left-4 right-4 top-28 space-y-2">
          <div className="backdrop-blur-md bg-black/40 rounded-xl p-4 space-y-3">
            {/* Camera check */}
            {videoEnabled && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(getCameraStatus())}
                  <span className="text-white text-sm">Caméra détectée</span>
                </div>
                <span className={cn(
                  "text-xs px-2 py-1 rounded-full",
                  getCameraStatus() === "ready" && "bg-green-500/20 text-green-400",
                  getCameraStatus() === "warning" && "bg-yellow-500/20 text-yellow-400",
                  getCameraStatus() === "error" && "bg-red-500/20 text-red-400",
                  getCameraStatus() === "checking" && "bg-muted/20 text-muted-foreground"
                )}>
                  {getCameraStatus() === "ready" && "OK"}
                  {getCameraStatus() === "warning" && "Attention"}
                  {getCameraStatus() === "error" && "Erreur"}
                  {getCameraStatus() === "checking" && "..."}
                </span>
              </div>
            )}

            {/* Microphone check */}
            {audioEnabled && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(getMicStatus())}
                  <span className="text-white text-sm">Micro détecté</span>
                </div>
                <span className={cn(
                  "text-xs px-2 py-1 rounded-full",
                  getMicStatus() === "ready" && "bg-green-500/20 text-green-400",
                  getMicStatus() === "warning" && "bg-yellow-500/20 text-yellow-400",
                  getMicStatus() === "error" && "bg-red-500/20 text-red-400",
                  getMicStatus() === "checking" && "bg-muted/20 text-muted-foreground"
                )}>
                  {getMicStatus() === "ready" && "OK"}
                  {getMicStatus() === "warning" && "Attention"}
                  {getMicStatus() === "error" && "Erreur"}
                  {getMicStatus() === "checking" && "..."}
                </span>
              </div>
            )}

            {/* Permissions check */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getStatusIcon(getPermissionStatus())}
                <span className="text-white text-sm">Accès autorisé</span>
              </div>
              <span className={cn(
                "text-xs px-2 py-1 rounded-full",
                getPermissionStatus() === "ready" && "bg-green-500/20 text-green-400",
                getPermissionStatus() === "warning" && "bg-yellow-500/20 text-yellow-400",
                getPermissionStatus() === "error" && "bg-red-500/20 text-red-400",
                getPermissionStatus() === "checking" && "bg-muted/20 text-muted-foreground"
              )}>
                {getPermissionStatus() === "ready" && "OK"}
                {getPermissionStatus() === "warning" && "En attente"}
                {getPermissionStatus() === "error" && "Refusé"}
                {getPermissionStatus() === "checking" && "..."}
              </span>
            </div>

            {/* Network check */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getStatusIcon(getNetworkStatus())}
                <span className="text-white text-sm">Connexion réseau</span>
              </div>
              <span className={cn(
                "text-xs px-2 py-1 rounded-full",
                getNetworkStatus() === "ready" && "bg-green-500/20 text-green-400",
                getNetworkStatus() === "warning" && "bg-yellow-500/20 text-yellow-400",
                getNetworkStatus() === "error" && "bg-red-500/20 text-red-400",
                getNetworkStatus() === "checking" && "bg-muted/20 text-muted-foreground"
              )}>
                {getNetworkStatus() === "ready" && "OK"}
                {getNetworkStatus() === "warning" && "Instable"}
                {getNetworkStatus() === "error" && "Hors ligne"}
                {getNetworkStatus() === "checking" && "..."}
              </span>
            </div>

            {/* Retry button if permissions denied */}
            {(cameraPermission === "denied" || microphonePermission === "denied") && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => requestPermissions(videoEnabled, audioEnabled)}
                className="w-full mt-2 bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Réessayer les autorisations
              </Button>
            )}
          </div>
        </div>

        {/* Bottom controls */}
        <div className="absolute bottom-0 left-0 right-0 p-4 pb-8 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
          {/* Device controls */}
          <div className="flex items-center justify-center gap-4 mb-6">
            {/* Camera toggle */}
            {videoEnabled && (
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleCamera}
                  className={cn(
                    "w-14 h-14 rounded-full",
                    cameraOn 
                      ? "bg-white/20 text-white hover:bg-white/30" 
                      : "bg-red-500/80 text-white hover:bg-red-500"
                  )}
                >
                  {cameraOn ? <Camera className="w-6 h-6" /> : <CameraOff className="w-6 h-6" />}
                </Button>
                
                {/* Camera selector */}
                {availableCameras.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setShowCameraSelector(!showCameraSelector);
                      setShowMicSelector(false);
                    }}
                    className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-black/60 text-white hover:bg-black/80"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </Button>
                )}
                
                {/* Camera dropdown */}
                {showCameraSelector && (
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-black/90 backdrop-blur-md rounded-lg p-2 min-w-[200px]">
                    {availableCameras.map((cam) => (
                      <button
                        key={cam.deviceId}
                        onClick={() => {
                          setSelectedCamera(cam.deviceId);
                          setShowCameraSelector(false);
                        }}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                          selectedCamera === cam.deviceId
                            ? "bg-white/20 text-white"
                            : "text-white/70 hover:bg-white/10 hover:text-white"
                        )}
                      >
                        {cam.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Mic toggle */}
            {audioEnabled && (
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleMic}
                  className={cn(
                    "w-14 h-14 rounded-full",
                    micOn 
                      ? "bg-white/20 text-white hover:bg-white/30" 
                      : "bg-red-500/80 text-white hover:bg-red-500"
                  )}
                >
                  {micOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
                </Button>
                
                {/* Mic selector */}
                {availableMics.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setShowMicSelector(!showMicSelector);
                      setShowCameraSelector(false);
                    }}
                    className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-black/60 text-white hover:bg-black/80"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </Button>
                )}
                
                {/* Mic dropdown */}
                {showMicSelector && (
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-black/90 backdrop-blur-md rounded-lg p-2 min-w-[200px] z-10">
                    {availableMics.map((mic) => (
                      <button
                        key={mic.deviceId}
                        onClick={() => {
                          setSelectedMic(mic.deviceId);
                          setShowMicSelector(false);
                        }}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                          selectedMic === mic.deviceId
                            ? "bg-white/20 text-white"
                            : "text-white/70 hover:bg-white/10 hover:text-white"
                        )}
                      >
                        {mic.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Audio monitoring toggle (hear yourself) */}
            {audioEnabled && micOn && (
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleAudioMonitoring}
                className={cn(
                  "w-14 h-14 rounded-full",
                  audioMonitoring 
                    ? "bg-green-500/80 text-white hover:bg-green-500" 
                    : "bg-white/20 text-white hover:bg-white/30"
                )}
                title={audioMonitoring ? "Désactiver le retour son" : "Activer le retour son"}
              >
                {audioMonitoring ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
              </Button>
            )}

            {/* Mirror toggle */}
            {videoEnabled && cameraOn && (
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleMirror}
                className={cn(
                  "w-14 h-14 rounded-full",
                  mirrorEnabled 
                    ? "bg-primary/80 text-white hover:bg-primary" 
                    : "bg-white/20 text-white hover:bg-white/30"
                )}
                title={mirrorEnabled ? "Désactiver le miroir" : "Activer le miroir"}
              >
                <FlipHorizontal2 className="w-6 h-6" />
              </Button>
            )}
          </div>

          {/* Mirror label */}
          {videoEnabled && cameraOn && (
            <div className="flex items-center justify-center gap-2 mb-4">
              <FlipHorizontal2 className="w-4 h-4 text-white/70" />
              <span className="text-white/70 text-sm">
                Miroir caméra : {mirrorEnabled ? "Activé" : "Désactivé"}
              </span>
            </div>
          )}

          {/* Start live button */}
          <Button
            onClick={() => onReady(mirrorEnabled)}
            disabled={!allReady || isLoading}
            className={cn(
              "w-full h-14 rounded-full text-lg font-semibold transition-all",
              allReady
                ? "bg-gradient-to-r from-crimson to-crimson-glow hover:from-crimson-glow hover:to-crimson text-white shadow-lg shadow-crimson/30"
                : "bg-white/10 text-white/50 cursor-not-allowed"
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Démarrage...
              </>
            ) : (
              <>
                <Play className="w-5 h-5 mr-2" />
                Démarrer le live
              </>
            )}
          </Button>

          {/* Helper text */}
          {!allReady && !isLoading && (
            <p className="text-center text-white/60 text-sm mt-3">
              Corrigez les erreurs pour démarrer
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TechnicalCheck;
