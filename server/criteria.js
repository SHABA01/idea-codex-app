import { checkForUpdate } from "../checker/updates.js";
import funder from "../checker/funders/tony-elumelu.js";
import published from "../checker/funders/tony-elumelu.published.js";

const HOUR = 60 * 60;
const DAY = 24 * HOUR;

// The foundation has changed its criteria about once a year, so a week is often enough
const KEEP = { same: 7 * DAY, updated: 7 * DAY, offline: HOUR };

/**
 * What the last check of the funder's pages found. Vercel keeps the answer, so
 * the funder's website is read about once a week and not for every visitor.
 */
export async function handleCriteria() {
  const result = await checkForUpdate(funder, published);
  const keep = KEEP[result.status] ?? DAY;
  return Response.json(result, { headers: { "Cache-Control": `public, max-age=0, s-maxage=${keep}` } });
}

/** The funder with any verified update in place. Falls back to the criteria in the code. */
export async function currentFunder(request) {
  try {
    const response = await fetch(new URL("/api/criteria", request.url), { signal: AbortSignal.timeout(8000) });
    const { status, criteria } = await response.json();
    if (status === "updated") return { ...funder, criteria };
  } catch {
    // The check itself failed, so nothing is known to have changed
  }
  return funder;
}
