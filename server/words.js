/** Straight quote marks and single spaces, so that the same words always compare as equal. */
export const plain = (text) => text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();

/** The person's own words for a quote, or nothing if they did not write it. `source` must be plain. */
export function ownWords(quote, source) {
  if (typeof quote !== "string") return "";
  const wanted = plain(quote).replace(/^["']+|["'.,;:]+$/g, "");
  const at = wanted.length > 1 ? source.toLowerCase().indexOf(wanted.toLowerCase()) : -1;
  return at < 0 ? "" : source.slice(at, at + wanted.length);
}
