import { countUse } from "../../../../utils/usage";
import ToolStepShell from "../common/ToolStepShell";
import { exportToMarkdown } from "./exporters/exportMarkdown";
import { exportToPDF } from "./exporters/exportPDF";
import { exportToPitch } from "./exporters/exportPitch";

export default function ExportTool({ project }) {
  const exportAs = (format, run) => {
    run(project);
    countUse("export", format);
  };

  if (!project?.blocks?.length) {
    return (
      <ToolStepShell title="Export">
        <p className="studio-muted">Your canvas is empty. Add something to it first, then export.</p>
      </ToolStepShell>
    );
  }

  return (
    <ToolStepShell title="Export Project">
      <div className="studio-tool-content">
        <p className="studio-muted">
          Export your project into shareable formats.
        </p>

        <button onClick={() => exportAs("markdown", exportToMarkdown)}>
          Export as Markdown
        </button>

        <button onClick={() => exportAs("pdf", exportToPDF)}>
          Export as PDF
        </button>

        <button onClick={() => exportAs("pitch", exportToPitch)}>
          Export Pitch Deck
        </button>
      </div>
    </ToolStepShell>
  );
}
