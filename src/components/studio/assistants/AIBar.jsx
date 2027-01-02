import React, { useCallback, useState, useRef, useEffect } from "react";
import VoiceButton from "../../VoiceButton";
import { voiceSupported } from "../../../hooks/useVoiceTyping";
import { useKeptState } from "../../../hooks/useKeptState";
import "../../../styles/AIBar.css";

export default function AIBar({ onSend, onStop, isGenerating, placeholder, action, formCount, findings = [] }) {
  const [value, setValue] = useKeptState("message", "");
  const [isMultiline, setIsMultiline] = useState(false);

  const textareaRef = useRef(null);
  const composerRef = useRef(null);
  const barRef = useRef(null);

  const lastHeightRef = useRef(0);

  /* Auto-grow textarea, and measure again when its width changes: a narrow box wraps more */
  const fitHeight = useCallback(() => {
    const textarea = textareaRef.current;
    const composer = composerRef.current;
    if (!textarea || !composer) return;

    const MAX_HEIGHT = 160;
    const BASE_HEIGHT = 48;

    textarea.style.height = "auto";
    const newHeight = Math.min(textarea.scrollHeight, MAX_HEIGHT);
    textarea.style.height = `${newHeight}px`;
    textarea.style.overflowY = textarea.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";

    const multiline = newHeight > 52;
    setIsMultiline(multiline);
    composer.style.minHeight = multiline ? `${newHeight + 24}px` : `${BASE_HEIGHT}px`;
  }, []);

  useEffect(fitHeight, [fitHeight, value, placeholder]);

  useEffect(() => {
    let width = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (Math.abs(entry.contentRect.width - width) < 1) return;
      width = entry.contentRect.width;
      fitHeight();
    });
    observer.observe(barRef.current);
    return () => observer.disconnect();
  }, [fitHeight]);

  /* Measure FINAL ai-bar height (loop-safe) */
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const observer = new ResizeObserver(() => {
      const height = Math.ceil(bar.getBoundingClientRect().height);

      // 🔒 prevent feedback loop
      if (height === lastHeightRef.current) return;

      lastHeightRef.current = height;

      document.documentElement.style.setProperty(
        "--ai-bar-height",
        `${height}px`
      );
    });

    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  const shared = [
    "Your messages",
    formCount > 0 && (formCount === 1 ? "your saved form" : `your ${formCount} saved forms`),
    findings.length > 0 && "the findings from other modes"
  ].filter(Boolean);

  const send = () => {
    if (!value.trim() || isGenerating) return;

    const prompt = value.trim();
    setValue("");

    onSend?.(prompt);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div ref={barRef} className="ai-bar">
      <div
        ref={composerRef}
        className={`ai-composer ${isMultiline ? "multiline" : ""}`}
      >
        {action}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder || "Describe your idea or situation…"}
          aria-label="Message"
          rows={1}
        />

        <div className="ai-actions">
          {!isGenerating && <VoiceButton value={value} onChange={setValue} />}
          {isGenerating ? (
            <button className="btn-send" onClick={onStop} title="Stop" aria-label="Stop">
              ■
            </button>
          ) : (
            <button
              className="btn-send"
              onClick={send}
              disabled={!value.trim()}
              title="Send"
              aria-label="Send"
            >
              ➤
            </button>
          )}
        </div>
      </div>

      <div className="ai-bar-meta">
        {findings.length > 0 && (
          <details className="ai-bar-findings">
            <summary>
              {findings.length === 1 ? "1 finding" : `${findings.length} findings`} from other modes
            </summary>
            <ul>
              {findings.map((f) => (
                <li key={f.id}>
                  <strong>{f.label}</strong> {f.text}
                </li>
              ))}
            </ul>
          </details>
        )}
        <span>
          {shared.length > 1 ? `${shared.slice(0, -1).join(", ")} and ${shared.at(-1)}` : shared[0]} go to an AI run by
          Cloudflare. It can be wrong.
          {voiceSupported && " Voice typing uses your browser’s speech service."}
        </span>
      </div>
    </div>
  );
}
