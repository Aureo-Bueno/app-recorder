import { useRecording } from "../../context/recording";

export function RecordingStats() {
  const { recorder, media, utils } = useRecording();
  const { elapsedMs, bytesRecorded } = recorder;
  const { videoStats } = media;
  const { formatTime, formatBytes } = utils;
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 text-sm mb-6">
      <span className="font-mono">Time: {formatTime(elapsedMs)}</span>
      <span>Size: {formatBytes(bytesRecorded)}</span>
      <span>
        Res:{" "}
        {videoStats.width && videoStats.height
          ? `${videoStats.width}x${videoStats.height}`
          : "—"}
      </span>
      <span>FPS: {videoStats.fps ? Math.round(videoStats.fps) : "—"}</span>
    </div>
  );
}
