import { Link } from "react-router";
import { useRecording } from "../context/recording";
import { RecordingControls } from "./recording-controls";
import { RecordingStats } from "./recording-stats";
import { Recordings } from "./recordings";

export const WelcomeContent = () => {
  const { media, preview } = useRecording();
  const { hasPreview, hasCamera, screenVideoRef, cameraVideoRef } = media;
  const { pipPosition, previewRef, pipRef, onPipPointerDown } = preview;

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="rounded-3xl border border-blue-800/70 bg-blue-900/50 px-5 py-8 text-center shadow-lg shadow-black/20 backdrop-blur sm:px-8">
          <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
            Screen and Camera Recorder
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Grave sua tela e câmera ao mesmo tempo, acompanhe as estatísticas
            em tempo real e gerencie suas gravações em um só lugar.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/recordings"
              className="inline-flex items-center justify-center rounded-full bg-blue-500 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-400"
            >
              Meus vídeos gravados
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center justify-center rounded-full border border-slate-300/80 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-50"
            >
              Como funciona
            </Link>
          </div>
        </header>

        <section className="rounded-3xl border border-blue-800/70 bg-blue-900/40 px-4 py-5 shadow-lg shadow-black/15 sm:px-6">
          <RecordingControls />
          <RecordingStats />
        </section>

        {hasPreview && (
          <section className="rounded-3xl border border-blue-800/70 bg-blue-900/40 p-4 shadow-lg shadow-black/15 sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold">Preview ao vivo</h3>
              <span className="rounded-full border border-emerald-300/50 bg-emerald-300/10 px-3 py-1 text-xs font-semibold text-emerald-200">
                {hasCamera ? "Câmera + Tela" : "Somente Tela"}
              </span>
            </div>
            <div
              ref={previewRef}
              className="relative mx-auto aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black/50"
            >
              <video
                ref={screenVideoRef}
                className="h-full w-full object-contain bg-black"
                muted
                playsInline
              />
              {hasCamera && (
                <div
                  ref={pipRef}
                  className="absolute left-0 top-0 cursor-move touch-none"
                  style={{
                    transform: `translate(${pipPosition.x}px, ${pipPosition.y}px)`,
                  }}
                  onPointerDown={onPipPointerDown}
                >
                  <video
                    ref={cameraVideoRef}
                    className="aspect-video w-36 rounded-lg border border-white/50 bg-black shadow-lg sm:w-44"
                    muted
                    playsInline
                  />
                </div>
              )}
            </div>
          </section>
        )}

        <Recordings />
      </div>
    </main>
  );
};
