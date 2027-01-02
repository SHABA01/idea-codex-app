import { useState, useMemo, useCallback } from "react";
import { countUse } from "../utils/usage";
import { forgetKept, useKeptState } from "./useKeptState";

/**
 * useStudioTool
 *
 * Centralized controller for:
 * - tool launcher
 * - active tool lifecycle
 * - draft state
 * - insertion into canvas
 */
export function useStudioTool({ toolRegistry, onInsertBlock }) {
  const [isLauncherOpen, setLauncherOpen] = useState(false);
  const [activeToolId, setActiveToolId] = useKeptState("open-tool", "");
  const [draft, setDraft] = useState(null);
  const [status, setStatus] = useState("draft"); // draft | ready | locked
  const [hint, setHint] = useState(""); // what is still missing before insert

  const activeTool = useMemo(
    () => toolRegistry.find((t) => t.id === activeToolId) || null,
    [activeToolId, toolRegistry]
  );


  /* =========================
     Launcher controls
     ========================= */

  const openLauncher = () => setLauncherOpen(true);
  const closeLauncher = () => setLauncherOpen(false);

  /* =========================
     Tool lifecycle
     ========================= */

  const openTool = (toolId) => {
    // Reopening the open tool keeps what was typed
    if (toolId !== activeToolId) {
      setActiveToolId(toolId);
      setDraft(null);
      setStatus("draft");
      setHint("");
    }
    setLauncherOpen(false);
  };

  const closeTool = () => {
    setActiveToolId("");
    setDraft(null);
    setStatus("draft");
    setHint("");
  };

  /* =========================
     Draft + insert
     ========================= */

  // Stable identities: tools call these from effects
  const updateDraft = useCallback((nextDraft) => setDraft(nextDraft), []);

  const setReady = useCallback((isReady, nextHint = "") => {
    setStatus(isReady ? "ready" : "draft");
    setHint(nextHint);
  }, []);

  const insert = () => {
    if (!activeTool || !draft || status !== "ready") return;

    onInsertBlock({
      id: `${Date.now()}-${activeTool.id}`,
      type: "section",
      role: "tool",
      tool: activeTool.id,
      source: activeTool.name,
      title: draft.title,
      content: draft.content, // Markdown text
      data: draft.data, // the same output, structured
      createdAt: Date.now()
    });
    countUse("tool", activeTool.id);
    forgetKept(`tool-${activeTool.id}`); // start empty next time

    closeTool();
  };

  return {
    /* state */
    activeTool,
    activeToolId,
    isLauncherOpen,
    draft,
    status,
    hint,

    /* launcher */
    openLauncher,
    closeLauncher,

    /* tool */
    openTool,
    closeTool,

    /* data */
    updateDraft,
    insert,
    setReady
  };
}
