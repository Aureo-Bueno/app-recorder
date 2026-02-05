import { Link } from "react-router";
import { useRecording } from "../context/recording";
import { RecordingControls } from "./recording-controls";
import { RecordingStats } from "./recording-stats";
import { Recordings } from "./recordings";

export const WelcomeContent = () => {
  const { media, preview } = useRecording();
  const { hasPreview, screenVideoRef, cameraVideoRef } = media;
  const { pipPosition, previewRef, pipRef, onPipPointerDown } = preview;

  return (
    <main>
      <div className="p-4 text-center">
        <h2 className="text-xl font-bold mb-3">Screen and Camera Recorder</h2>
        <p className="mx-auto mb-5 max-w-2xl text-sm text-slate-300">
          Grave sua tela e câmera ao mesmo tempo, acompanhe as estatísticas em
          tempo real e gerencie suas gravações em um só lugar.
        </p>
        <Link
          to="/about"
          className="mb-6 inline-flex items-center justify-center rounded-full border border-slate-300/80 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-50"
        >
          Como funciona
        </Link>
        <RecordingControls />

        <RecordingStats />

        {hasPreview && (
          <div
            ref={previewRef}
            className="relative mx-auto w-full max-w-3xl aspect-video rounded bg-black/10 overflow-hidden mb-6"
          >
            <video
              ref={screenVideoRef}
              className="h-full w-full object-contain bg-black"
              muted
              playsInline
            />
            <div
              ref={pipRef}
              className="absolute top-0 left-0 cursor-move touch-none"
              style={{
                transform: `translate(${pipPosition.x}px, ${pipPosition.y}px)`,
              }}
              onPointerDown={onPipPointerDown}
            >
              <video
                ref={cameraVideoRef}
                className="w-40 aspect-video rounded border border-white/60 shadow-lg bg-black"
                muted
                playsInline
              />
            </div>
          </div>
        )}

        <Recordings />
      </div>
    </main>
  );
};
