import { useState, useEffect, useRef, useCallback } from "react";
import { CameraOff, Mic } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import type { LiveSession, LiveStats } from "@/hooks/useLive";
import CreatorLiveOverlay from "./CreatorLiveOverlay";
import DonationPopup from "./DonationPopup";
import TipNoteDisplay from "./TipNoteDisplay";
import ChatOverlay from "@/components/ChatOverlay";

interface FullscreenLiveProps {
  live: LiveSession;
  isCreator: boolean;
  koiCredits?: number;
  onEndLive?: () => Promise<LiveStats | null>;
  onUpdateLive?: (title: string, tags: string[]) => Promise<boolean>;
  isLoading?: boolean;
  isUpdating?: boolean;
}

const FullscreenLive = ({
  live,
  isCreator,
  koiCredits = 0,
  onEndLive,
  onUpdateLive,
  isLoading = false,
  isUpdating = false,
}: FullscreenLiveProps) => {
  const [isMuted, setIsMuted] = useState(live.muteByDefault);
  const [isAudioReturnMuted, setIsAudioReturnMuted] = useState(true);
  const [isChatEnabled, setIsChatEnabled] = useState(live.chatEnabled ?? true);
  const [isSlowChatEnabled, setIsSlowChatEnabled] = useState(live.slowChatEnabled ?? false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [isMirrored, setIsMirrored] = useState(live.mirrorEnabled ?? true);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [availableCameras, setAvailableCameras] = useState<MediaDeviceInfo[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Sync state with live prop when it changes from database (viewer only)
  useEffect(() => {
    if (isCreator) return;
    setIsChatEnabled(live.chatEnabled ?? true);
  }, [isCreator, live.chatEnabled]);

  useEffect(() => {
    if (isCreator) return;
    setIsSlowChatEnabled(live.slowChatEnabled ?? false);
  }, [isCreator, live.slowChatEnabled]);

  // Viewer-side realtime sync for moderation settings (works even if parent doesn't refresh live prop)
  useEffect(() => {
    if (live.status !== "live") return;

    const fetchSettings = async () => {
      const { data, error } = await supabase
        .from("lives")
        .select("chat_enabled, slow_chat_enabled")
        .eq("id", live.id)
        .maybeSingle();

      if (error) {
        console.warn("[FullscreenLive] fetchSettings error", error);
        return;
      }

      if (data) {
        setIsChatEnabled(data.chat_enabled);
        setIsSlowChatEnabled(data.slow_chat_enabled);
      }
    };

    fetchSettings();

    // Fallback: poll settings (in case realtime is blocked by the network)
    const pollId = setInterval(fetchSettings, 2000);

    const channel = supabase
      .channel(`fullscreen-live-settings-${live.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "lives", filter: `id=eq.${live.id}` },
        (payload) => {
          console.log("[FullscreenLive] lives UPDATE", payload);
          const row = payload.new as any;
          if (row.chat_enabled !== undefined) setIsChatEnabled(row.chat_enabled);
          if (row.slow_chat_enabled !== undefined) setIsSlowChatEnabled(row.slow_chat_enabled);
        }
      )
      .subscribe((status) => {
        console.log("[FullscreenLive] settings channel status", status, live.id);
      });

    return () => {
      clearInterval(pollId);
      supabase.removeChannel(channel);
    };
  }, [live.id, live.status]);

  // Check available cameras
  useEffect(() => {
    const checkCameras = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const cameras = devices.filter((d) => d.kind === "videoinput");
        setAvailableCameras(cameras);
      } catch (error) {
        console.error("Error checking cameras:", error);
      }
    };
    checkCameras();
  }, []);

  // Initialize camera/mic for creator
  const initStream = useCallback(async (facing: "user" | "environment" = facingMode) => {
    // Stop existing stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }

    try {
      const constraints: MediaStreamConstraints = {
        audio: live.audioEnabled,
        video: live.videoEnabled
          ? {
              facingMode: facing,
            }
          : false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current && live.videoEnabled) {
        videoRef.current.srcObject = stream;
      }

      // Apply current mute state
      if (isMuted) {
        stream.getAudioTracks().forEach((track) => {
          track.enabled = false;
        });
      }
    } catch (error) {
      console.error("Error accessing media devices:", error);
    }
  }, [facingMode, live.audioEnabled, live.videoEnabled, isMuted]);

  useEffect(() => {
    if (!isCreator || live.status !== "live") return;

    initStream();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isCreator, live.status, live.videoEnabled, live.audioEnabled]);

  const toggleMute = () => {
    if (streamRef.current) {
      const audioTracks = streamRef.current.getAudioTracks();
      audioTracks.forEach((track) => {
        track.enabled = isMuted;
      });
    }
    setIsMuted(!isMuted);
  };

  const toggleAudioReturn = () => {
    setIsAudioReturnMuted(!isAudioReturnMuted);
  };

  const toggleMirror = () => {
    setIsMirrored(!isMirrored);
  };

  const switchCamera = async () => {
    const newFacing = facingMode === "user" ? "environment" : "user";
    setFacingMode(newFacing);
    // Auto-disable mirror for rear camera
    if (newFacing === "environment") {
      setIsMirrored(false);
    } else {
      setIsMirrored(true);
    }
    await initStream(newFacing);
  };

  const selectCamera = async (deviceId: string) => {
    // Stop existing stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }

    try {
      const constraints: MediaStreamConstraints = {
        audio: live.audioEnabled,
        video: live.videoEnabled
          ? { deviceId: { exact: deviceId } }
          : false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current && live.videoEnabled) {
        videoRef.current.srcObject = stream;
      }

      // Apply current mute state
      if (isMuted) {
        stream.getAudioTracks().forEach((track) => {
          track.enabled = false;
        });
      }
    } catch (error) {
      console.error("Error selecting camera:", error);
      toast({
        title: "Erreur de caméra",
        description: "Impossible de changer de caméra.",
        variant: "destructive",
      });
    }
  };

  const toggleChat = async () => {
    const newValue = !isChatEnabled;
    setIsChatEnabled(newValue);

    // Persist to database for real-time sync
    const { data, error } = await supabase
      .from("lives")
      .update({ chat_enabled: newValue })
      .eq("id", live.id)
      .select("chat_enabled, slow_chat_enabled")
      .maybeSingle();

    if (error) {
      console.error("[FullscreenLive] toggleChat error", error);
      setIsChatEnabled(!newValue);
      toast({
        title: "Impossible de modifier les commentaires",
        description: "Réessaie dans un instant.",
        variant: "destructive",
      });
      return;
    }

    if (data) {
      setIsChatEnabled(data.chat_enabled);
      setIsSlowChatEnabled(data.slow_chat_enabled);
    }
  };

  const toggleSlowChat = async () => {
    const newValue = !isSlowChatEnabled;
    setIsSlowChatEnabled(newValue);

    // Persist to database for real-time sync
    const { data, error } = await supabase
      .from("lives")
      .update({ slow_chat_enabled: newValue })
      .eq("id", live.id)
      .select("chat_enabled, slow_chat_enabled")
      .maybeSingle();

    if (error) {
      console.error("[FullscreenLive] toggleSlowChat error", error);
      setIsSlowChatEnabled(!newValue);
      toast({
        title: "Impossible de modifier le slow chat",
        description: "Réessaie dans un instant.",
        variant: "destructive",
      });
      return;
    }

    if (data) {
      setIsChatEnabled(data.chat_enabled);
      setIsSlowChatEnabled(data.slow_chat_enabled);
    }
  };

  const handleEndLive = async (): Promise<LiveStats | null> => {
    if (onEndLive) {
      return await onEndLive();
    }
    return null;
  };

  const handleUpdateLive = async (title: string, tags: string[]): Promise<boolean> => {
    if (onUpdateLive) {
      return await onUpdateLive(title, tags);
    }
    return false;
  };

  return (
    <div className="fixed inset-0 z-50 bg-background">
      {/* 9:16 container - full height, centered on desktop */}
      <div
        className={cn(
          "relative w-full h-full mx-auto bg-black overflow-hidden",
          "lg:max-w-[calc(100vh*9/16)]"
        )}
      >
        {/* Video stream */}
        {live.videoEnabled ? (
          <div className="absolute inset-0">
            <video
              ref={videoRef}
              autoPlay
              muted={isCreator} // Mute own video to prevent echo
              playsInline
              className={cn(
                "w-full h-full object-cover",
                isCameraOff && "hidden"
              )}
              style={{ transform: isMirrored ? "scaleX(-1)" : "none" }}
            />
            {isCameraOff && (
              <div className="absolute inset-0 flex items-center justify-center bg-muted">
                <CameraOff className="w-16 h-16 text-muted-foreground" />
              </div>
            )}
          </div>
        ) : (
          /* Audio-only mode */
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-sensual">
            <div className="flex flex-col items-center gap-4">
              <div className="w-32 h-32 rounded-full bg-crimson/20 flex items-center justify-center">
                <Mic
                  className={cn(
                    "w-16 h-16",
                    isMuted
                      ? "text-muted-foreground"
                      : "text-crimson animate-pulse"
                  )}
                />
              </div>
              <div className="text-center px-8">
                <h3 className="text-xl font-serif text-foreground">{live.title}</h3>
                {live.description && (
                  <p className="text-sm text-muted-foreground mt-2">
                    {live.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Donation Popup - Real-time donations */}
        {live.status === "live" && (
          <DonationPopup liveId={live.id} />
        )}

        {/* Tip Note Display - Real-time tip notes */}
        {live.status === "live" && (
          <TipNoteDisplay
            liveId={live.id}
            creatorId={live.creatorId}
            variant={isCreator ? "creator" : "viewer"}
          />
        )}

        {/* Chat overlay - keep mounted so viewers see moderation changes instantly */}
        {live.status === "live" && (
          <ChatOverlay
            isActive={true}
            variant="mobile"
            liveId={live.id}
            viewers={live.viewerCount}
            hideInputBar={isCreator}
            showInputToggle={isCreator}
            chatEnabled={isChatEnabled}
            slowChatEnabled={isSlowChatEnabled}
            creatorId={live.creatorId}
            isCreator={isCreator}
          />
        )}

        {/* Creator overlay - only visible to creator */}
        {isCreator && (
          <CreatorLiveOverlay
            live={live}
            koiCredits={koiCredits}
            onEndLive={handleEndLive}
            onToggleMute={toggleMute}
            onToggleAudioReturn={toggleAudioReturn}
            onToggleChat={toggleChat}
            onToggleSlowChat={toggleSlowChat}
            onToggleMirror={toggleMirror}
            onSwitchCamera={switchCamera}
            onSelectCamera={selectCamera}
            onUpdateLive={handleUpdateLive}
            isMuted={isMuted}
            isAudioReturnMuted={isAudioReturnMuted}
            isChatEnabled={isChatEnabled}
            isSlowChatEnabled={isSlowChatEnabled}
            isMirrored={isMirrored}
            availableCameras={availableCameras}
            isLoading={isLoading}
            isUpdating={isUpdating}
          />
        )}

        {/* Title overlay - only for viewers (creators have it in CreatorLiveOverlay) */}
        {live.videoEnabled && !isCreator && (
          <div className="absolute left-4 right-4 bottom-24 pointer-events-none z-10">
            <div className="bg-background/60 backdrop-blur-sm rounded-lg p-3 max-w-xs">
              <h3 className="font-medium text-foreground truncate text-sm">
                {live.title}
              </h3>
              {live.description && (
                <p className="text-xs text-muted-foreground truncate">
                  {live.description}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FullscreenLive;
