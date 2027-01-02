import React, { useEffect, useRef } from "react";
import toolRegistry from "../tools/ToolRegistry";
import "../../../styles/StudioToolLauncher.css";

/**
 * StudioToolLauncher
 *
 * Tool discovery surface.
 * Emits toolId only.
 */
export default function StudioToolLauncher({
  isOpen,
  onClose,
  onSelectTool
}) {
  const ref = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="studio-tool-launcher-backdrop">
      <aside ref={ref} className="studio-tool-launcher">
        <header className="launcher-header">
          <strong>Studio Tools</strong>
          <button className="launcher-close" onClick={onClose}>
            ✕
          </button>
        </header>

        <div className="launcher-list">
          {toolRegistry.map(({ id, name, icon }) => (
            <button
              key={id}
              className="launcher-item"
              onClick={() => {
                onSelectTool(id);
                onClose();
              }}
            >
              <i className={icon} aria-hidden />
              <span className="tool-name">{name}</span>
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
