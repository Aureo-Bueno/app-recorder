import type {
  CompleteRecordingResult,
  CreateRecordingInput,
  CreateRecordingResult,
  PageResponse,
  Recording,
  RecordingSummary,
} from "./types";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api";

type ApiErrorBody = { code?: string; message?: string; details?: string[] };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(`${BASE_URL}${path}`, { ...init, headers });
  if (!response.ok) {
    let body: ApiErrorBody | undefined;
    try {
      body = (await response.json()) as ApiErrorBody;
    } catch {
      body = undefined;
    }
    throw new Error(body?.message ?? `Request failed with status ${response.status}`);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export function createRecording(
  input: CreateRecordingInput,
): Promise<CreateRecordingResult> {
  return request<CreateRecordingResult>("/recordings", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function uploadToPresignedUrl(
  url: string,
  blob: Blob,
  contentType: string,
): Promise<void> {
  const response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: blob,
  });
  if (!response.ok) {
    throw new Error(`Upload failed with status ${response.status}`);
  }
}

export function completeRecording(id: string): Promise<CompleteRecordingResult> {
  return request<CompleteRecordingResult>(`/recordings/${id}/complete`, {
    method: "POST",
  });
}

export function getRecording(id: string): Promise<Recording> {
  return request<Recording>(`/recordings/${id}`);
}

export function listRecordings(
  page = 0,
  size = 20,
): Promise<PageResponse<RecordingSummary>> {
  return request<PageResponse<RecordingSummary>>(
    `/recordings?page=${page}&size=${size}`,
  );
}

export function deleteRecording(id: string): Promise<void> {
  return request<void>(`/recordings/${id}`, { method: "DELETE" });
}
