import type { PointerEvent, ReactNode, RefObject } from "react";

type UploadStatus = "uploading" | "queued" | "error";

type RecordingItem = {
  id: string;
  url: string;
  blob: Blob;
  mimeType: string;
  size: number;
  createdAt: number;
  durationMs: number;
  width?: number;
  height?: number;
  fps?: number;
  uploadStatus: UploadStatus;
  remoteId?: string;
  uploadError?: string;
};

type VideoStats = {
  width?: number;
  height?: number;
  fps?: number;
};

type PipPosition = {
  x: number;
  y: number;
};

type MicrophoneOption = {
  deviceId: string;
  label: string;
};

type RecordingResolution = "720p" | "1080p";
type RecordingFps = 30 | 60;
type RecordingBitrate = 2500000 | 5000000 | 8000000;

type RecorderGroup = {
  recording: boolean;
  paused: boolean;
  loading: boolean;
  previewLoading: boolean;
  switchingScreen: boolean;
  resolution: RecordingResolution;
  fps: RecordingFps;
  bitrate: RecordingBitrate;
  microphones: MicrophoneOption[];
  selectedMicrophoneId: string;
  elapsedMs: number;
  bytesRecorded: number;
  recordings: RecordingItem[];
  setResolution: (resolution: RecordingResolution) => void;
  setFps: (fps: RecordingFps) => void;
  setBitrate: (bitrate: RecordingBitrate) => void;
  selectMicrophone: (deviceId: string) => Promise<void>;
  deleteRecording: (recordingId: string) => void;
  retryUpload: (recordingId: string) => Promise<void>;
  startPreview: () => Promise<void>;
  startRecording: () => Promise<void>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopRecording: () => void;
  switchScreen: () => Promise<void>;
};

type MediaGroup = {
  hasPreview: boolean;
  hasCamera: boolean;
  videoStats: VideoStats;
  screenVideoRef: RefObject<HTMLVideoElement | null>;
  cameraVideoRef: RefObject<HTMLVideoElement | null>;
};

type PreviewGroup = {
  pipPosition: PipPosition;
  previewRef: RefObject<HTMLDivElement | null>;
  pipRef: RefObject<HTMLDivElement | null>;
  onPipPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
};

type UtilsGroup = {
  formatTime: (ms: number) => string;
  formatBytes: (bytes: number) => string;
};

type RecordingContextValue = {
  recorder: RecorderGroup;
  media: MediaGroup;
  preview: PreviewGroup;
  utils: UtilsGroup;
};

type RecordingProviderProps = {
  children: ReactNode;
};

export type {
  MediaGroup,
  MicrophoneOption,
  RecordingBitrate,
  RecordingFps,
  RecordingResolution,
  PipPosition,
  PreviewGroup,
  RecorderGroup,
  RecordingContextValue,
  RecordingItem,
  RecordingProviderProps,
  UploadStatus,
  UtilsGroup,
  VideoStats,
};
