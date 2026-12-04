import { Link } from "react-router";
import { useRecording } from "../../context/recording";

export function Recordings() {
  const { recorder, utils } = useRecording();
  const { recordings, deleteRecording, retryUpload } = recorder;
  const { formatTime, formatBytes } = utils;

  return (
    <>
      {recordings.length > 0 && (
        <section className="rounded-3xl border border-blue-800/70 bg-blue-900/40 p-4 text-left shadow-lg shadow-black/15 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-semibold sm:text-xl">Recordings</h3>
            <Link
              to="/recordings"
              className="text-xs font-semibold text-blue-200 underline-offset-4 hover:underline"
            >
              Ver todos os vídeos processados →
            </Link>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {recordings.map((recordingItem, index) => (
              <div
                key={recordingItem.id}
                className="rounded-2xl border border-white/20 bg-white/85 p-3 text-slate-900 shadow-sm"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Recording {index + 1}</span>
                    {recordingItem.uploadStatus === "uploading" && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        Enviando...
                      </span>
                    )}
                    {recordingItem.uploadStatus === "queued" && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        Salvo na nuvem
                      </span>
                    )}
                    {recordingItem.uploadStatus === "error" && (
                      <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
                        Erro no envio
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-600">
                    {new Date(recordingItem.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-slate-700">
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
                {recordingItem.uploadStatus === "error" &&
                  recordingItem.uploadError && (
                    <p className="mb-2 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
                      {recordingItem.uploadError}
                    </p>
                  )}
                <video
                  src={recordingItem.url}
                  controls
                  className="w-full rounded-xl bg-black"
                />
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <a
                    href={recordingItem.url}
                    download={`recording-${index + 1}.webm`}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white transition hover:bg-blue-500"
                  >
                    Download
                  </a>
                  {recordingItem.uploadStatus === "queued" && (
                    <Link
                      to="/recordings"
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-sm text-white transition hover:bg-emerald-600"
                    >
                      Ver na biblioteca
                    </Link>
                  )}
                  {recordingItem.uploadStatus === "error" && (
                    <button
                      type="button"
                      onClick={() => {
                        void retryUpload(recordingItem.id);
                      }}
                      className="rounded-lg bg-amber-600 px-3 py-1.5 text-sm text-white transition hover:bg-amber-500"
                    >
                      Tentar novamente
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteRecording(recordingItem.id)}
                    className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white transition hover:bg-red-500"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
