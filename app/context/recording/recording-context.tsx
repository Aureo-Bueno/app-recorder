import {
  createContext,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type {
  PipPosition,
  RecordingContextValue,
  RecordingItem,
  RecordingProviderProps,
  VideoStats,
} from "./types";

const RecordingContext = createContext<RecordingContextValue | null>(null);

export const RecordingProvider = ({ children }: RecordingProviderProps) => {
  const [recording, setRecording] = useState<boolean>(false);
  const [paused, setPaused] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [switchingScreen, setSwitchingScreen] = useState<boolean>(false);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [bytesRecorded, setBytesRecorded] = useState<number>(0);
  const [recordings, setRecordings] = useState<RecordingItem[]>([]);
  const [videoStats, setVideoStats] = useState<VideoStats>({});
  const [hasPreview, setHasPreview] = useState<boolean>(false);
  const [pipPosition, setPipPosition] = useState<PipPosition>({
    x: 16,
    y: 16,
  });

  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const recordingStreamRef = useRef<MediaStream | null>(null);
  const recordingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawLoopRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioDestinationRef =
    useRef<MediaStreamAudioDestinationNode | null>(null);
  const screenAudioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const cameraAudioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);
  const cameraVideoRef = useRef<HTMLVideoElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const pipRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const recordingStartRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef(0);
  const recordingsRef = useRef<RecordingItem[]>([]);
  const dragRef = useRef({
    active: false,
    offsetX: 0,
    offsetY: 0,
  });

  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, "0")}:${String(
        seconds,
      ).padStart(2, "0")}`;
    }
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    const index = Math.min(
      Math.floor(Math.log(bytes) / Math.log(1024)),
      units.length - 1,
    );
    const value = bytes / Math.pow(1024, index);
    return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
  };

  const ensureRecordingCanvas = (): HTMLCanvasElement => {
    if (!recordingCanvasRef.current) {
      recordingCanvasRef.current = document.createElement("canvas");
    }
    return recordingCanvasRef.current;
  };

  const stopDrawingLoop = (): void => {
    if (drawLoopRef.current !== null) {
      window.cancelAnimationFrame(drawLoopRef.current);
      drawLoopRef.current = null;
    }
  };

  const startDrawingLoop = (): void => {
    stopDrawingLoop();

    const drawFrame = () => {
      const canvas = recordingCanvasRef.current;
      const screenVideo = screenVideoRef.current;
      const cameraVideo = cameraVideoRef.current;

      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (
        screenVideo &&
        screenVideo.readyState >= 2 &&
        screenVideo.videoWidth > 0 &&
        screenVideo.videoHeight > 0
      ) {
        if (
          canvas.width !== screenVideo.videoWidth ||
          canvas.height !== screenVideo.videoHeight
        ) {
          canvas.width = screenVideo.videoWidth;
          canvas.height = screenVideo.videoHeight;
        }
        ctx.drawImage(screenVideo, 0, 0, canvas.width, canvas.height);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }

      if (
        cameraVideo &&
        cameraVideo.readyState >= 2 &&
        cameraVideo.videoWidth > 0 &&
        cameraVideo.videoHeight > 0 &&
        canvas.width > 0 &&
        canvas.height > 0
      ) {
        let pipX = canvas.width - canvas.width * 0.25 - 24;
        let pipY = canvas.height - canvas.height * 0.25 - 24;
        let pipWidth = canvas.width * 0.25;
        let pipHeight =
          pipWidth * (cameraVideo.videoHeight / cameraVideo.videoWidth);

        const previewEl = previewRef.current;
        const pipEl = pipRef.current;
        if (previewEl && pipEl) {
          const previewRect = previewEl.getBoundingClientRect();
          const pipRect = pipEl.getBoundingClientRect();
          if (previewRect.width > 0 && previewRect.height > 0) {
            const scaleX = canvas.width / previewRect.width;
            const scaleY = canvas.height / previewRect.height;
            pipX = (pipRect.left - previewRect.left) * scaleX;
            pipY = (pipRect.top - previewRect.top) * scaleY;
            pipWidth = pipRect.width * scaleX;
            pipHeight = pipRect.height * scaleY;
          }
        }

        ctx.drawImage(cameraVideo, pipX, pipY, pipWidth, pipHeight);
      }

      drawLoopRef.current = window.requestAnimationFrame(drawFrame);
    };

    drawLoopRef.current = window.requestAnimationFrame(drawFrame);
  };

  const setupAudioMix = (
    screenStream: MediaStream,
    cameraStream: MediaStream,
  ): MediaStreamAudioDestinationNode | null => {
    const hasScreenAudio = screenStream.getAudioTracks().length > 0;
    const hasCameraAudio = cameraStream.getAudioTracks().length > 0;
    if (!hasScreenAudio && !hasCameraAudio) return null;

    const audioContext = new AudioContext();
    const destination = audioContext.createMediaStreamDestination();
    if (audioContext.state === "suspended") {
      void audioContext.resume().catch(() => undefined);
    }

    audioContextRef.current = audioContext;
    audioDestinationRef.current = destination;

    if (hasScreenAudio) {
      const source = audioContext.createMediaStreamSource(screenStream);
      source.connect(destination);
      screenAudioSourceRef.current = source;
    }

    if (hasCameraAudio) {
      const source = audioContext.createMediaStreamSource(cameraStream);
      source.connect(destination);
      cameraAudioSourceRef.current = source;
    }

    return destination;
  };

  const updateScreenAudioSource = (nextScreenStream: MediaStream): void => {
    const audioContext = audioContextRef.current;
    const destination = audioDestinationRef.current;
    if (!audioContext || !destination) return;

    if (screenAudioSourceRef.current) {
      screenAudioSourceRef.current.disconnect();
      screenAudioSourceRef.current = null;
    }

    if (nextScreenStream.getAudioTracks().length > 0) {
      const source = audioContext.createMediaStreamSource(nextScreenStream);
      source.connect(destination);
      screenAudioSourceRef.current = source;
    }
  };

  const cleanupAudioMix = (): void => {
    if (screenAudioSourceRef.current) {
      screenAudioSourceRef.current.disconnect();
      screenAudioSourceRef.current = null;
    }
    if (cameraAudioSourceRef.current) {
      cameraAudioSourceRef.current.disconnect();
      cameraAudioSourceRef.current = null;
    }
    audioDestinationRef.current = null;
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => undefined);
      audioContextRef.current = null;
    }
  };

  const startTimer = (): void => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }
    timerRef.current = window.setInterval(() => {
      if (recordingStartRef.current === null) return;
      setElapsedMs(
        Date.now() - recordingStartRef.current + accumulatedMsRef.current,
      );
    }, 500);
  };

  const stopTimer = (): void => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const requestScreenStream = async (): Promise<MediaStream | null> => {
    try {
      return await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
    } catch (error) {
      console.error("Error requesting screen capture:", error);
      return null;
    }
  };

  const requestPermissions = async (): Promise<{
    screenStream: MediaStream;
    cameraStream: MediaStream;
  } | null> => {
    const screenStream = await requestScreenStream();
    if (!screenStream) return null;

    let cameraStream: MediaStream;
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 200, height: 150 },
        audio: true,
      });
    } catch (error) {
      screenStream.getTracks().forEach((track) => {
        track.stop();
      });
      console.error("Error requesting camera permissions:", error);
      return null;
    }

    screenStreamRef.current = screenStream;
    cameraStreamRef.current = cameraStream;
    setHasPreview(true);

    const screenTrack = screenStream.getVideoTracks()[0];
    const settings = screenTrack?.getSettings();
    setVideoStats({
      width: settings?.width,
      height: settings?.height,
      fps: settings?.frameRate,
    });

    return { screenStream, cameraStream };
  };

  useEffect(() => {
    if (!hasPreview) return;

    const screenVideo = screenVideoRef.current;
    const cameraVideo = cameraVideoRef.current;

    if (screenVideo && screenStreamRef.current) {
      screenVideo.srcObject = screenStreamRef.current;
      void screenVideo.play().catch(() => undefined);
    }

    if (cameraVideo && cameraStreamRef.current) {
      cameraVideo.srcObject = cameraStreamRef.current;
      void cameraVideo.play().catch(() => undefined);
    }

    return () => {
      if (screenVideo) screenVideo.srcObject = null;
      if (cameraVideo) cameraVideo.srcObject = null;
    };
  }, [hasPreview]);

  useEffect(() => {
    recordingsRef.current = recordings;
  }, [recordings]);

  useEffect(() => {
    return () => {
      recordingsRef.current.forEach((recordingItem) => {
        URL.revokeObjectURL(recordingItem.url);
      });
    };
  }, []);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (!dragRef.current.active) return;
      if (!previewRef.current || !pipRef.current) return;

      const previewRect = previewRef.current.getBoundingClientRect();
      const pipRect = pipRef.current.getBoundingClientRect();
      const nextX =
        event.clientX - previewRect.left - dragRef.current.offsetX;
      const nextY =
        event.clientY - previewRect.top - dragRef.current.offsetY;
      const maxX = Math.max(0, previewRect.width - pipRect.width);
      const maxY = Math.max(0, previewRect.height - pipRect.height);

      setPipPosition({
        x: Math.min(Math.max(0, nextX), maxX),
        y: Math.min(Math.max(0, nextY), maxY),
      });
    };

    const handlePointerUp = () => {
      dragRef.current.active = false;
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const onPipPointerDown = (
    event: ReactPointerEvent<HTMLDivElement>,
  ): void => {
    if (!previewRef.current || !pipRef.current) return;
    const pipRect = pipRef.current.getBoundingClientRect();
    dragRef.current.active = true;
    dragRef.current.offsetX = event.clientX - pipRect.left;
    dragRef.current.offsetY = event.clientY - pipRect.top;
  };

  const startRecording = async (): Promise<void> => {
    if (recording || loading) return;
    setLoading(true);

    const streams = await requestPermissions();
    if (!streams) {
      setLoading(false);
      return;
    }

    try {
      const screenTrack = streams.screenStream.getVideoTracks()[0];
      const settings = screenTrack?.getSettings();
      const canvas = ensureRecordingCanvas();
      if (settings?.width && settings?.height) {
        canvas.width = settings.width;
        canvas.height = settings.height;
      } else if (canvas.width === 0 || canvas.height === 0) {
        canvas.width = 1280;
        canvas.height = 720;
      }

      startDrawingLoop();

      const targetFps = Math.max(
        15,
        Math.min(60, settings?.frameRate ?? 30),
      );
      const canvasStream = canvas.captureStream(targetFps);
      const audioDestination = setupAudioMix(
        streams.screenStream,
        streams.cameraStream,
      );
      if (audioDestination) {
        audioDestination.stream.getAudioTracks().forEach((track) => {
          canvasStream.addTrack(track);
        });
      }

      recordingStreamRef.current = canvasStream;

      mediaRecorder.current = new MediaRecorder(canvasStream, {
        mimeType: "video/webm",
      });

      mediaRecorder.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.current.push(event.data);
          setBytesRecorded((prev) => prev + event.data.size);
        }
      };

      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks.current, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const durationMs = accumulatedMsRef.current;

        setRecordings((prev) => [
          {
            id: crypto.randomUUID(),
            url,
            size: blob.size,
            createdAt: Date.now(),
            durationMs,
            width: videoStats.width,
            height: videoStats.height,
            fps: videoStats.fps,
          },
          ...prev,
        ]);
        setBytesRecorded(blob.size);
        chunks.current = [];
      };

      mediaRecorder.current.start(1000);
      setBytesRecorded(0);
      setElapsedMs(0);
      setPaused(false);
      accumulatedMsRef.current = 0;
      recordingStartRef.current = Date.now();
      startTimer();
      setRecording(true);
    } catch (error) {
      console.error("Error starting recording:", error);
    } finally {
      setLoading(false);
    }
  };

  const pauseRecording = (): void => {
    if (!mediaRecorder.current || !recording || paused) return;
    mediaRecorder.current.pause();
    setPaused(true);

    if (recordingStartRef.current !== null) {
      accumulatedMsRef.current += Date.now() - recordingStartRef.current;
      recordingStartRef.current = null;
      setElapsedMs(accumulatedMsRef.current);
    }
    stopTimer();
  };

  const resumeRecording = (): void => {
    if (!mediaRecorder.current || !recording || !paused) return;
    mediaRecorder.current.resume();
    setPaused(false);
    recordingStartRef.current = Date.now();
    startTimer();
  };

  const switchScreen = async (): Promise<void> => {
    if (!recording || switchingScreen) return;
    setSwitchingScreen(true);

    const nextScreenStream = await requestScreenStream();
    if (!nextScreenStream) {
      setSwitchingScreen(false);
      return;
    }

    try {
      updateScreenAudioSource(nextScreenStream);

      screenStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });

      screenStreamRef.current = nextScreenStream;

      const screenTrack = nextScreenStream.getVideoTracks()[0];
      const settings = screenTrack?.getSettings();
      setVideoStats({
        width: settings?.width,
        height: settings?.height,
        fps: settings?.frameRate,
      });

      const screenVideo = screenVideoRef.current;
      if (screenVideo) {
        screenVideo.srcObject = nextScreenStream;
        void screenVideo.play().catch(() => undefined);
      }
    } catch (error) {
      console.error("Error switching screen:", error);
    } finally {
      setSwitchingScreen(false);
    }
  };

  const stopRecording = (): void => {
    if (!mediaRecorder.current || !recording) return;

    if (recordingStartRef.current !== null) {
      accumulatedMsRef.current += Date.now() - recordingStartRef.current;
      recordingStartRef.current = null;
      setElapsedMs(accumulatedMsRef.current);
    }

    mediaRecorder.current.stop();
    setRecording(false);
    setPaused(false);
    stopTimer();

    stopDrawingLoop();
    recordingStreamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });
    recordingStreamRef.current = null;
    recordingCanvasRef.current = null;
    cleanupAudioMix();

    screenStreamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });
    cameraStreamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });
    screenStreamRef.current = null;
    cameraStreamRef.current = null;
    setHasPreview(false);
    setPipPosition({ x: 16, y: 16 });
  };

  const value: RecordingContextValue = {
    recorder: {
      recording,
      paused,
      loading,
      switchingScreen,
      elapsedMs,
      bytesRecorded,
      recordings,
      startRecording,
      pauseRecording,
      resumeRecording,
      stopRecording,
      switchScreen,
    },
    media: {
      hasPreview,
      videoStats,
      screenVideoRef,
      cameraVideoRef,
    },
    preview: {
      pipPosition,
      previewRef,
      pipRef,
      onPipPointerDown,
    },
    utils: {
      formatTime,
      formatBytes,
    },
  };

  return (
    <RecordingContext.Provider value={value}>
      {children}
    </RecordingContext.Provider>
  );
};

export { RecordingContext };
