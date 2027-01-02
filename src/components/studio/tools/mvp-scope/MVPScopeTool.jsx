import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { mvpScopeSchema } from "./mvpScopeSchema";

export default function MVPScopeTool({ onDraftChange, onReadyChange }) {
  const [data, setData] = useKeptState("tool-mvp-scope", mvpScopeSchema.outputShape);

  const update = (k, v) => setData(d => ({ ...d, [k]: v }));
  useToolOutput({ schema: mvpScopeSchema, data, onDraftChange, onReadyChange });

  return (
    <ToolStepShell title="MVP Scope Builder">
      <div className="studio-tool-content">
        <textarea placeholder="Single core problem MVP solves" value={data.coreProblem ?? ""} onChange={e => update("coreProblem", e.target.value)} />
        <textarea placeholder="Must-have features only" value={data.mustHaveFeatures ?? ""} onChange={e => update("mustHaveFeatures", e.target.value)} />
        <textarea placeholder="Explicitly excluded features" value={data.excludedFeatures ?? ""} onChange={e => update("excludedFeatures", e.target.value)} />
        <textarea placeholder="How success is measured" value={data.successCriteria ?? ""} onChange={e => update("successCriteria", e.target.value)} />
        <textarea placeholder="Key assumptions this MVP tests" value={data.assumptionsTested ?? ""} onChange={e => update("assumptionsTested", e.target.value)} />
      </div>
    </ToolStepShell>
  );
}
