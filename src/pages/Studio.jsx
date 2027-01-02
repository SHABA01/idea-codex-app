import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useStudioProjects } from "../hooks/useStudioProjects";
import { useStudioTool } from "../hooks/useStudioTool";

import StudioLayout from "../components/studio/layout/StudioLayout";
import StudioTopbar from "../components/studio/layout/StudioTopbar";
import StudioToolLauncher from "../components/studio/layout/StudioToolLauncher";
import ToolFlyout from "../components/studio/layout/ToolFlyout";
import FlyoutFooter from "../components/studio/layout/FlyoutFooter";
import StudioCanvas from "../components/studio/canvas/StudioCanvas";
import ToolRenderer from "../components/studio/tools/ToolRenderer";
import AIBar from "../components/studio/assistants/AIBar";
import ApplicationForm from "../components/check/ApplicationForm";
import TesterCodeForm from "../components/TesterCodeForm";
import { useApplicationCheck } from "../hooks/useApplicationCheck";
import { useThinkingChat } from "../hooks/useThinkingChat";
import { useTesterCode } from "../utils/api";
import { findMode, modes } from "../modes/modeConfig";
import toolRegistry from "../components/studio/tools/ToolRegistry";

export default function Studio() {
  const { project, isSaved, addBlock, updateBlock, clearChat, rename } = useStudioProjects();
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = findMode(searchParams.get("mode")) || modes[0];
  const modeId = mode.id;
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [code, setCode] = useTesterCode();
  const [codeError, setCodeError] = useState("");

  const onBadCode = () => {
    setCode("");
    setCodeError("That code didn't work. Check it and try again.");
    setIsFormOpen(false);
  };

  const application = useApplicationCheck({ blocks: project.blocks, addBlock, code, onBadCode });

  const chat = useThinkingChat({
    blocks: project.blocks,
    addBlock,
    updateBlock,
    application: mode.funder ? application.draft : "",
    code,
    onBadCode
  });

  // Tool results show in every mode; each mode has its own chat
  const visibleBlocks = project.blocks.filter(
    (b) => b.role === "tool" || b.modeId === modeId
  );

  const tool = useStudioTool({
    toolRegistry,
    onInsertBlock: addBlock
  });

  const showForm = Boolean(mode.funder && code && isFormOpen);

  const stopAll = () => {
    chat.stop();
    application.stop();
  };

  return (
    <StudioLayout
      flyoutOpen={showForm || !!tool.activeTool}
      topbar={
        <StudioTopbar
          projectName={project.name}
          onRename={rename}
          isSaved={isSaved}
          lastUpdated={project.lastUpdated}
          modeId={modeId}
          onChangeMode={(next) => {
            stopAll();
            setIsFormOpen(false);
            setSearchParams({ mode: next }, { replace: true });
          }}
          canClear={project.blocks.some((b) => b.modeId === modeId)}
          onClearChat={() => {
            stopAll();
            clearChat(modeId);
          }}
          onOpenTools={tool.openLauncher}
        />
      }
      launcher={
        <StudioToolLauncher
          isOpen={tool.isLauncherOpen}
          onClose={tool.closeLauncher}
          onSelectTool={(id) => {
            setIsFormOpen(false);
            tool.openTool(id);
          }}
        />
      }
      canvas={<StudioCanvas key={modeId} blocks={visibleBlocks} mode={mode} isTyping={chat.isGenerating || application.isChecking} />}
      flyout={
        showForm ? (
          <ToolFlyout
            tool={{ name: "Your application", icon: "fa-solid fa-clipboard-check" }}
            onClose={() => setIsFormOpen(false)}
          >
            <ApplicationForm
              value={application.draft}
              onChange={application.setDraft}
              onCheck={async () => {
                if (await application.check(modeId)) setIsFormOpen(false);
              }}
              isChecking={application.isChecking}
              error={application.error}
              funder={mode.funder}
            />
          </ToolFlyout>
        ) : tool.activeTool && (
          <ToolFlyout
            tool={tool.activeTool}
            onClose={tool.closeTool}
            footer={
              tool.activeTool.insertable !== false && (
                <FlyoutFooter
                  status={tool.status}
                  hint={tool.hint}
                  onInsert={tool.insert}
                />
              )
            }
          >
            <ToolRenderer
              tool={tool.activeTool}
              project={project}
              onUpdateDraft={tool.updateDraft}
              onReadyChange={tool.setReady}
            />
          </ToolFlyout>
        )
      }
      aiBar={
        code ? (
          <AIBar
            isGenerating={chat.isGenerating}
            placeholder={mode.funder && "Answer a question, or ask about your report…"}
            action={
              mode.funder && !showForm && (
                <button
                  type="button"
                  className="judge-action"
                  onClick={() => {
                    tool.closeTool();
                    setIsFormOpen(true);
                  }}
                >
                  {visibleBlocks.some((b) => b.role === "report") ? "Edit and check again" : "Check my application"}
                </button>
              )
            }
            onSend={(text) => chat.send(modeId, text)}
            onStop={chat.stop}
          />
        ) : (
          <TesterCodeForm onSave={setCode} error={codeError} />
        )
      }
    />
  );
}
