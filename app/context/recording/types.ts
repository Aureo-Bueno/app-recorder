import type { PointerEvent, ReactNode, RefObject } from "react";

type RecordingItem = {
  id: string;
  url: string;
  size: number;
  createdAt: number;
  durationMs: number;
  width?: number;
  height?: number;
  fps?: number;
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

type RecorderGroup = {
  recording: boolean;
  paused: boolean;
  loading: boolean;
  switchingScreen: boolean;
  elapsedMs: number;
  bytesRecorded: number;
  recordings: RecordingItem[];
  startRecording: () => Promise<void>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopRecording: () => void;
  switchScreen: () => Promise<void>;
};

type MediaGroup = {
  hasPreview: boolean;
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
  PipPosition,
  PreviewGroup,
  RecorderGroup,
  RecordingContextValue,
  RecordingItem,
  RecordingProviderProps,
  UtilsGroup,
  VideoStats,
};
