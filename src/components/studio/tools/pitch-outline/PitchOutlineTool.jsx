import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { pitchOutlineSchema } from "./pitchOutlineSchema";

export default function PitchOutlineTool({ onDraftChange, onReadyChange }) {
  const [data, setData] = useKeptState("tool-pitch-outline", pitchOutlineSchema.outputShape);
  const update = (k, v) => setData(d => ({ ...d, [k]: v }));
  useToolOutput({ schema: pitchOutlineSchema, data, onDraftChange, onReadyChange });

  return (
    <ToolStepShell title="Pitch Outline">
      <div className="studio-tool-content">
        <textarea placeholder="Opening hook" value={data.opening ?? ""} onChange={e => update("opening", e.target.value)} />
        <textarea placeholder="Problem" value={data.problem ?? ""} onChange={e => update("problem", e.target.value)} />
        <textarea placeholder="Solution" value={data.solution ?? ""} onChange={e => update("solution", e.target.value)} />
        <textarea placeholder="Market" value={data.market ?? ""} onChange={e => update("market", e.target.value)} />
        <textarea placeholder="Business model" value={data.businessModel ?? ""} onChange={e => update("businessModel", e.target.value)} />
        <textarea placeholder="The ask" value={data.ask ?? ""} onChange={e => update("ask", e.target.value)} />
      </div>
    </ToolStepShell>
  );
}
