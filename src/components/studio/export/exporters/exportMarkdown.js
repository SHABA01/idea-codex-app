import { blockTitle } from "./blockTitle";

export function exportToMarkdown(project) {
  if (!project?.blocks?.length) return;

  let md = `# ${project.name || "IdeaCodex Project"}\n\n`;

  project.blocks.forEach((block) => {
    md += `## ${blockTitle(block)}\n\n`;

    if (typeof block.content === "string") {
      md += `${block.content}\n\n`;
    } else {
      md += "```\n";
      md += JSON.stringify(block.content, null, 2);
      md += "\n```\n\n";
    }
  });

  downloadFile(md, `${project.name || "project"}.md`, "text/markdown");
}

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();

  URL.revokeObjectURL(url);
}
