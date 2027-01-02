/** The saved forms as the AI reads them, each under its name. */
export const formNotes = (blocks) =>
  blocks
    .filter((b) => b.role === "tool")
    .map((b) => `# ${b.title}\n\n${b.content}`)
    .join("\n\n");
