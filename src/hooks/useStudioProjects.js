import { useEffect, useState } from "react";
import { upgradeProject } from "../utils/upgradeProject";

const STORAGE_KEY = "ideacodex-app-project";
const BACKUP_KEY = "ideacodex-app-project-before-forms"; // as it was before upgradeProject
export const UNTITLED = "Untitled Project";

/**
 * One project, kept in this browser.
 * Forms show in every thinking mode. Chat messages carry a modeId, so
 * each mode keeps its own conversation.
 */
function loadProject() {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    const saved = JSON.parse(text);
    if (Array.isArray(saved?.blocks)) {
      const project = { ...saved, name: saved.name || UNTITLED };
      if (project.version) return project;
      try {
        localStorage.setItem(BACKUP_KEY, text);
      } catch {
        // No room for a copy
      }
      return upgradeProject(project);
    }
  } catch {
    // Nothing saved, or it can't be read: start fresh
  }
  return { version: 2, id: "default", name: UNTITLED, blocks: [], lastUpdated: null };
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

  /** Adds the block at the end, in place of an earlier one with the same id. */
  const saveBlock = (block) => setBlocks((blocks) => [...blocks.filter((b) => b.id !== block.id), block]);

  const removeBlock = (id) => setBlocks((blocks) => blocks.filter((b) => b.id !== id));

  const updateBlock = (id, changes) =>
    setBlocks((blocks) => blocks.map((b) => (b.id === id ? { ...b, ...changes } : b)));

  const clearChat = (modeId) =>
    setBlocks((blocks) => blocks.filter((b) => b.modeId !== modeId));

  const rename = (name) =>
    setProject((p) => ({ ...p, name: name.trim() || UNTITLED, lastUpdated: Date.now() }));

  return { project, isSaved, addBlock, updateBlock, saveBlock, removeBlock, clearChat, rename };
}
