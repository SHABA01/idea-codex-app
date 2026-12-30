/**
 * Turns a tool's structured data into the Markdown text shown on the canvas.
 * Empty fields are skipped.
 */

// "legalOrComplianceRisks" -> "Legal or compliance risks", "phase1" -> "Phase 1"
function toLabel(key) {
  const words = key
    .replace(/([a-z])([A-Z0-9])/g, "$1 $2")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const toText = (value) => (value == null ? "" : String(value).trim());

const toLines = (fields) =>
  Object.entries(fields)
    .filter(([key, value]) => key !== "id" && toText(value))
    .map(([key, value]) => `${toLabel(key)}: ${toText(value)}`);

function formatEntry([key, value]) {
  // A list of items: the first field names each item
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => {
      const [[titleKey, title], ...rest] = Object.entries(item).filter(
        ([k]) => k !== "id"
      );
      return [
        `**${index + 1}. ${toText(title) || toLabel(titleKey)}**`,
        ...toLines(Object.fromEntries(rest))
      ];
    });
  }

  // A group of related fields
  if (value && typeof value === "object") {
    const lines = toLines(value);
    return lines.length ? [`**${toLabel(key)}**`, ...lines] : [];
  }

  return toText(value) ? [`**${toLabel(key)}**`, toText(value)] : [];
}

export function formatToolContent(data) {
  return Object.entries(data).flatMap(formatEntry).join("\n\n");
}
