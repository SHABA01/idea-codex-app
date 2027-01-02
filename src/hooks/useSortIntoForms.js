import { useRef, useState } from "react";
import { postToAI } from "../utils/api";

/** Asks the AI where the words of one chat message belong in the forms. */
export function useSortIntoForms({ blocks, suggest, code, onBadCode }) {
  const [busyId, setBusyId] = useState(null);
  const [note, setNote] = useState(null); // { id, text }, shown under that message
  const busyRef = useRef(false);

  const sort = async (block) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusyId(block.id);
    setNote(null);

    // What the message was an answer to
    const chat = blocks.filter((b) => b.modeId === block.modeId);
    const before = chat.slice(0, chat.findIndex((b) => b.id === block.id)).findLast((b) => b.role !== "user" && !b.isError);

    try {
      const response = await postToAI("sort", { message: block.content, before: before?.content }, { code });
      const { answers } = await response.json();
      if (answers.length) suggest(answers);
      else setNote({ id: block.id, text: "Nothing in this message answers a form’s question." });
    } catch (error) {
      setNote({ id: block.id, text: error.code ? error.message : "Something went wrong. Please try again." });
      if (error.code === "bad_code") onBadCode();
    } finally {
      busyRef.current = false;
      setBusyId(null);
    }
  };

  return { sort, busyId, note };
}
