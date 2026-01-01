import { useState, useEffect, useCallback } from "react";

export interface DeviceStatus {
  hasCamera: boolean;
  hasMicrophone: boolean;
  cameraPermission: PermissionState | "unknown";
  microphonePermission: PermissionState | "unknown";
  isChecking: boolean;
  error: string | null;
}

export const useMediaDevices = () => {
  const [status, setStatus] = useState<DeviceStatus>({
    hasCamera: false,
    hasMicrophone: false,
    cameraPermission: "unknown",
    microphonePermission: "unknown",
    isChecking: true,
    error: null,
  });

  const checkDevices = useCallback(async () => {
    setStatus((prev) => ({ ...prev, isChecking: true, error: null }));

    try {
      // Check available devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      const hasCamera = devices.some((d) => d.kind === "videoinput");
      const hasMicrophone = devices.some((d) => d.kind === "audioinput");

      // Check permissions if available
      let cameraPermission: PermissionState | "unknown" = "unknown";
      let microphonePermission: PermissionState | "unknown" = "unknown";

      try {
        const cameraResult = await navigator.permissions.query({
          name: "camera" as PermissionName,
        });
        cameraPermission = cameraResult.state;
      } catch {
        // Permissions API not supported for camera
      }

      try {
        const micResult = await navigator.permissions.query({
          name: "microphone" as PermissionName,
        });
        microphonePermission = micResult.state;
      } catch {
        // Permissions API not supported for microphone
      }

      setStatus({
        hasCamera,
        hasMicrophone,
        cameraPermission,
        microphonePermission,
        isChecking: false,
        error: null,
      });
    } catch (error: any) {
      setStatus((prev) => ({
        ...prev,
        isChecking: false,
        error: error.message || "Erreur lors de la vérification des appareils",
      }));
    }
  }, []);

  const requestPermissions = useCallback(
    async (video: boolean = true, audio: boolean = true) => {
      setStatus((prev) => ({ ...prev, isChecking: true, error: null }));

      try {
        const constraints: MediaStreamConstraints = {};
        if (video) constraints.video = true;
        if (audio) constraints.audio = true;

        const stream = await navigator.mediaDevices.getUserMedia(constraints);

        // Stop all tracks after getting permission
        stream.getTracks().forEach((track) => track.stop());

        // Re-check devices and permissions
        await checkDevices();

        return true;
      } catch (error: any) {
        let errorMessage = "Impossible d'accéder aux appareils";

        if (error.name === "NotAllowedError") {
          errorMessage = "Accès refusé. Veuillez autoriser l'accès à la caméra et au microphone.";
        } else if (error.name === "NotFoundError") {
          errorMessage = "Aucun appareil trouvé. Vérifiez que votre caméra et microphone sont connectés.";
        } else if (error.name === "NotReadableError") {
          errorMessage = "Appareil déjà utilisé par une autre application.";
        }

        setStatus((prev) => ({
          ...prev,
          isChecking: false,
          error: errorMessage,
        }));

        return false;
      }
    },
    [checkDevices]
  );

  useEffect(() => {
    checkDevices();
  }, [checkDevices]);

  const isReady = status.hasCamera && status.hasMicrophone && !status.isChecking;
  const permissionsGranted =
    status.cameraPermission === "granted" && status.microphonePermission === "granted";

  return {
    ...status,
    isReady,
    permissionsGranted,
    checkDevices,
    requestPermissions,
  };
};
