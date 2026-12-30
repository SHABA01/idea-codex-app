import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/IdeaCodex_icon_yellow.png";
import TesterCodeForm from "../components/TesterCodeForm";
import VoiceButton from "../components/VoiceButton";
import NeuralNetworkBackground from "../components/NeuralNetworkBackground";
import { voiceSupported } from "../hooks/useVoiceTyping";
import CheckReport from "../components/check/CheckReport";
import { postToAI, useTesterCode } from "../utils/api";
import "../styles/Check.css";

const MIN_CHARS = 300;
const MAX_CHARS = 20000;
const DRAFT_KEY = "ideacodex-check-draft";

// The draft lasts only until this tab closes, because applications are personal
const readDraft = () => {
  try {
    return sessionStorage.getItem(DRAFT_KEY) || "";
  } catch {
    return "";
  }
};

export default function Check() {
  const [code, setCode] = useTesterCode();
  const [application, setApplication] = useState(readDraft);
  const [report, setReport] = useState(null);
  const [previousScore, setPreviousScore] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState("");
  const [codeError, setCodeError] = useState("");
  const abortRef = useRef(null);
  const reportRef = useRef(null);

  useEffect(() => {
    document.title = "Application Checker | IdeaCodex";
    return () => {
      document.title = "IdeaCodex";
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, application);
    } catch {
      // Storage is off: the text stays on the page
    }
  }, [application]);

  useEffect(() => {
    if (report) reportRef.current?.focus();
  }, [report]);

  const length = application.trim().length;
  const problem =
    length < MIN_CHARS
      ? length > 0 && `Add ${MIN_CHARS - length} more characters`
      : length > MAX_CHARS && `Remove ${(length - MAX_CHARS).toLocaleString()} characters`;

  const check = async (e) => {
    e.preventDefault();
    if (isChecking) return;
    setError("");
    setIsChecking(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await postToAI("check", { application }, { code, signal: controller.signal });
      const next = await response.json();
      setPreviousScore(report?.overall ?? null);
      setReport(next);
    } catch (err) {
      if (controller.signal.aborted) return;
      if (err.code === "bad_code") {
        setCode("");
        setCodeError("That code didn't work. Check it and try again.");
      } else {
        setError(err.code ? err.message : "Something went wrong. Please try again.");
      }
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="check-page">
      <NeuralNetworkBackground withSpiral={false} className="check-dots" />
      <header className="check-header">
        <Link to="/" className="check-brand">
          <img src={logo} alt="" />
          IdeaCodex
        </Link>
        <span>Test version</span>
      </header>

      <main className="check-main">
        <h1>Find the weak points before the judges do</h1>
        <p className="check-intro">
          Paste your funding application. You get a practice score, the weak points, and the hard
          questions a judge could ask. It challenges your thinking. It does not write for you.
        </p>

        {!code && <TesterCodeForm onSave={setCode} error={codeError} />}

        <form onSubmit={check} className="check-form">
          <div className="check-label">
            <label htmlFor="application">Your questions and answers</label>
            {!isChecking && <VoiceButton value={application} onChange={setApplication} />}
          </div>
          <p id="application-help" className="check-help">
            Include each question with your answer. Cover your product, how many customers there are, prices,
            costs, jobs you will create, the UN development goal you support, growth plan and experience. Leave out phone numbers, addresses, and bank or ID details.
          </p>
          <textarea
            id="application"
            aria-describedby="application-help application-privacy"
            value={application}
            onChange={(e) => setApplication(e.target.value)}
            placeholder={"What does your business do?\nWe collect..."}
          />
          <div className="check-actions">
            <span className="check-count">
              {problem || `${length.toLocaleString()} of ${MAX_CHARS.toLocaleString()} characters`}
            </span>
            <button type="submit" disabled={!code || isChecking || length < MIN_CHARS || length > MAX_CHARS}>
              {isChecking ? "Checking..." : report ? "Check again" : "Check my application"}
            </button>
          </div>
          <p id="application-privacy" className="check-help">
            IdeaCodex does not store your application. It is sent to an AI run by Cloudflare, which says it
            does not keep it or train AI on it. Your text stays in this tab until you close it.
            {voiceSupported &&
              " Voice typing uses your browser's speech service, which may send the sound to the browser's maker."}
          </p>
        </form>

        <div aria-live="polite">
          {isChecking && (
            <p className="check-status">Reading your application. This can take a minute or two.</p>
          )}
          {error && <p className="check-error">{error}</p>}
        </div>

        {report && (
          <section ref={reportRef} tabIndex={-1} className={isChecking ? "check-stale" : ""} aria-label="Your report">
            <CheckReport report={report} previousScore={previousScore} />
          </section>
        )}
      </main>

      <footer className="check-footer">
        The score uses the criteria and weights{" "}
        <a
          href="https://www.tonyelumelufoundation.org/faq-tef-entrepreneurship-programme-selection-process"
          target="_blank"
          rel="noreferrer"
        >
          published by the Tony Elumelu Foundation
        </a>
        . IdeaCodex is independent and has no link with the foundation. This is practice, and it cannot tell
        you whether you will be selected.
      </footer>
    </div>
  );
}
