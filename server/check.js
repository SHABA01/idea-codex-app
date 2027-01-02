import { CheckerError, createChecker, MAX_CHARS, MIN_CHARS } from "../checker/index.js";
import { askForJson, assertAccess, errorResponse, readJson, UserError } from "./ai.js";
import { compareWithForms } from "./compare.js";
import { currentFunder } from "./criteria.js";
import { recordUsage } from "./usage.js";

const MAX_NOTES = 20000;

/**
 * Undefined when there is nothing to compare, and null when comparing failed.
 * It is a question of its own, so the forms can never change the score.
 */
async function contradictionsIn(application, notes, signal) {
  const size = typeof application === "string" ? application.trim().length : 0;
  if (typeof notes !== "string" || !notes.trim() || size < MIN_CHARS || size > MAX_CHARS) return undefined;
  if (notes.length > MAX_NOTES) return null;
  return compareWithForms(application, notes, signal).catch(() => null);
}

export async function handleCheck(request) {
  try {
    assertAccess(request);
    const { application, notes } = await readJson(request);
    const funder = await currentFunder(request);
    const check = createChecker({ funder, ask: askForJson });
    const [report, contradictions] = await Promise.all([
      check(application, { signal: request.signal }),
      contradictionsIn(application, notes, request.signal)
    ]);
    await recordUsage(request, {
      kind: "check",
      item: funder.id,
      score: report.overall,
      scores: Object.fromEntries(report.criteria.map((c) => [c.id, c.score]))
    });
    return Response.json({ ...report, contradictions });
  } catch (error) {
    if (error instanceof CheckerError) {
      const status = error.code === "not_application" ? 422 : 400;
      return errorResponse(new UserError(status, error.code, error.message));
    }
    return errorResponse(error);
  }
}
