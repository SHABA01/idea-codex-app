export default function ToolRenderer({
  tool,
  project,
  onUpdateDraft,
  onReadyChange
}) {
  const ToolComponent = tool.Component;

  return (
    <ToolComponent
      project={project}
      onDraftChange={onUpdateDraft}
      onReadyChange={onReadyChange}
    />
  );
}
