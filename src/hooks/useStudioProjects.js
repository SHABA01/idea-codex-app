import { useEffect, useState } from "react";

const STORAGE_KEY = "ideacodex-app-project";
export const UNTITLED = "Untitled Project";

/**
 * One project, kept in this browser.
 * Tool results show in every thinking mode. Chat messages carry a modeId, so
 * each mode keeps its own conversation.
 */
function loadProject() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved?.blocks)) return { ...saved, name: saved.name || UNTITLED };
  } catch {
    // Nothing saved, or it can't be read: start fresh
  }
  return { id: "default", name: UNTITLED, blocks: [], lastUpdated: null };
}

export function useStudioProjects() {
  const [project, setProject] = useState(loadProject);
  const [isSaved, setIsSaved] = useState(true);

  useEffect(() => {
    if (!project.lastUpdated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
      setIsSaved(true);
    } catch {
      setIsSaved(false); // storage is full or turned off
    }
  }, [project]);

  const setBlocks = (change) =>
    setProject((p) => ({ ...p, blocks: change(p.blocks), lastUpdated: Date.now() }));

  const addBlock = (block) => setBlocks((blocks) => [...blocks, block]);

  const updateBlock = (id, changes) =>
    setBlocks((blocks) => blocks.map((b) => (b.id === id ? { ...b, ...changes } : b)));

  const clearChat = (modeId) =>
    setBlocks((blocks) => blocks.filter((b) => b.modeId !== modeId));

  const rename = (name) =>
    setProject((p) => ({ ...p, name: name.trim() || UNTITLED, lastUpdated: Date.now() }));

  return { project, isSaved, addBlock, updateBlock, clearChat, rename };
}
