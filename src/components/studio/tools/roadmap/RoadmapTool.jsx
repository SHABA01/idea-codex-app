import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { roadmapSchema } from "./roadmapSchema";

export default function RoadmapTool({ onDraftChange, onReadyChange }) {
  const [data, setData] = useKeptState("tool-roadmap", roadmapSchema.outputShape);
  const update = (k, v) => setData(d => ({ ...d, [k]: v }));
  useToolOutput({ schema: roadmapSchema, data, onDraftChange, onReadyChange });

  return (
    <ToolStepShell title="Roadmap Generator">
      <div className="studio-tool-content">
        <textarea placeholder="Phase 1 (Now)" value={data.phase1 ?? ""} onChange={e => update("phase1", e.target.value)} />
        <textarea placeholder="Phase 2 (Next)" value={data.phase2 ?? ""} onChange={e => update("phase2", e.target.value)} />
        <textarea placeholder="Phase 3 (Later)" value={data.phase3 ?? ""} onChange={e => update("phase3", e.target.value)} />
        <textarea placeholder="Key dependencies" value={data.dependencies ?? ""} onChange={e => update("dependencies", e.target.value)} />
        <textarea placeholder="Success milestones" value={data.successMilestones ?? ""} onChange={e => update("successMilestones", e.target.value)} />
      </div>
    </ToolStepShell>
  );
}
