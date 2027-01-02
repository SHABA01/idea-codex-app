import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { monetizationSchema } from "./monetizationSchema";

export default function MonetizationTool({ onDraftChange, onReadyChange }) {
  const [data, setData] = useKeptState("tool-monetization", monetizationSchema.outputShape);

  const update = (k, v) => setData(d => ({ ...d, [k]: v }));
  useToolOutput({ schema: monetizationSchema, data, onDraftChange, onReadyChange });

  return (
    <ToolStepShell title="Monetization Model">
      <div className="studio-tool-content">
        <input placeholder="Primary revenue model" value={data.primaryModel ?? ""} onChange={e => update("primaryModel", e.target.value)} />
        <textarea placeholder="Secondary / future revenue streams" value={data.secondaryModels ?? ""} onChange={e => update("secondaryModels", e.target.value)} />
        <textarea placeholder="Pricing logic (value, usage, tiers)" value={data.pricingLogic ?? ""} onChange={e => update("pricingLogic", e.target.value)} />
        <textarea placeholder="When and why users pay" value={data.paymentTrigger ?? ""} onChange={e => update("paymentTrigger", e.target.value)} />
        <textarea placeholder="Monetization risks" value={data.risks ?? ""} onChange={e => update("risks", e.target.value)} />
      </div>
    </ToolStepShell>
  );
}
