import { CheckerError, createChecker } from "../checker/index.js";
import tonyElumelu from "../checker/funders/tony-elumelu.js";
import { askForJson, assertAccess, errorResponse, readJson, UserError } from "./ai.js";
import { recordUsage } from "./usage.js";

const check = createChecker({ funder: tonyElumelu, ask: askForJson });

export async function handleCheck(request) {
  try {
    assertAccess(request);
    const { application } = await readJson(request);
    const report = await check(application, { signal: request.signal });
    await recordUsage(request, {
      kind: "check",
      item: tonyElumelu.id,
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
