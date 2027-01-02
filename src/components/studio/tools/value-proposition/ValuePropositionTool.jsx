import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { valuePropositionSchema } from "./valuePropositionSchema";

export default function ValuePropositionTool({ onDraftChange, onReadyChange }) {
  const [data, setData] = useKeptState("tool-value-proposition", valuePropositionSchema.outputShape);
  const update = (k, v) => setData(d => ({ ...d, [k]: v }));
  useToolOutput({ schema: valuePropositionSchema, data, onDraftChange, onReadyChange });

  return (
    <ToolStepShell title="Value Proposition Designer">
      <div className="studio-tool-content">
        <textarea placeholder="Customer problem" value={data.customerProblem ?? ""} onChange={e => update("customerProblem", e.target.value)} />
        <textarea placeholder="Promised outcome" value={data.promisedOutcome ?? ""} onChange={e => update("promisedOutcome", e.target.value)} />
        <textarea placeholder="Key differentiator" value={data.keyDifferentiator ?? ""} onChange={e => update("keyDifferentiator", e.target.value)} />
        <textarea placeholder="Proof or evidence" value={data.proofOrEvidence ?? ""} onChange={e => update("proofOrEvidence", e.target.value)} />
        <textarea placeholder="Why now?" value={data.whyNow ?? ""} onChange={e => update("whyNow", e.target.value)} />
      </div>
    </ToolStepShell>
  );
}
