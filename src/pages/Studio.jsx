import React, { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useStudioProjects } from "../hooks/useStudioProjects";
import { useForms } from "../hooks/useForms";
import { useSortIntoForms } from "../hooks/useSortIntoForms";

import StudioLayout from "../components/studio/layout/StudioLayout";
import StudioTopbar from "../components/studio/layout/StudioTopbar";
import StudioToolLauncher from "../components/studio/layout/StudioToolLauncher";
import ToolFlyout from "../components/studio/layout/ToolFlyout";
import FlyoutFooter from "../components/studio/layout/FlyoutFooter";
import StudioCanvas from "../components/studio/canvas/StudioCanvas";
import FormFields from "../components/studio/FormFields";
import ExportTool from "../components/studio/export/ExportTool";
import AIBar from "../components/studio/assistants/AIBar";
import ApplicationForm from "../components/check/ApplicationForm";
import TesterCodeForm from "../components/TesterCodeForm";
import { useApplicationCheck } from "../hooks/useApplicationCheck";
import { useThinkingChat } from "../hooks/useThinkingChat";
import { useTesterCode } from "../utils/api";
import { findMode, judges, modes } from "../modes/modeConfig";
import { tools } from "../components/studio/toolList";
import { findForm } from "../../shared/forms";
import { findingsFor } from "../../shared/findings";

export default function Studio() {
  const { project, isSaved, addBlock, updateBlock, saveBlock, removeBlock, clearChat, rename } = useStudioProjects();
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

  const findings = findingsFor(modeId, [...modes, ...judges], project.blocks);

  const chat = useThinkingChat({
    blocks: project.blocks,
    findings,
    addBlock,
    updateBlock,
    application: mode.funder ? application.draft : "",
    code,
    onBadCode
  });

  // Forms show in every mode; each mode has its own chat
  const visibleBlocks = project.blocks.filter(
    (b) => b.role === "tool" || b.modeId === modeId
  );

  const [isLauncherOpen, setIsLauncherOpen] = useState(false);
  const closeLauncher = useCallback(() => setIsLauncherOpen(false), []);
  const forms = useForms({ blocks: project.blocks, saveBlock });
  const sorter = useSortIntoForms({
    blocks: project.blocks,
    code,
    onBadCode,
    suggest: (answers) => {
      setIsFormOpen(false);
      forms.suggest(answers);
    }
  });
  const openTool = tools.find((tool) => tool.id === forms.openId);
  const openForm = findForm(forms.openId);
  const othersToCheck = Object.keys(forms.toCheck).filter((id) => id !== forms.openId);

  const showTool = (id) => {
    setIsFormOpen(false);
    forms.open(id);
  };

  const showForm = Boolean(mode.funder && code && isFormOpen);

  const openApplication = () => {
    forms.close();
    setIsFormOpen(true);
  };
  const checkLabel = visibleBlocks.some((b) => b.role === "report") ? "Edit and check again" : "Check my application";

  const stopAll = () => {
    chat.stop();
    application.stop();
  };

  return (
    <StudioLayout
      flyoutOpen={showForm || !!openTool}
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
          onOpenTools={() => setIsLauncherOpen(true)}
        />
      }
      launcher={
        <StudioToolLauncher
          isOpen={isLauncherOpen}
          onClose={closeLauncher}
          onSelectTool={showTool}
          statusOf={(id) => (forms.isUnsaved(id) ? "Not saved yet" : forms.isSaved(id) ? "Saved" : "")}
        />
      }
      canvas={
        <StudioCanvas
          key={modeId}
          blocks={visibleBlocks}
          mode={mode}
          isTyping={chat.isGenerating || application.isChecking}
          canAsk={Boolean(code)}
          onChallenge={(block) => chat.send(modeId, `Challenge what I wrote in my ${block.title} form.`, { about: block.tool })}
          onEdit={showTool}
          onRemove={removeBlock}
          sorter={sorter}
          onCheck={code && !showForm ? openApplication : undefined}
        />
      }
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
              hasForms={project.blocks.some((b) => b.role === "tool")}
            />
          </ToolFlyout>
        ) : openTool && (
          <ToolFlyout
            key={openTool.id}
            tool={openTool}
            onClose={forms.close}
            footer={
              openForm && (
                <FlyoutFooter
                  isSaved={forms.isSaved(openForm.id)}
                  isUnsaved={forms.isUnsaved(openForm.id)}
                  canSave={forms.canSave(openForm.id)}
                  onSave={() => forms.save(openForm.id)}
                  onUndo={() => forms.undo(openForm.id)}
                />
              )
            }
          >
            {openForm ? (
              <>
                {forms.toCheck[openForm.id] && (
                  <p className="form-check-note" role="status">
                    Your own words from the chat are in the marked answers. Check them, then save.
                  </p>
                )}
                {othersToCheck.length > 0 && (
                  <p className="form-check-note">
                    Also waiting for you to check:{" "}
                    {othersToCheck.map((id) => (
                      <button key={id} type="button" onClick={() => showTool(id)}>
                        {findForm(id).name}
                      </button>
                    ))}
                  </p>
                )}
                <FormFields
                  form={openForm}
                  data={forms.dataOf(openForm.id)}
                  toCheck={forms.toCheck[openForm.id]}
                  onChange={(field, value) => forms.change(openForm.id, field, value)}
                />
              </>
            ) : (
              <ExportTool project={project} />
            )}
          </ToolFlyout>
        )
      }
      aiBar={
        code ? (
          <AIBar
            isGenerating={chat.isGenerating}
            formCount={project.blocks.filter((b) => b.role === "tool").length}
            findings={findings}
            placeholder={mode.funder && "Answer a question, or ask about your report…"}
            action={
              mode.funder && !showForm && (
                <button
                  type="button"
                  className="composer-check"
                  onClick={openApplication}
                  title={checkLabel}
                  aria-label={checkLabel}
                >
                  <i className="fa-solid fa-clipboard-check" aria-hidden="true" /> Check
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
