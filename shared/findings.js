// The parts of each mode's layout that are worth telling the other modes.
// The names are the bold headings in server/modes.js.
const HEADINGS = {
  "reality-lens": ["The tension", "The pattern"],
  "reality-breaker": ["Where it breaks"],
  "idea-funeral": ["The belief it rests on", "Verdict"],
  "minimal-viable-spark": ["What you must find out first"],
  "market-sniper": ["Your first customer", "Why they would switch"],
  "decision-matrix": ["The real choice", "What would settle it"]
};
const MAX_CHARS = 300;

const short = (text) => {
  const line = text.replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
  return line.length > MAX_CHARS ? `${line.slice(0, MAX_CHARS).replace(/\s\S*$/, "")}…` : line;
};

/** What stands under a bold heading such as "**Verdict:** change it", up to the next heading. */
function under(heading, content) {
  const start = content.match(new RegExp(`^[\\s#>-]*\\*\\*${heading}:?\\*\\*:?`, "im"));
  if (!start) return "";
  const rest = content.slice(start.index + start[0].length).trimStart();
  return short(rest.split(/\n\s*(?:[#>-]+\s*)?\*\*[^*\n]+\*\*|\n\s*\n/)[0]);
}

const NUMBER = /\d[\d,]*(?:\.\d+)?/g;
const numbersIn = (text) => (text.match(NUMBER) ?? []).map((n) => Number(n.replace(/,/g, "")));

/** Takes out figures the person never wrote, so that one mode's guess can't become another mode's fact. */
function withoutGuesses(text, blocks) {
  const written = new Set(
    blocks.filter((b) => b.role === "user" || b.role === "tool").flatMap((b) => numbersIn(b.content ?? ""))
  );
  return text.replace(new RegExp(`[₦$]?(?:${NUMBER.source})\\s?%?`, "g"), (figure) =>
    numbersIn(figure).every((n) => written.has(n)) ? figure : `(unchecked figure)${/\s$/.test(figure) ? " " : ""}`
  );
}

function findingOf(modeId, blocks) {
  for (const block of blocks.toReversed()) {
    if (block.modeId !== modeId || block.isError) continue;
    if (block.role === "report") {
      const worst = block.report?.weakPoints?.[0];
      if (worst) return short(`Biggest weak point in the application: ${worst.title}. ${worst.problem}`);
    }
    if (block.role !== "ai") continue;
    const parts = (HEADINGS[modeId] ?? [])
      .map((heading) => [heading, under(heading, block.content)])
      .filter(([, text]) => text);
    if (parts.length) {
      return withoutGuesses(parts.map(([heading, text]) => `${heading}: ${text}`).join(" "), blocks);
    }
  }
  return "";
}

/**
 * One short finding from each of the other modes, taken from its newest answer
 * that has one: [{ id, label, text }]. Nothing extra is saved, so clearing a
 * mode's chat also removes its finding.
 */
export const findingsFor = (modeId, modes, blocks) =>
  modes
    .filter((mode) => mode.id !== modeId)
    .map(({ id, label }) => ({ id, label, text: findingOf(id, blocks) }))
    .filter((finding) => finding.text);
