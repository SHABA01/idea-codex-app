import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { riskRegisterSchema } from "./riskRegisterSchema";

export default function RiskRegisterTool({ onDraftChange, onReadyChange }) {
  const [data, setData] = useKeptState("tool-risk-register", riskRegisterSchema.outputShape);
  const update = (k, v) => setData(d => ({ ...d, [k]: v }));
  useToolOutput({ schema: riskRegisterSchema, data, onDraftChange, onReadyChange });

  return (
    <ToolStepShell title="Risk Register">
      <div className="studio-tool-content">
        <textarea placeholder="Market risks" value={data.marketRisks ?? ""} onChange={e => update("marketRisks", e.target.value)} />
        <textarea placeholder="Technical risks" value={data.technicalRisks ?? ""} onChange={e => update("technicalRisks", e.target.value)} />
        <textarea placeholder="Execution risks" value={data.executionRisks ?? ""} onChange={e => update("executionRisks", e.target.value)} />
        <textarea placeholder="Legal / compliance risks" value={data.legalOrComplianceRisks ?? ""} onChange={e => update("legalOrComplianceRisks", e.target.value)} />
        <textarea placeholder="Mitigation plan" value={data.mitigationPlan ?? ""} onChange={e => update("mitigationPlan", e.target.value)} />
      </div>
    </ToolStepShell>
  );
}
