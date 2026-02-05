import { useContext } from "react";
import { RecordingContext } from "./recording-context";
import type { RecordingContextValue } from "./types";

export const useRecording = (): RecordingContextValue => {
  const context = useContext(RecordingContext);
  if (!context) {
    throw new Error("useRecording must be used within RecordingProvider");
  }
  return context;
};
