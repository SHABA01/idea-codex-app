import pg from "pg";

/**
 * The usage history, in Postgres (Neon, added through Vercel). It has its own
 * schema, so the database can be shared with something else one day.
 */
const TABLE = `
  create schema if not exists ideacodex;
  create table if not exists ideacodex.usage (
    id bigint generated always as identity primary key,
    at timestamptz not null default now(),
    device uuid not null,
    kind text not null,
    item text not null default '',
    score smallint,
    scores jsonb
  );
  create index if not exists usage_device_at on ideacodex.usage (device, at);
  create index if not exists usage_at on ideacodex.usage (at);
`;

let pool;
let ready;

export const hasDatabase = () => Boolean(process.env.DATABASE_URL);

export async function query(text, values) {
  if (!pool) {
    pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000
    });
    pool.on("error", () => {}); // an idle connection closed: the next query opens another
  }
  ready ??= pool.query(TABLE).catch((error) => {
    ready = undefined; // try again next time
    throw error;
  });
  await ready;
  return (await pool.query(text, values)).rows;
}
