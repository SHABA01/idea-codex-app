import { useMemo } from "react";
import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { featurePrioritizerSchema } from "./featurePrioritizerSchema";

const computeScore = (f) =>
  ((f.reach * f.impact * f.confidence) / Math.max(f.effort, 1)).toFixed(2);

export default function FeaturePrioritizerTool({ onDraftChange, onReadyChange }) {
  const [features, setFeatures] = useKeptState("tool-feature-prioritizer", [
    {
      name: "",
      description: "",
      reach: 5,
      impact: 5,
      confidence: 5,
      effort: 5
    }
  ]);

  const updateFeature = (index, field, value) => {
    setFeatures(
      features.map((f, i) => (i === index ? { ...f, [field]: value } : f))
    );
  };

  const addFeature = () => {
    setFeatures([
      ...features,
      {
        name: "",
        description: "",
        reach: 5,
        impact: 5,
        confidence: 5,
        effort: 5
      }
    ]);
  };

  const data = useMemo(
    () => ({
      method: "RICE-lite",
      prioritizedFeatures: features
        .filter((f) => f.name.trim())
        .map((f) => ({ ...f, score: Number(computeScore(f)) }))
        .sort((a, b) => b.score - a.score)
    }),
    [features]
  );
  const missing = data.prioritizedFeatures.length ? [] : ["a feature name"];

  useToolOutput({
    schema: featurePrioritizerSchema,
    data,
    missing,
    onDraftChange,
    onReadyChange
  });

  return (
    <ToolStepShell title="Feature Prioritizer">
      <div className="studio-tool-content">
        <p className="studio-muted">
          Score and rank features to determine what should be built first.
        </p>

        {features.map((f, idx) => (
          <div key={idx} className="studio-divider">
            <input
              placeholder="Feature name"
              value={f.name}
              onChange={(e) =>
                updateFeature(idx, "name", e.target.value)
              }
            />

            <textarea
              placeholder="Feature description"
              value={f.description}
              onChange={(e) =>
                updateFeature(idx, "description", e.target.value)
              }
            />

            <label>
              Reach
              <input
                type="number"
                min={1}
                max={10}
                value={f.reach}
                onChange={(e) =>
                  updateFeature(idx, "reach", Number(e.target.value))
                }
              />
            </label>

            <label>
              Impact
              <input
                type="number"
                min={1}
                max={10}
                value={f.impact}
                onChange={(e) =>
                  updateFeature(idx, "impact", Number(e.target.value))
                }
              />
            </label>

            <label>
              Confidence
              <input
                type="number"
                min={1}
                max={10}
                value={f.confidence}
                onChange={(e) =>
                  updateFeature(idx, "confidence", Number(e.target.value))
                }
              />
            </label>

            <label>
              Effort
              <input
                type="number"
                min={1}
                max={10}
                value={f.effort}
                onChange={(e) =>
                  updateFeature(idx, "effort", Number(e.target.value))
                }
              />
            </label>

            <strong>
              Score: {computeScore(f)}
            </strong>
          </div>
        ))}

        <button onClick={addFeature}>+ Add Feature</button>
      </div>
    </ToolStepShell>
  );
}
