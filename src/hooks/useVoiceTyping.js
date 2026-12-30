import { useCallback, useEffect, useRef, useState } from "react";

// The browser's own speech service: free, and nothing passes through our server.
// Firefox doesn't have one, so the button is hidden there.
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
export const voiceSupported = Boolean(Recognition);

const MESSAGES = {
  "not-allowed": "Allow the microphone in your browser to use voice typing.",
  "service-not-allowed": "Voice typing is turned off in this browser.",
  "audio-capture": "No microphone was found.",
  network: "Voice typing needs an internet connection."
};

/** Adds what the person says to the end of `value`, as they speak. */
export function useVoiceTyping({ value, onChange }) {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);

  const stop = useCallback(() => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    recognition?.stop();
    setIsListening(false);
  }, []);

  useEffect(
    () => () => {
      const recognition = recognitionRef.current;
      recognitionRef.current = null;
      recognition?.abort();
    },
    []
  );

  const start = () => {
    setError("");
    const recognition = new Recognition();
    recognition.lang = navigator.language;
    recognition.interimResults = true;

    // One phrase at a time, then listen again. Android repeats words when
    // it is asked to listen continuously.
    let before = value.trimEnd();
    let heard = "";

    recognition.onresult = (event) => {
      heard = [...event.results].map((result) => result[0].transcript).join("").trim();
      if (heard) onChange(before ? `${before} ${heard}` : heard);
    };
    recognition.onerror = (event) => {
      if (event.error in MESSAGES) setError(MESSAGES[event.error]);
      if (event.error !== "no-speech") stop();
    };
    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return;
      if (!heard) return stop(); // silence: don't leave the microphone on
      before = before ? `${before} ${heard}` : heard;
      heard = "";
      recognition.start();
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  return { isListening, error, toggle: isListening ? stop : start };
}
