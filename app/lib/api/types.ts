export type RecordingStatus =
  | "PENDING_UPLOAD"
  | "QUEUED"
  | "PROCESSING"
  | "READY"
  | "FAILED";

export type Recording = {
  id: string;
  status: RecordingStatus;
  originalFilename: string;
  contentType: string;
  sizeBytes: number;
  durationMs: number | null;
  width: number | null;
  height: number | null;
  fps: number | null;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  errorMessage: string | null;
  createdAt: string;
  completedAt: string | null;
};

export type RecordingSummary = {
  id: string;
  status: RecordingStatus;
  originalFilename: string;
  sizeBytes: number;
  durationMs: number | null;
  createdAt: string;
};

export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type CreateRecordingInput = {
  filename: string;
  contentType: string;
  sizeBytes: number;
  durationMs?: number;
  width?: number;
  height?: number;
  fps?: number;
};

export type CreateRecordingResult = {
  id: string;
  status: RecordingStatus;
  rawObjectKey: string;
  uploadUrl: string;
  expiresAt: string;
};

export type CompleteRecordingResult = {
  id: string;
  status: RecordingStatus;
};
