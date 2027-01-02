import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { targetAudienceSchema } from "./targetAudienceSchema";

export default function TargetAudienceTool({ onDraftChange, onReadyChange }) {
  const [data, setData] = useKeptState("tool-target-audience", targetAudienceSchema.outputShape);
  const update = (k, v) => setData(d => ({ ...d, [k]: v }));
  useToolOutput({ schema: targetAudienceSchema, data, onDraftChange, onReadyChange });

  return (
    <ToolStepShell title="Target Audience Profiler">
      <div className="studio-tool-content">
        <textarea placeholder="Primary audience" value={data.primaryAudience ?? ""} onChange={e => update("primaryAudience", e.target.value)} />
        <textarea placeholder="Secondary audience" value={data.secondaryAudience ?? ""} onChange={e => update("secondaryAudience", e.target.value)} />
        <textarea placeholder="Jobs to be done" value={data.jobsToBeDone ?? ""} onChange={e => update("jobsToBeDone", e.target.value)} />
        <textarea placeholder="Pain points" value={data.painPoints ?? ""} onChange={e => update("painPoints", e.target.value)} />
        <textarea placeholder="Buying triggers" value={data.buyingTriggers ?? ""} onChange={e => update("buyingTriggers", e.target.value)} />
      </div>
    </ToolStepShell>
  );
}
