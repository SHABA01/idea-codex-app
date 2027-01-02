import { useCallback, useEffect, useRef, useState } from "react";
import { postToAI } from "../utils/api";

/** Sends a message in one thinking mode and writes the answer as it arrives. */
export function useThinkingChat({ blocks, addBlock, updateBlock, application, code, onBadCode }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const abortRef = useRef(null);

  const stop = useCallback(() => abortRef.current?.abort(), []);
  useEffect(() => stop, [stop]); // leaving the Studio stops the answer

  /** `extra` is kept with the message, such as which form it is about. */
  const send = async (modeId, text, extra) => {
    if (abortRef.current) return;

    const history = blocks
      .filter((b) => b.modeId === modeId && !b.isError)
      .map((b) => ({ role: b.role === "user" ? "user" : "assistant", content: b.content }));
    const notes = blocks
      .filter((b) => b.role === "tool")
      .map((b) => `# ${b.title}\n\n${b.content}`)
      .join("\n\n");

    const id = crypto.randomUUID();
    const answerId = `${id}-ai`;
    addBlock({ id, role: "user", modeId, content: text, createdAt: Date.now(), ...extra });

    const controller = new AbortController();
    abortRef.current = controller;
    setIsGenerating(true);

    let answer = "";
    const show = (extra) => {
      const block = { content: answer, ...extra };
      if (show.started) return updateBlock(answerId, block);
      show.started = true;
      addBlock({ id: answerId, role: "ai", modeId, createdAt: Date.now(), ...block });
    };

    try {
      const response = await postToAI(
        "think",
        { mode: modeId, notes, application, messages: [...history, { role: "user", content: text }] },
        { code, signal: controller.signal }
      );
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        answer += value;
        show();
      }
    } catch (error) {
      if (controller.signal.aborted) {
        if (answer) show({ note: "Stopped" });
      } else if (answer) {
        show({ note: "The connection dropped, so this answer is cut short" });
      } else {
        answer = error.code ? error.message : "Something went wrong. Please try again.";
        show({ isError: true });
        if (error.code === "bad_code") onBadCode();
      }
    } finally {
      abortRef.current = null;
      setIsGenerating(false);
    }
  };

  return { isGenerating, send, stop };
}
