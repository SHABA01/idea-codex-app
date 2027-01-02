import { useState } from "react";
import { UNTITLED } from "../../../hooks/useStudioProjects";

/** The project's name. Click to edit it; clicking away or pressing Enter saves it. */
export default function ProjectTitle({ name, onRename }) {
  const [text, setText] = useState(null); // null while not editing

  const save = () => {
    if (text !== null && text.trim() !== name) onRename(text);
    setText(null);
  };

  const value = text ?? name;

  return (
    <h2 className="project-title">
      <input
        aria-label="Project name"
        title="Rename"
        value={value}
        placeholder={UNTITLED}
        size={Math.max(value.length, UNTITLED.length)}
        maxLength={80}
        autoComplete="off"
        enterKeyHint="done"
        onFocus={(e) => {
          setText(name);
          if (name === UNTITLED) e.target.select();
        }}
        onChange={(e) => setText(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Enter") e.target.blur();
          if (e.key === "Escape") setText(null);
        }}
      />
    </h2>
  );
}
