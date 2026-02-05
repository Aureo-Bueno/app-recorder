import { useRecording } from "../../context/recording";

export function Recordings() {
  const { recorder, utils } = useRecording();
  const { recordings } = recorder;
  const { formatTime, formatBytes } = utils;
  return (
    <>
      {recordings.length > 0 && (
        <div className="mt-6 text-left max-w-3xl mx-auto">
          <h3 className="text-lg font-semibold mb-3">Recordings</h3>
          <div className="space-y-4">
            {recordings.map((recordingItem, index) => (
              <div
                key={recordingItem.id}
                className="rounded border border-black/10 p-3 bg-white/70"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm mb-2">
                  <span className="font-medium">Recording {index + 1}</span>
                  <span className="text-xs text-black/60">
                    {new Date(recordingItem.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-black/70 mb-2">
                  <span>Duration: {formatTime(recordingItem.durationMs)}</span>
                  <span>Size: {formatBytes(recordingItem.size)}</span>
                  <span>
                    Res:{" "}
                    {recordingItem.width && recordingItem.height
                      ? `${recordingItem.width}x${recordingItem.height}`
                      : "—"}
                  </span>
                  <span>
                    FPS:{" "}
                    {recordingItem.fps ? Math.round(recordingItem.fps) : "—"}
                  </span>
                </div>
                <video
                  src={recordingItem.url}
                  controls
                  className="w-full rounded bg-black"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  <a
                    href={recordingItem.url}
                    download={`recording-${index + 1}.webm`}
                    className="px-3 py-1.5 bg-blue-500 text-white rounded text-sm"
                  >
                    Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
