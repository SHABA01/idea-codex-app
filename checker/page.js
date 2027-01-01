/** Reads a web page as plain text. */

const ENTITIES = { amp: "&", nbsp: " ", quot: '"', apos: "'", lt: "<", gt: ">", bull: "•", ndash: "-", mdash: "-", rsquo: "'", lsquo: "'" };

export const plainText = (html) =>
  html
    .replace(/<(script|style)\b.*?<\/\1>/gis, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(x?)([0-9a-f]+);/gi, (_, hex, code) => String.fromCodePoint(parseInt(code, hex ? 16 : 10)))
    .replace(/&([a-z]+);/gi, (all, name) => ENTITIES[name.toLowerCase()] ?? all)
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[‐-―]/g, "-")
    .replace(/\s+/g, " ")
    .trim();

/** Throws when the page can't be read, or when it sends us to another website. */
export async function getPage(url, type = "text") {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Page answered ${response.status}`);
  if (response.url && new URL(response.url).host !== new URL(url).host) throw new Error("Page moved to another site");
  return response[type]();
}
