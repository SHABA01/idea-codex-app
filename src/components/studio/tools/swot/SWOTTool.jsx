import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { swotSchema } from "./swotSchema";

export default function SWOTTool({ onDraftChange, onReadyChange }) {
  const [data, setData] = useKeptState("tool-swot", swotSchema.outputShape);
  const update = (k, v) => setData(d => ({ ...d, [k]: v }));
  useToolOutput({ schema: swotSchema, data, onDraftChange, onReadyChange });

  return (
    <ToolStepShell title="SWOT Generator">
      <div className="studio-tool-content">
        <textarea placeholder="Strengths" value={data.strengths ?? ""} onChange={e => update("strengths", e.target.value)} />
        <textarea placeholder="Weaknesses" value={data.weaknesses ?? ""} onChange={e => update("weaknesses", e.target.value)} />
        <textarea placeholder="Opportunities" value={data.opportunities ?? ""} onChange={e => update("opportunities", e.target.value)} />
        <textarea placeholder="Threats" value={data.threats ?? ""} onChange={e => update("threats", e.target.value)} />
      </div>
    </ToolStepShell>
  );
}
