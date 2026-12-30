import { useVoiceTyping, voiceSupported } from "../hooks/useVoiceTyping";
import "../styles/VoiceButton.css";

function Voice({ value, onChange }) {
  const { isListening, error, toggle } = useVoiceTyping({ value, onChange });
  const label = isListening ? "Stop voice typing" : "Speak instead of typing";

  return (
    <span className="voice">
      <span role="status" className="voice-status">
        {error || (isListening && "Listening…")}
      </span>
      <button
        type="button"
        className={`voice-button ${isListening ? "listening" : ""}`}
        onClick={toggle}
        aria-pressed={isListening}
        aria-label={label}
        title={label}
      >
        <i className="fa-solid fa-microphone" aria-hidden />
      </button>
    </span>
  );
}

export default function VoiceButton(props) {
  return voiceSupported ? <Voice {...props} /> : null;
}
