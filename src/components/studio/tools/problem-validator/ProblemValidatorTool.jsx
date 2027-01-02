import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { problemValidatorSchema } from "./problemValidatorSchema";

export default function ProblemValidatorTool({ onDraftChange, onReadyChange }) {
  const [data, setData] = useKeptState("tool-problem-validator", problemValidatorSchema.outputShape);
  const update = (k, v) => setData(d => ({ ...d, [k]: v }));
  useToolOutput({ schema: problemValidatorSchema, data, onDraftChange, onReadyChange });

  return (
    <ToolStepShell title="Problem Validator">
      <div className="studio-tool-content">
        <textarea placeholder="Problem statement" value={data.problemStatement ?? ""} onChange={e => update("problemStatement", e.target.value)} />
        <textarea placeholder="Who experiences this problem?" value={data.affectedUsers ?? ""} onChange={e => update("affectedUsers", e.target.value)} />
        <input placeholder="How often does it occur?" value={data.frequency ?? ""} onChange={e => update("frequency", e.target.value)} />
        <input placeholder="How painful is it?" value={data.severity ?? ""} onChange={e => update("severity", e.target.value)} />
        <textarea placeholder="Existing alternatives" value={data.currentAlternatives ?? ""} onChange={e => update("currentAlternatives", e.target.value)} />
        <textarea placeholder="Validated / weak / invalid?" value={data.validationVerdict ?? ""} onChange={e => update("validationVerdict", e.target.value)} />
      </div>
    </ToolStepShell>
  );
}
