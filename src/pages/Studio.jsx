import React, { useState } from "react";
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
import TesterCodeForm from "../components/TesterCodeForm";
import { useThinkingChat } from "../hooks/useThinkingChat";
import { useTesterCode } from "../utils/api";
import { modes } from "../modes/modeConfig";
import toolRegistry from "../components/studio/tools/ToolRegistry";

export default function Studio() {
  const { project, isSaved, addBlock, updateBlock, clearChat } = useStudioProjects();
  const [modeId, setModeId] = useState(modes[0].id);
  const [code, setCode] = useTesterCode();
  const [codeError, setCodeError] = useState("");

  const chat = useThinkingChat({
    blocks: project.blocks,
    addBlock,
    updateBlock,
    code,
    onBadCode: () => {
      setCode("");
      setCodeError("That code didn't work. Check it and try again.");
    }
  });

  // Tool results show in every mode; each mode has its own chat
  const visibleBlocks = project.blocks.filter(
    (b) => b.role === "tool" || b.modeId === modeId
  );

  const tool = useStudioTool({
    toolRegistry,
    onInsertBlock: addBlock
  });

  return (
    <StudioLayout
      flyoutOpen={!!tool.activeTool}
      topbar={
        <StudioTopbar
          projectName={project.name}
          isSaved={isSaved}
          lastUpdated={project.lastUpdated}
          modeId={modeId}
          onChangeMode={(next) => {
            chat.stop();
            setModeId(next);
          }}
          canClear={project.blocks.some((b) => b.modeId === modeId)}
          onClearChat={() => {
            chat.stop();
            clearChat(modeId);
          }}
          onOpenTools={tool.openLauncher}
        />
      }
      launcher={
        <StudioToolLauncher
          isOpen={tool.isLauncherOpen}
          onClose={tool.closeLauncher}
          onSelectTool={tool.openTool}
        />
      }
      canvas={<StudioCanvas key={modeId} blocks={visibleBlocks} mode={modes.find((m) => m.id === modeId)} isTyping={chat.isGenerating} />}
      flyout={
        tool.activeTool && (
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
