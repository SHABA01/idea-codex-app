import { currentTool } from "../shared/forms.js";
import { currentMode } from "../shared/modes.js";
import tonyElumelu from "../checker/funders/tony-elumelu.js";
import { errorResponse, givenCode, readJson, UserError } from "./ai.js";
import { hasDatabase, query } from "./db.js";

/**
 * Counts what people use, for the dashboard: which mode or tool, and practice
 * scores. Never what they write. A person is a random number kept in their
 * browser, not a name or an address.
 */

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const ITEM = /^[a-z0-9-]{0,40}$/;
const FROM_BROWSER = ["visit", "tool", "export"]; // chats and checks are counted by the server itself
const DAILY_LIMIT = 500; // for one person, so that nobody can fill the database
const RANGES = [7, 30, 90];

const criterionLabels = Object.fromEntries(tonyElumelu.criteria.map((c) => [c.id, c.label]));

const deviceOf = (request) => {
  const device = request.headers.get("x-device-id") || "";
  return UUID.test(device) ? device : null;
};

/** Adds one line to the history. A failure never gets in the way of the person's work. */
export async function recordUsage(request, { kind, item = "", score = null, scores = null }) {
  const device = deviceOf(request);
  if (!device || !hasDatabase()) return;
  try {
    await query(
      `insert into ideacodex.usage (device, kind, item, score, scores)
       select $1::uuid, $2::text, $3::text, $4::smallint, $5::jsonb
       where (select count(*) from ideacodex.usage
              where device = $1::uuid and at > now() - interval '1 day') < ${DAILY_LIMIT}
         and not ($2::text = 'visit' and exists (select 1 from ideacodex.usage
              where device = $1::uuid and kind = 'visit' and at > now() - interval '30 minutes'))`,
      [device, kind, item, score, scores && JSON.stringify(scores)]
    );
  } catch (error) {
    console.error("Usage was not saved:", error.code || error.name);
  }
}

const isOwner = (request) => {
  const code = (process.env.OWNER_CODE || "").trim().toLowerCase();
  return Boolean(code) && givenCode(request) === code;
};

function readTimeZone(value) {
  try {
    return new Intl.DateTimeFormat("en", { timeZone: value || "UTC" }).resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
}

/** Adds up the counts of modes and tools that were merged, and keeps the six most used. */
function mostUsed(rows, currentId) {
  const counts = new Map();
  for (const { item, count } of rows) counts.set(currentId(item), (counts.get(currentId(item)) || 0) + count);
  return [...counts]
    .map(([item, count]) => ({ item, count }))
    .sort((a, b) => b.count - a.count || a.item.localeCompare(b.item))
    .slice(0, 6);
}

/** The numbers for one person, or for everyone when `device` is null. */
async function summarise(device, days, timeZone) {
  const today = "(now() at time zone $3)::date";
  const inRange = `($1::uuid is null or device = $1) and (at at time zone $3)::date > ${today} - $2::int`;
  const values = [device, days, timeZone];
  const from = `from ideacodex.usage where ${inRange}`;

  const [[totals], daily, modes, tools, criteria, scores, recent] = await Promise.all([
    query(
      `select count(*) filter (where kind = 'chat')::int as chats,
              count(*) filter (where kind = 'check')::int as checks,
              count(*) filter (where kind = 'tool')::int as tools,
              count(*) filter (where kind = 'export')::int as exports,
              count(distinct (at at time zone $3)::date)::int as "activeDays",
              count(distinct device)::int as people,
              max(score) as "bestScore",
              round(avg(score))::int as "averageScore",
              (select count(*)::int from (select device ${from}
                 group by device having count(distinct (at at time zone $3)::date) > 1) r) as returning
       ${from}`,
      values
    ),
    query(
      `select to_char(day, 'YYYY-MM-DD') as day, count(u.id) filter (where kind <> 'visit')::int as actions,
              count(distinct device)::int as people
       from generate_series(${today} - $2::int + 1, ${today}, interval '1 day') day
       left join ideacodex.usage u
         on (u.at at time zone $3)::date = day::date and ($1::uuid is null or u.device = $1)
       group by day order by day`,
      values
    ),
    query(`select item, count(*)::int as count ${from} and kind = 'chat' group by item`, values),
    query(`select item, count(*)::int as count ${from} and kind = 'tool' group by item`, values),
    // One person: their latest check. Everyone: the average.
    device
      ? query(
          `select key as id, value::int as score
           from (select scores ${from} and kind = 'check' order by at desc limit 1) last, jsonb_each_text(scores)
           order by score, key`,
          values
        )
      : query(
          `select key as id, round(avg(value::int))::int as score
           from (select scores ${from} and kind = 'check') c, jsonb_each_text(scores)
           group by key order by score, key`,
          values
        ),
    device
      ? query(`select id, at, score ${from} and kind = 'check' order by at desc limit 10`, values)
      : query(
          `select least(score / 20, 4) as band, count(*)::int as count ${from} and kind = 'check' group by band order by band`,
          values
        ),
    device
      ? query(`select id, at, kind, item, score ${from} and kind <> 'visit' order by at desc limit 6`, values)
      : []
  ]);

  return {
    totals,
    daily,
    modes: mostUsed(modes, currentMode),
    tools: mostUsed(tools, currentTool),
    criteria: criteria.map((c) => ({ ...c, label: criterionLabels[c.id] || c.id })),
    scores: device ? scores.reverse() : scores,
    recent
  };
}

const assertReady = (request) => {
  if (!hasDatabase()) throw new UserError(503, "not_configured", "The dashboard is not switched on yet.");
  const device = deviceOf(request);
  if (!device) throw new UserError(400, "bad_request", "The request could not be read.");
  return device;
};

// The database being down must not read like an AI problem
async function answer(work) {
  try {
    return Response.json(await work(), { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof UserError) return errorResponse(error);
    console.error("Usage request failed:", error.code || error.name);
    return errorResponse(new UserError(503, "usage_failed", "Your dashboard could not load. Please try again."));
  }
}

export const handleGetUsage = (request) =>
  answer(async () => {
    const device = assertReady(request);
    const params = new URL(request.url).searchParams;
    const days = RANGES.includes(Number(params.get("days"))) ? Number(params.get("days")) : 30;
    const owner = isOwner(request);
    const everyone = params.get("who") === "everyone";
    if (everyone && !owner) throw new UserError(403, "not_owner", "Only the owner can see this.");
    return { isOwner: owner, days, ...(await summarise(everyone ? null : device, days, readTimeZone(params.get("tz")))) };
  });

export const handleAddUsage = (request) =>
  answer(async () => {
    const { kind, item = "" } = await readJson(request);
    if (!FROM_BROWSER.includes(kind) || typeof item !== "string" || !ITEM.test(item)) {
      throw new UserError(400, "bad_request", "The request could not be read.");
    }
    await recordUsage(request, { kind, item });
    return { ok: true };
  });

export const handleDeleteUsage = (request) =>
  answer(async () => {
    await query("delete from ideacodex.usage where device = $1", [assertReady(request)]);
    return { ok: true };
  });
