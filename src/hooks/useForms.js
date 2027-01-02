import { useState } from "react";
import { addTo, currentTool, filledIn, findForm, formText } from "../../shared/forms";
import { countUse } from "../utils/usage";
import { formBlock, oldDrafts } from "../utils/upgradeProject";
import { useKeptState } from "./useKeptState";

const without = (object, key) => Object.fromEntries(Object.entries(object).filter(([k]) => k !== key));

/**
 * The forms: which one is open, what is typed but not saved yet, and the one
 * saved version of each, which is a block in the chat.
 */
export function useForms({ blocks, saveBlock }) {
  const [openId, setOpenId] = useKeptState("open-tool", "");
  const [drafts, setDrafts] = useKeptState("drafts", oldDrafts);
  const [fromChat, setFromChat] = useState({}); // { formId: [fieldId] }, answers the person has not checked yet

  const savedData = (id) => blocks.find((b) => b.role === "tool" && b.tool === id)?.data;
  const dataOf = (id) => drafts[id] ?? savedData(id) ?? {};
  const forget = (id) => {
    setDrafts((all) => without(all, id));
    setFromChat((all) => without(all, id));
  };
  const isUnsaved = (id) => {
    const form = findForm(id);
    return Boolean(form && drafts[id]) && formText(form, drafts[id]) !== formText(form, savedData(id));
  };

  return {
    openId: currentTool(openId),
    open: setOpenId,
    close: () => setOpenId(""),
    dataOf,
    isUnsaved,
    isSaved: (id) => Boolean(savedData(id)),
    canSave: (id) => isUnsaved(id) && Object.keys(filledIn(findForm(id), drafts[id])).length > 0,
    toCheck: fromChat,

    change: (id, field, value) => setDrafts((all) => ({ ...all, [id]: { ...(all[id] ?? savedData(id)), [field]: value } })),
    undo: forget,

    save: (id) => {
      saveBlock(formBlock(findForm(id), dataOf(id)));
      countUse("tool", id);
      forget(id);
      setOpenId("");
    },

    /** Puts words from a chat message into the forms, beside what is already there. Nothing is saved yet. */
    suggest: (answers) => {
      const more = {};
      for (const { place, value } of answers) {
        const [formId, fieldId, itemField] = place.split(".");
        const data = (more[formId] ??= {});
        if (itemField) {
          // A second answer to the same question belongs to another item
          const items = (data[fieldId] ??= []);
          if (!items.length || items.at(-1)[itemField]) items.push({});
          items.at(-1)[itemField] = value;
        } else data[fieldId] = data[fieldId] ? `${data[fieldId]}\n${value}` : value;
      }
      const ids = Object.keys(more);
      setDrafts((all) => ({
        ...all,
        ...Object.fromEntries(ids.map((id) => [id, addTo(findForm(id), all[id] ?? savedData(id) ?? {}, more[id])]))
      }));
      setFromChat((all) => ({ ...all, ...Object.fromEntries(ids.map((id) => [id, Object.keys(more[id])])) }));
      // Start with the form that got the most
      ids.sort((a, b) => Object.keys(more[b]).length - Object.keys(more[a]).length);
      if (ids.length) setOpenId(ids[0]);
    },
  };
}
