import React from "react";
import ReactMarkdown from "react-markdown";

const HEADERS = { user: "You", ai: "IdeaCodex" };

const timeOf = ({ createdAt }) =>
  createdAt ? new Date(createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

/** One message or form. `actions` are the buttons under it. */
export default function ChatBubble({ block, isGrouped, actions, note }) {
  const contentRef = React.useRef(null);
  const [expanded, setExpanded] = React.useState(block.role === "ai"); // answers show in full
  const [overflowing, setOverflowing] = React.useState(false);

  React.useEffect(() => {
    if (!contentRef.current) return;
    setOverflowing(contentRef.current.scrollHeight > 120);
  }, [block.content]);

  return (
    <div className={`msg-row ${block.role === "user" ? "right" : "left"}`}>
      <div className={`msg ${block.role} ${block.isError ? "error" : ""} ${isGrouped ? "grouped" : ""}`}>
        {!isGrouped && (
          <div className="msg-header">
            <span className="tool-name">{HEADERS[block.role] || `${block.title} form`}</span>
          </div>
        )}

        <div ref={contentRef} className={`msg-content ${expanded ? "expanded" : ""}`}>
          <ReactMarkdown>{block.content || ""}</ReactMarkdown>
        </div>

        {overflowing && !expanded && (
          <button className="read-more" onClick={() => setExpanded(true)}>
            …Read more
          </button>
        )}

        <div className={`msg-meta ${expanded ? "expanded" : ""}`}>
          {block.note && `${block.note} · `}
          {timeOf(block)}
        </div>

        {actions && <div className="msg-cta">{actions}</div>}
        {note && <p className="msg-note" role="status">{note}</p>}
      </div>
    </div>
  );
}
