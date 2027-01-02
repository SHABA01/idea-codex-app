import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { userFlowSchema } from "./userFlowSchema";

export default function UserFlowTool({ onDraftChange, onReadyChange }) {
  const [data, setData] = useKeptState("tool-user-flow", userFlowSchema.outputShape);
  const update = (k, v) => setData(d => ({ ...d, [k]: v }));
  useToolOutput({ schema: userFlowSchema, data, onDraftChange, onReadyChange });

  return (
    <ToolStepShell title="User Flow Draft">
      <div className="studio-tool-content">
        <textarea placeholder="Entry point" value={data.entryPoint ?? ""} onChange={e => update("entryPoint", e.target.value)} />
        <textarea placeholder="Core steps" value={data.coreSteps ?? ""} onChange={e => update("coreSteps", e.target.value)} />
        <textarea placeholder="Decision points" value={data.decisionPoints ?? ""} onChange={e => update("decisionPoints", e.target.value)} />
        <textarea placeholder="Failure paths" value={data.failurePaths ?? ""} onChange={e => update("failurePaths", e.target.value)} />
        <textarea placeholder="Success end state" value={data.successEndState ?? ""} onChange={e => update("successEndState", e.target.value)} />
      </div>
    </ToolStepShell>
  );
}
