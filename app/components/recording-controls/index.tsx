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
        className={`px-4 py-2 text-white rounded ${
          recording ? "bg-red-500" : "bg-green-500"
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
        className={`px-4 py-2 text-white rounded ${
          paused ? "bg-blue-500" : "bg-yellow-500"
        }`}
        onClick={paused ? resumeRecording : pauseRecording}
        disabled={!recording || loading}
      >
        {paused ? "Resume" : "Pause"}
      </button>
      <button
        className="px-4 py-2 text-white rounded bg-blue-600 transition hover:bg-blue-500 disabled:opacity-60"
        onClick={switchScreen}
        disabled={!recording || loading || switchingScreen}
      >
        {switchingScreen ? "Trocando..." : "Trocar tela"}
      </button>
    </div>
  );
}
