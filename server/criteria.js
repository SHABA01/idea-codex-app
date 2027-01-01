import { checkSources } from "../checker/sources.js";
import tonyElumelu from "../checker/funders/tony-elumelu.js";

const DAY = 24 * 60 * 60;

/**
 * Says whether the funder's published pages still match our criteria. Vercel
 * keeps the answer for a day, so the funder's site is read about once a day.
 */
export async function handleCriteria() {
  const sources = await checkSources(tonyElumelu);
  const fresh = sources.every((source) => source.status !== "unreachable");
  return Response.json(
    { checkedAt: new Date().toISOString(), sources },
    { headers: { "Cache-Control": `public, max-age=0, s-maxage=${fresh ? DAY : DAY / 24}` } }
  );
}
