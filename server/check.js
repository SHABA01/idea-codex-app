import { CheckerError, createChecker } from "../checker/index.js";
import tonyElumelu from "../checker/funders/tony-elumelu.js";
import { askForJson, assertAccess, errorResponse, readJson, UserError } from "./ai.js";

const check = createChecker({ funder: tonyElumelu, ask: askForJson });

export async function handleCheck(request) {
  try {
    assertAccess(request);
    const { application } = await readJson(request);
    return Response.json(await check(application, { signal: request.signal }));
  } catch (error) {
    if (error instanceof CheckerError) {
      const status = error.code === "not_application" ? 422 : 400;
      return errorResponse(new UserError(status, error.code, error.message));
    }
    return errorResponse(error);
  }
}
