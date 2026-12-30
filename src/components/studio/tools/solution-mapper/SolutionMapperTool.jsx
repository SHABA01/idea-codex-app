import { useState } from "react";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { solutionMapperSchema } from "./solutionMapperSchema";

export default function SolutionMapperTool({ onDraftChange, onReadyChange }) {
  const [data, setData] = useState(solutionMapperSchema.outputShape);
  const update = (k, v) => setData(d => ({ ...d, [k]: v }));
  useToolOutput({ schema: solutionMapperSchema, data, onDraftChange, onReadyChange });

  return (
    <ToolStepShell title="Solution Mapper">
      <div className="studio-tool-content">
        <textarea placeholder="Problem recap" onChange={e => update("problemRecap", e.target.value)} />
        <textarea placeholder="Core solution" onChange={e => update("coreSolution", e.target.value)} />
        <textarea placeholder="Key capabilities" onChange={e => update("keyCapabilities", e.target.value)} />
        <textarea placeholder="Constraints" onChange={e => update("constraints", e.target.value)} />
        <textarea placeholder="Tradeoffs made" onChange={e => update("tradeoffs", e.target.value)} />
      </div>
    </ToolStepShell>
  );
}
