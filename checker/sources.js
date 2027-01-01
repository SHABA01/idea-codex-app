/**
 * Checks that what a funder published is still what we built its file from.
 * It never changes the criteria. It only says whether the page still matches,
 * so that a person can read the page and approve an update.
 */

const ENTITIES = { amp: "&", nbsp: " ", quot: '"', apos: "'", lt: "<", gt: ">" };

const readable = (html) =>
  html
    .replace(/<(script|style)\b.*?<\/\1>/gis, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(code))
    .replace(/&([a-z]+);/gi, (all, name) => ENTITIES[name.toLowerCase()] ?? all)
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[‐-―]/g, "-")
    .replace(/\s+/g, " ")
    .toLowerCase();

async function sha256(buffer) {
  const hash = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Only the part with the criteria, so that a new menu or footer is not a change. */
async function fingerprint(response, section) {
  if (!section) return sha256(await response.arrayBuffer());
  const page = readable(await response.text());
  const start = page.indexOf(section.from);
  const end = page.indexOf(section.to, start);
  if (start < 0 || end < 0) return "";
  return sha256(new TextEncoder().encode(page.slice(start, end)));
}

/** "same", "changed", or "unreachable" when the page could not be read. */
async function checkSource({ url, section, sha256: expected }) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
    // A page that is gone is news. Any other failure is probably temporary.
    if (response.status === 404 || response.status === 410) return "changed";
    if (!response.ok) return "unreachable";
    return (await fingerprint(response, section)) === expected ? "same" : "changed";
  } catch {
    return "unreachable";
  }
}

export const checkSources = (funder) =>
  Promise.all(
    funder.sources.map(async (source) => ({ id: source.id, status: await checkSource(source) }))
  );
