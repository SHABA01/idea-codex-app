import React, { useEffect, useRef, useState } from "react";
import ChatBubble from "./ChatBubble";
import CheckReport from "../../check/CheckReport";
import ConfirmButton from "../../ConfirmButton";
import { findForm } from "../../../../shared/forms";
import { findMode } from "../../../modes/modeConfig";
import "../../../styles/StudioCanvas.css";

const NEAR_BOTTOM_PX = 80;

export default function StudioCanvas({ blocks = [], isTyping = false, mode, canAsk, onChallenge, onEdit, onRemove, sorter, onCheck }) {
  const isEmpty = blocks.length === 0;
  const lastSavedAt = blocks.at(-1)?.createdAt;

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
  }, [blocks.length, isTyping, lastSavedAt]); // a form saved again keeps the same length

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
                ? "Paste your questions and answers to start."
                : "Describe your idea below, or open Tools to write down what you have decided."}
            </p>
            {mode.funder && onCheck && (
              <button type="button" className="judge-action" onClick={onCheck}>
                Check my application
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const actionsFor = (block) => {
    if (block.role === "user" && canAsk && !block.about) {
      const isBusy = sorter.busyId === block.id;
      return (
        <button
          className="msg-action-btn"
          title="Copy your words into the form they belong to. You check it before saving."
          disabled={Boolean(sorter.busyId)}
          onClick={() => sorter.sort(block)}
        >
          {isBusy ? "Sorting…" : "→ Put in a form"}
        </button>
      );
    }
    if (block.role !== "tool") return null;
    return (
      <>
        {canAsk && (
          <button className="msg-action-primary" disabled={isTyping} onClick={() => onChallenge(block)}>
            Challenge this
          </button>
        )}
        {findForm(block.tool) && (
          <button className="msg-action-btn" onClick={() => onEdit(block.tool)}>
            Edit
          </button>
        )}
        <ConfirmButton className="msg-action-btn" question="Delete for good?" onConfirm={() => onRemove(block.id)}>
          Delete
        </ConfirmButton>
      </>
    );
  };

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
          // Each form keeps its own header
          const isGrouped = prev && block.role !== "tool" && prev.role === block.role;

          return (
            <ChatBubble
              key={block.id}
              block={block}
              isGrouped={isGrouped}
              note={sorter.note?.id === block.id && sorter.note.text}
              actions={actionsFor(block)}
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
