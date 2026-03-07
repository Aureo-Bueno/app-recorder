import { useRecording } from "../../context/recording";

export function RecordingStats() {
  const { recorder, media, utils } = useRecording();
  const { elapsedMs, bytesRecorded } = recorder;
  const { videoStats } = media;
  const { formatTime, formatBytes } = utils;

  const items = [
    { label: "Tempo", value: formatTime(elapsedMs), mono: true },
    { label: "Tamanho", value: formatBytes(bytesRecorded) },
    {
      label: "Resolução",
      value:
        videoStats.width && videoStats.height
          ? `${videoStats.width}x${videoStats.height}`
          : "—",
    },
    { label: "FPS", value: videoStats.fps ? Math.round(videoStats.fps) : "—" },
  ];

  return (
    <div className="mt-4 mb-1 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-blue-700/70 bg-blue-950/60 px-3 py-2"
        >
          <div className="text-xs uppercase tracking-wide text-slate-400">
            {item.label}
          </div>
          <div className={`text-sm text-slate-100 ${item.mono ? "font-mono" : ""}`}>
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
}
