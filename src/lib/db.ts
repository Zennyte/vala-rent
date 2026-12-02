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
    max: process.env.NODE_ENV === "production" ? 5 : 3,
    idle_timeout: 20,
    types: { date: { to: 1082, from: [1082], serialize: (x: string) => x, parse: (x: string) => x }, numeric: { to: 1700, from: [1700], serialize: (x: number) => String(x), parse: (x: string) => Number(x) } },
  });
if (process.env.NODE_ENV !== "production") g.__sql = sql;
