import { useMemo } from "react";
import { useKeptState } from "../../../../hooks/useKeptState";
import ToolStepShell from "../common/ToolStepShell";
import { useToolOutput } from "../../../../hooks/useToolOutput";
import { ideaBuilderSchema } from "./ideaBuilderSchema";
import "../../../../styles/IdeaBuilderTool.css";

export default function IdeaBuilderTool({
  onDraftChange,
  onReadyChange
}) {
  const [data, setData] = useKeptState("tool-idea-builder", {
    ideaName: "",
    oneLiner: "",
    problemDescription: "",
    whoItAffects: "",
    currentAlternatives: "",
    solutionDescription: "",
    keyDifferentiator: "",
    primaryValue: "",
    secondaryValue: ""
  });

  const update = (field, value) => {
    setData((d) => ({ ...d, [field]: value }));
  };

  const sectionCompletion = useMemo(() => {
    return {
      core: Boolean(data.ideaName.trim()),
      problem: Boolean(data.problemDescription.trim()),
      solution: Boolean(data.solutionDescription.trim()),
      value: Boolean(data.primaryValue.trim())
    };
  }, [data]);

  const completedCount = Object.values(sectionCompletion).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / 4) * 100);

  const output = useMemo(
    () => ({
      ideaName: data.ideaName,
      oneLiner: data.oneLiner,
      problem: {
        description: data.problemDescription,
        whoItAffects: data.whoItAffects,
        currentAlternatives: data.currentAlternatives
      },
      solution: {
        description: data.solutionDescription,
        keyDifferentiator: data.keyDifferentiator
      },
      value: {
        primaryValue: data.primaryValue,
        secondaryValue: data.secondaryValue
      }
    }),
    [data]
  );

  const missing = [
    !sectionCompletion.core && "Idea name",
    !sectionCompletion.problem && "Problem",
    !sectionCompletion.solution && "Solution"
  ].filter(Boolean);

  useToolOutput({
    schema: ideaBuilderSchema,
    data: output,
    missing,
    onDraftChange,
    onReadyChange
  });

  return (
    <ToolStepShell>
      <div className="idea-builder">

        {/* Progress */}
        <div className="idea-progress">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="progress-label">
            Idea clarity ({progressPercent}%)
          </span>
        </div>

        {/* Sections */}
        <div className="idea-sections">

          <section className={`idea-section ${sectionCompletion.core ? "completed" : ""}`}>
            <h4>Core Idea</h4>
            <input
              placeholder="Idea name"
              value={data.ideaName}
              onChange={(e) => update("ideaName", e.target.value)}
            />
            <input
              placeholder="One-line description"
              value={data.oneLiner}
              onChange={(e) => update("oneLiner", e.target.value)}
            />
          </section>

          <section className={`idea-section ${sectionCompletion.problem ? "completed" : ""}`}>
            <h4>Problem</h4>
            <textarea
              placeholder="What problem are you solving?"
              value={data.problemDescription}
              onChange={(e) => update("problemDescription", e.target.value)}
            />
            <input
              placeholder="Who experiences this problem?"
              value={data.whoItAffects}
              onChange={(e) => update("whoItAffects", e.target.value)}
            />
            <input
              placeholder="How do people solve this today?"
              value={data.currentAlternatives}
              onChange={(e) => update("currentAlternatives", e.target.value)}
            />
          </section>

          <section className={`idea-section ${sectionCompletion.solution ? "completed" : ""}`}>
            <h4>Solution</h4>
            <textarea
              placeholder="Describe your solution"
              value={data.solutionDescription}
              onChange={(e) => update("solutionDescription", e.target.value)}
            />
            <input
              placeholder="Key differentiator"
              value={data.keyDifferentiator}
              onChange={(e) => update("keyDifferentiator", e.target.value)}
            />
          </section>

          <section className={`idea-section ${sectionCompletion.value ? "completed" : ""}`}>
            <h4>Value</h4>
            <input
              placeholder="Primary value delivered"
              value={data.primaryValue}
              onChange={(e) => update("primaryValue", e.target.value)}
            />
            <input
              placeholder="Secondary value (optional)"
              value={data.secondaryValue}
              onChange={(e) => update("secondaryValue", e.target.value)}
            />
          </section>

        </div>
      </div>
    </ToolStepShell>
  );
}
