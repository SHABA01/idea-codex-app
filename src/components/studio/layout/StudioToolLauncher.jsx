import React, { useEffect, useRef } from "react";
import { tools } from "../toolList";
import "../../../styles/StudioToolLauncher.css";

/** The list of forms, and Export. `statusOf` says what is in each one. */
export default function StudioToolLauncher({ isOpen, onClose, onSelectTool, statusOf }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    const handleEscape = (e) => e.key === "Escape" && onClose();

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="studio-tool-launcher-backdrop">
      <aside ref={ref} className="studio-tool-launcher">
        <header className="launcher-header">
          <strong>Tools</strong>
          <button className="launcher-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>
        <p className="launcher-intro">
          Write down what you have decided. The AI reads your saved forms in every mode.
        </p>

        <div className="launcher-list">
          {tools.map(({ id, name, icon, hint }) => (
            <button
              key={id}
              className="launcher-item"
              onClick={() => {
                onSelectTool(id);
                onClose();
              }}
            >
              <i className={icon} aria-hidden />
              <span>
                <span className="tool-name">{name}</span>
                <small>{hint}</small>
              </span>
              {statusOf(id) && <span className="launcher-status">{statusOf(id)}</span>}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
