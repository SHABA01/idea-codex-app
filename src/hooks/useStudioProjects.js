import { useEffect, useState } from "react";

const STORAGE_KEY = "ideacodex-app-project";

/**
 * One project, kept in this browser.
 * Tool results show in every thinking mode. Chat messages carry a modeId, so
 * each mode keeps its own conversation.
 */
function loadProject() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved?.blocks)) return saved;
  } catch {
    // Nothing saved, or it can't be read: start fresh
  }
  return { id: "default", name: "Untitled Project", blocks: [], lastUpdated: null };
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

  return { project, isSaved, addBlock, updateBlock, clearChat };
}
