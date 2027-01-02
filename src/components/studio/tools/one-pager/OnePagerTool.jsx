import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { onePagerSchema } from "./onePagerSchema";

export default function OnePagerTool({ onDraftChange, onReadyChange }) {
  const [data, setData] = useKeptState("tool-one-pager", onePagerSchema.outputShape);
  const update = (k, v) => setData(d => ({ ...d, [k]: v }));
  useToolOutput({ schema: onePagerSchema, data, onDraftChange, onReadyChange });

  return (
    <ToolStepShell title="One-Pager">
      <div className="studio-tool-content">
        <input placeholder="Headline" value={data.headline ?? ""} onChange={e => update("headline", e.target.value)} />
        <textarea placeholder="Problem" value={data.problem ?? ""} onChange={e => update("problem", e.target.value)} />
        <textarea placeholder="Solution" value={data.solution ?? ""} onChange={e => update("solution", e.target.value)} />
        <textarea placeholder="Target market" value={data.targetMarket ?? ""} onChange={e => update("targetMarket", e.target.value)} />
        <textarea placeholder="Why this is different" value={data.differentiation ?? ""} onChange={e => update("differentiation", e.target.value)} />
        <textarea placeholder="Traction or next step" value={data.tractionOrNextStep ?? ""} onChange={e => update("tractionOrNextStep", e.target.value)} />
      </div>
    </ToolStepShell>
  );
}
