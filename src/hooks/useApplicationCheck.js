import { useCallback, useEffect, useRef, useState } from "react";
import { reportText } from "../components/check/reportText";
import { postToAI } from "../utils/api";
import { formNotes } from "../utils/formNotes";

const DRAFT_KEY = "ideacodex-check-draft";

// The draft lasts only until this tab closes, because applications are personal
const readDraft = () => {
  try {
    return sessionStorage.getItem(DRAFT_KEY) || "";
  } catch {
    return "";
  }
};

/** Sends a whole application to a judge, and adds the report to the chat. */
export function useApplicationCheck({ blocks, addBlock, code, onBadCode }) {
  const [draft, setDraft] = useState(readDraft);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, draft);
    } catch {
      // Storage is off: the text stays until the page closes
    }
  }, [draft]);

  const stop = useCallback(() => abortRef.current?.abort(), []);
  useEffect(() => stop, [stop]);

  /** True when a report was added. */
  const check = async (modeId) => {
    if (abortRef.current) return false;
    const controller = new AbortController();
    abortRef.current = controller;
    setError("");
    setIsChecking(true);

    try {
      const response = await postToAI("check", { application: draft, notes: formNotes(blocks) }, { code, signal: controller.signal });
      const report = await response.json();
      const previous = blocks.findLast((b) => b.role === "report" && b.modeId === modeId);
      const id = crypto.randomUUID();
      const createdAt = Date.now();
      addBlock({ id, role: "user", modeId, content: "Check my application.", createdAt });
      addBlock({
        id: `${id}-report`,
        role: "report",
        modeId,
        title: "Practice report",
        content: reportText(report),
        report,
        previousScore: previous?.report.overall,
        createdAt
      });
      return true;
    } catch (err) {
      if (controller.signal.aborted) return false;
      if (err.code === "bad_code") onBadCode();
      else setError(err.code ? err.message : "Something went wrong. Please try again.");
      return false;
    } finally {
      abortRef.current = null;
      setIsChecking(false);
    }
  };

  return { draft, setDraft, isChecking, error, check, stop };
}
