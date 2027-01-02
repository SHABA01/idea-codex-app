import VoiceButton from "../VoiceButton";
import { voiceSupported } from "../../hooks/useVoiceTyping";
import { MAX_CHARS, MIN_CHARS } from "../../../checker/index.js";
import CriteriaNote from "./CriteriaNote";
import "../../styles/ApplicationForm.css";

export default function ApplicationForm({ value, onChange, onCheck, isChecking, error, funder, hasForms }) {
  const length = value.trim().length;
  const problem =
    length < MIN_CHARS
      ? length > 0 && `Add ${MIN_CHARS - length} more characters`
      : length > MAX_CHARS && `Remove ${(length - MAX_CHARS).toLocaleString()} characters`;

  return (
    <form
      className="application-form"
      onSubmit={(e) => {
        e.preventDefault();
        onCheck();
      }}
    >
      <p id="application-help">
        Paste each question with your answer. Cover your product, how many customers there are, prices, costs,
        jobs you will create, the UN development goal you support, growth plan, experience and what you have
        learned. Leave out phone numbers, addresses, and bank or ID details.
      </p>
      <div className="application-label">
        <label htmlFor="application">Your questions and answers</label>
        {!isChecking && <VoiceButton value={value} onChange={onChange} />}
      </div>
      <textarea
        id="application"
        aria-describedby="application-help application-privacy"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={"What does your business do?\nWe collect..."}
      />
      <div className="application-actions">
        <span>{problem || `${length.toLocaleString()} of ${MAX_CHARS.toLocaleString()} characters`}</span>
        <button type="submit" disabled={isChecking || length < MIN_CHARS || length > MAX_CHARS}>
          {isChecking ? "Checking..." : "Check it"}
        </button>
      </div>
      <div aria-live="polite">
        {isChecking && <p>Reading your application. This can take a minute or two.</p>}
        {error && <p className="application-error">{error}</p>}
      </div>
      <p id="application-privacy" className="report-small">
        IdeaCodex does not store your application. It is sent to an AI run by Cloudflare, which says it does not
        keep it or train AI on it. {hasForms && "Your saved forms are sent too, to find places where they disagree with it. They do not change the score. "} Your text stays in this tab until you close it. Reports stay in this browser
        until you press Clear chat.
        {voiceSupported &&
          " Voice typing uses your browser's speech service, which may send the sound to the browser's maker."}
      </p>
      <CriteriaNote funder={funder} />
    </form>
  );
}
