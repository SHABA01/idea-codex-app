import { CheckerError, createChecker } from "../checker/index.js";
import { askForJson, assertAccess, errorResponse, readJson, UserError } from "./ai.js";
import { currentFunder } from "./criteria.js";
import { recordUsage } from "./usage.js";

export async function handleCheck(request) {
  try {
    assertAccess(request);
    const { application } = await readJson(request);
    const funder = await currentFunder(request);
    const check = createChecker({ funder, ask: askForJson });
    const report = await check(application, { signal: request.signal });
    await recordUsage(request, {
      kind: "check",
      item: funder.id,
      score: report.overall,
      scores: Object.fromEntries(report.criteria.map((c) => [c.id, c.score]))
    });
    return Response.json(report);
  } catch (error) {
    if (error instanceof CheckerError) {
      const status = error.code === "not_application" ? 422 : 400;
      return errorResponse(new UserError(status, error.code, error.message));
    }
    return errorResponse(error);
  }
}
