import { CheckerError, createChecker } from "../checker/index.js";
import { askForJson, assertAccess, errorResponse, readJson, UserError } from "./ai.js";
import { currentFunder } from "./criteria.js";

export async function handleCheck(request) {
  try {
    assertAccess(request);
    const { application } = await readJson(request);
    const check = createChecker({ funder: await currentFunder(request), ask: askForJson });
    return Response.json(await check(application, { signal: request.signal }));
  } catch (error) {
    if (error instanceof CheckerError) {
      const status = error.code === "not_application" ? 422 : 400;
      return errorResponse(new UserError(status, error.code, error.message));
    }
    return errorResponse(error);
  }
}
