import { countUse } from "../../../utils/usage";
import { exportToMarkdown } from "./exporters/exportMarkdown";
import { exportToPDF } from "./exporters/exportPDF";
import { exportToPitch } from "./exporters/exportPitch";

export default function ExportTool({ project }) {
  const exportAs = (format, run) => {
    run(project);
    countUse("export", format);
  };

  if (!project.blocks.length) return <p>There is nothing to export yet. Chat or fill in a form first.</p>;

  return (
    <div className="studio-tool-content">
      <p>Download everything in this project.</p>
      <button onClick={() => exportAs("markdown", exportToMarkdown)}>Export as Markdown</button>
      <button onClick={() => exportAs("pdf", exportToPDF)}>Export as PDF</button>
      <button onClick={() => exportAs("pitch", exportToPitch)}>Export Pitch Deck</button>
    </div>
  );
}
