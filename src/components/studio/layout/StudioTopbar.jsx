import React from "react";
import { judges, modes } from "../../../modes/modeConfig";
import "../../../styles/StudioTopbar.css";

/**
 * StudioTopbar
 *
 * Displays project metadata and high-level actions.
 * NO navigation, NO breadcrumbs.
 */
export default function StudioTopbar({
  projectName,
  status,
  isSaved,
  lastUpdated,
  modeId,
  onChangeMode,
  canClear,
  onClearChat,
  onOpenTools
}) {
  const lastSaved =
    lastUpdated &&
    new Date(lastUpdated).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const saveText = !isSaved
    ? "Could not save in this browser"
    : lastSaved
    ? `Saved in this browser ${lastSaved}`
    : "Not saved yet";

  return (
    <div className="studio-project-meta">
      <div className="meta-left">
        <h2>{projectName || "Untitled Project"}</h2>
        <span className="project-status">{status || "Draft"}</span>
        <span className="last-saved">{saveText}</span>
      </div>

      <div className="meta-right">
        <label className="mode-picker">
          <span>Mode</span>
          <select value={modeId} onChange={(e) => onChangeMode(e.target.value)}>
            {[["Think", modes], ["Get judged", judges]].map(([group, choices]) => (
              <optgroup key={group} label={group}>
                {choices.map((mode) => (
                  <option key={mode.id} value={mode.id}>
                    {mode.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>

        {canClear && (
          <button className="clear-chat-btn" onClick={onClearChat}>
            Clear chat
          </button>
        )}

        <button
          className="open-launcher-btn"
          onClick={onOpenTools}
        >
          Tools
        </button>
      </div>
    </div>
  );
}
