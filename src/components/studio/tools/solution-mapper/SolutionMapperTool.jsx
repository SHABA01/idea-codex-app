import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { solutionMapperSchema } from "./solutionMapperSchema";

export default function SolutionMapperTool({ onDraftChange, onReadyChange }) {
  const [data, setData] = useKeptState("tool-solution-mapper", solutionMapperSchema.outputShape);
  const update = (k, v) => setData(d => ({ ...d, [k]: v }));
  useToolOutput({ schema: solutionMapperSchema, data, onDraftChange, onReadyChange });

  return (
    <ToolStepShell title="Solution Mapper">
      <div className="studio-tool-content">
        <textarea placeholder="Problem recap" value={data.problemRecap ?? ""} onChange={e => update("problemRecap", e.target.value)} />
        <textarea placeholder="Core solution" value={data.coreSolution ?? ""} onChange={e => update("coreSolution", e.target.value)} />
        <textarea placeholder="Key capabilities" value={data.keyCapabilities ?? ""} onChange={e => update("keyCapabilities", e.target.value)} />
        <textarea placeholder="Constraints" value={data.constraints ?? ""} onChange={e => update("constraints", e.target.value)} />
        <textarea placeholder="Tradeoffs made" value={data.tradeoffs ?? ""} onChange={e => update("tradeoffs", e.target.value)} />
      </div>
    </ToolStepShell>
  );
}
