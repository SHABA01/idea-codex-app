import { addTo, filledIn, findForm, formText, forms, fromOldTool, oldTools } from "../../shared/forms";
import { currentMode } from "../../shared/modes";

/** One saved form, as it shows in the chat. */
export const formBlock = (form, data) => ({
  id: `form-${form.id}`,
  type: "section",
  role: "tool",
  tool: form.id,
  source: "Form",
  title: form.name,
  content: formText(form, data),
  data: filledIn(form, data),
  createdAt: Date.now()
});

/**
 * Brings a project saved before 2 January 2027 up to date: chats move to the
 * mode that took over theirs, and the old tools' answers move into the forms.
 */
export function upgradeProject(project) {
  const moved = new Map();
  const blocks = project.blocks.flatMap((block) => {
    if (block.role !== "tool") return [block.modeId ? { ...block, modeId: currentMode(block.modeId) } : block];
    if (!block.data || !oldTools.includes(block.tool)) return [block]; // can't be moved: it stays as text

    for (const [formId, data] of Object.entries(fromOldTool(block.tool, block.data))) {
      moved.set(formId, addTo(findForm(formId), moved.get(formId), data));
    }
    return [];
  });
  const saved = forms.filter(({ id }) => moved.has(id)).map((form) => formBlock(form, moved.get(form.id)));
  return { ...project, version: 2, blocks: [...blocks, ...saved] };
}

/** Answers typed into an old tool but not sent to the canvas when this version arrived. */
export function oldDrafts() {
  const drafts = {};
  for (const toolId of oldTools) {
    let data = null;
    try {
      data = JSON.parse(sessionStorage.getItem(`ideacodex-kept-tool-${toolId}`));
    } catch {
      // Nothing was kept, or it can't be read
    }
    if (!data) continue;
    const key = { "competitor-breakdown": "competitors", "assumption-test": "assumptions", "feature-prioritizer": "features" }[toolId];
    for (const [formId, more] of Object.entries(fromOldTool(toolId, key ? { [key]: data } : data))) {
      const form = findForm(formId);
      if (Object.keys(filledIn(form, more)).length) drafts[formId] = addTo(form, drafts[formId], more);
    }
  }
  return drafts;
}
