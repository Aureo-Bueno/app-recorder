import { useRecording } from "../../context/recording";
import type {
  RecordingBitrate,
  RecordingFps,
  RecordingResolution,
} from "../../context/recording";

export function RecordingControls() {
  const { recorder, media } = useRecording();
  const { hasPreview } = media;
  const {
    recording,
    paused,
    loading,
    previewLoading,
    switchingScreen,
    resolution,
    fps,
    bitrate,
    microphones,
    selectedMicrophoneId,
    setResolution,
    setFps,
    setBitrate,
    selectMicrophone,
    startPreview,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    switchScreen,
  } = recorder;

  const isBusy = loading || previewLoading;
  const configDisabled = recording || isBusy || switchingScreen;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 text-left sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-200">
          Microfone
          <select
            className="rounded-lg border border-slate-500 bg-slate-900 px-3 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-60"
            value={selectedMicrophoneId}
            onChange={(event) => {
              void selectMicrophone(event.target.value);
            }}
            disabled={configDisabled}
          >
            {microphones.map((microphone) => (
              <option
                key={microphone.deviceId || "system-default"}
                value={microphone.deviceId}
              >
                {microphone.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-200">
          Resolução
          <select
            className="rounded-lg border border-slate-500 bg-slate-900 px-3 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-60"
            value={resolution}
            onChange={(event) =>
              setResolution(event.target.value as RecordingResolution)
            }
            disabled={configDisabled}
          >
            <option value="720p">1280x720 (720p)</option>
            <option value="1080p">1920x1080 (1080p)</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-200">
          FPS
          <select
            className="rounded-lg border border-slate-500 bg-slate-900 px-3 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-60"
            value={fps}
            onChange={(event) =>
              setFps(Number(event.target.value) as RecordingFps)
            }
            disabled={configDisabled}
          >
            <option value={30}>30</option>
            <option value={60}>60</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-200">
          Bitrate
          <select
            className="rounded-lg border border-slate-500 bg-slate-900 px-3 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-60"
            value={bitrate}
            onChange={(event) =>
              setBitrate(Number(event.target.value) as RecordingBitrate)
            }
            disabled={configDisabled}
          >
            <option value={2500000}>2.5 Mbps</option>
            <option value={5000000}>5 Mbps</option>
            <option value={8000000}>8 Mbps</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        <button
          className={`rounded-lg px-4 py-2 font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
            recording
              ? "bg-red-700 text-white hover:bg-red-600"
              : "bg-green-700 text-white hover:bg-green-600"
          }`}
          onClick={recording ? stopRecording : startRecording}
          disabled={isBusy}
        >
          {loading
            ? "Preparing..."
            : recording
              ? "Stop Recording"
              : "Start Recording"}
        </button>
        <button
          className="rounded-lg bg-slate-700 px-4 py-2 font-semibold text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-60"
          onClick={startPreview}
          disabled={hasPreview || recording || isBusy || switchingScreen}
        >
          {previewLoading
            ? "Abrindo preview..."
            : hasPreview
              ? "Preview ativo"
              : "Preview"}
        </button>
        <button
          className={`rounded-lg px-4 py-2 font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
            paused
              ? "bg-blue-700 text-white hover:bg-blue-600"
              : "bg-amber-400 text-slate-900 hover:bg-amber-300"
          }`}
          onClick={paused ? resumeRecording : pauseRecording}
          disabled={!recording || isBusy}
        >
          {paused ? "Resume" : "Pause"}
        </button>
        <button
          className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
          onClick={switchScreen}
          disabled={!recording || isBusy || switchingScreen}
        >
          {switchingScreen ? "Trocando..." : "Trocar tela"}
        </button>
      </div>
    </div>
  );
}
