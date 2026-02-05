import { RecordingProvider } from "../context/recording";
import { WelcomeContent } from "../components/WelcomeContent";

export function Welcome() {
  return (
    <RecordingProvider>
      <WelcomeContent />
    </RecordingProvider>
  );
}
