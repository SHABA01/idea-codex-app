import React, { useEffect, useRef, useState } from "react";
import ChatBubble from "./ChatBubble";
import CheckReport from "../../check/CheckReport";
import { findMode } from "../../../modes/modeConfig";
import "../../../styles/StudioCanvas.css";

const NEAR_BOTTOM_PX = 80;

export default function StudioCanvas({ blocks = [], isTyping = false, mode }) {
  const isEmpty = blocks.length === 0;

  const timelineRef = useRef(null);
  const bottomRef = useRef(null);
  const reportRef = useRef(null); // the newest report

  const [isAtBottom, setIsAtBottom] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  // 🔒 Source of truth for auto-scroll permission
  const allowAutoScrollRef = useRef(true);

  const forceRecomputeScrollState = () => {
    requestAnimationFrame(() => {
      updateScrollPosition();
    });
  };

  /* =========================
     Scroll position detection
     ========================= */
  const updateScrollPosition = () => {
    const el = timelineRef.current;
    if (!el) return;

    const distance =
      el.scrollHeight - el.scrollTop - el.clientHeight;

    const nearBottom = distance <= NEAR_BOTTOM_PX;

    setIsAtBottom(nearBottom);
    allowAutoScrollRef.current = nearBottom;

    if (nearBottom && unreadCount !== 0) {
      setUnreadCount(0);
    }
  };

  /* =========================
     Scroll listener (user intent)
     ========================= */
  useEffect(() => {
    const el = timelineRef.current;
    if (!el) return;

    el.addEventListener("scroll", updateScrollPosition);

    // 🔑 Survives hard refresh
    requestAnimationFrame(updateScrollPosition);

    return () =>
      el.removeEventListener("scroll", updateScrollPosition);
  }, []);

  /* =========================
     Recalculate after content changes
     ========================= */
  useEffect(() => {
    requestAnimationFrame(updateScrollPosition);
  }, [blocks.length, isTyping]);

  /* =========================
     New content handling
     ========================= */
  useEffect(() => {
    // Always show what the user just sent or inserted themselves
    const lastRole = blocks[blocks.length - 1]?.role;
    if (lastRole === "user" || lastRole === "tool" || lastRole === "report") {
      allowAutoScrollRef.current = true;
    }

    if (!allowAutoScrollRef.current) {
      setUnreadCount((c) => c + 1);
      return;
    }

    requestAnimationFrame(() => {
      // A report is long, so show where it starts
      if (lastRole === "report") reportRef.current?.scrollIntoView();
      else bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      forceRecomputeScrollState(); // 🔑
    });
  }, [blocks.length, isTyping]);

  /* =========================
     Follow an answer while it is being written
     ========================= */
  const lastBlock = blocks[blocks.length - 1];
  const answerLength = lastBlock?.role === "ai" ? lastBlock.content.length : 0;

  useEffect(() => {
    if (!isTyping || !allowAutoScrollRef.current) return;
    bottomRef.current?.scrollIntoView();
  }, [answerLength, isTyping]);

  /* =========================
     Empty state
     ========================= */
  if (isEmpty) {
    return (
      <div className="studio-canvas">
        <div className="canvas-empty">
          <div className="canvas-empty-inner">
            <p className="primary">{mode.label}</p>
            <p className="secondary">
              {mode.hint}.{" "}
              {mode.funder
                ? "Press Check my application to start."
                : "Describe your idea below, or open Tools to work out the details first."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* =========================
     Render
     ========================= */
  return (
    <div className="studio-canvas">
      <div className="chat-timeline" ref={timelineRef}>
        {blocks.map((block, index) => {
          if (block.role === "report") {
            return (
              <div key={block.id} ref={reportRef}>
                <CheckReport
                  report={block.report}
                  previousScore={block.previousScore}
                  funder={findMode(block.modeId).funder}
                />
              </div>
            );
          }

          const prev = blocks[index - 1];
          const isGrouped =
            prev &&
            block.role !== "tool" && // each tool result keeps its own header
            prev.senderId === block.senderId &&
            prev.role === block.role;

          return (
            <ChatBubble
              key={block.id}
              block={block}
              isGrouped={isGrouped}
              isMine={block.role === "user"}
              highlightable={block.role !== "user"}
            />
          );
        })}

        {isTyping && lastBlock?.role !== "ai" && (
          <div className="msg-row left">
            <div className="msg ai typing">
              <span className="dot" />
              <span className="dot" />
              <span className="dot" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {!isAtBottom && (
        <button
          className="scroll-to-bottom centered"
          onClick={() => {
            allowAutoScrollRef.current = true;
            bottomRef.current?.scrollIntoView({ behavior: "smooth" });
            setUnreadCount(0);
            forceRecomputeScrollState(); // 🔑
          }}
          title="Jump to latest"
        >
          ↓
          {unreadCount > 0 && (
            <span className="unread-badge">
              {unreadCount}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
