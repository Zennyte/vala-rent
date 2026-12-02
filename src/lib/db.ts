import postgres from "postgres";

// One connection pool per server process. Supabase gives DATABASE_URL (pooler, transaction mode),
// which needs prepare:false. Locally it points at the PGlite server from scripts/localdb.mjs.
// Supabase's Vercel integration sets POSTGRES_URL (pooler, port 6543) by itself; DATABASE_URL is the manual option.
const raw = process.env.DATABASE_URL || process.env.POSTGRES_URL || "postgres://postgres:postgres@127.0.0.1:5433/postgres";
// keep only the connection itself: extra query flags in Supabase's URLs (e.g. supa=base-pooler.x) would be sent to
// the server as session settings and refused; SSL is set below instead
const u = new URL(raw.trim().replace(/^["']|["']$/g, ""));
const local = ["127.0.0.1", "localhost"].includes(u.hostname);
u.search = "";
const url = u.toString();
const g = globalThis as unknown as { __sql?: postgres.Sql };
export const sql =
  g.__sql ??
  postgres(url, {
    prepare: false,
    ssl: local ? false : "require",
    max: 3,
    // Vercel pauses the server between visits. A connection left open across a pause is dead when the next
    // visitor arrives, so idle connections close after 2 s and a connection attempt gives up after 10 s.
    idle_timeout: 2,
    connect_timeout: 10,
    max_lifetime: 60 * 5,
    fetch_types: false,
    types: { date: { to: 1082, from: [1082], serialize: (x: string) => x, parse: (x: string) => x }, numeric: { to: 1700, from: [1700], serialize: (x: number) => String(x), parse: (x: string) => Number(x) } },
  });
if (process.env.NODE_ENV !== "production") g.__sql = sql;
