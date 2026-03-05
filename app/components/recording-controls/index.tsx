import { useRecording } from "../../context/recording";

export function RecordingControls() {
  const { recorder } = useRecording();
  const {
    recording,
    paused,
    loading,
    switchingScreen,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    switchScreen,
  } = recorder;
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
      <button
        className={`rounded px-4 py-2 font-semibold ${
          recording
            ? "bg-red-700 text-white hover:bg-red-600"
            : "bg-green-700 text-white hover:bg-green-600"
        }`}
        onClick={recording ? stopRecording : startRecording}
        disabled={loading}
      >
        {loading
          ? "Preparing..."
          : recording
            ? "Stop Recording"
            : "Start Recording"}
      </button>
      <button
        className={`rounded px-4 py-2 font-semibold ${
          paused
            ? "bg-blue-700 text-white hover:bg-blue-600"
            : "bg-amber-400 text-slate-900 hover:bg-amber-300"
        }`}
        onClick={paused ? resumeRecording : pauseRecording}
        disabled={!recording || loading}
      >
        {paused ? "Resume" : "Pause"}
      </button>
      <button
        className="rounded bg-blue-700 px-4 py-2 font-semibold text-white transition hover:bg-blue-600 disabled:opacity-60"
        onClick={switchScreen}
        disabled={!recording || loading || switchingScreen}
      >
        {switchingScreen ? "Trocando..." : "Trocar tela"}
      </button>
    </div>
  );
}
