import postgres from "postgres";

// One connection pool per server process. Supabase gives DATABASE_URL (pooler, transaction mode),
// which needs prepare:false. Locally it points at the PGlite server from scripts/localdb.mjs.
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || "postgres://postgres:postgres@127.0.0.1:5433/postgres";
const g = globalThis as unknown as { __sql?: postgres.Sql };
export const sql =
  g.__sql ??
  postgres(url, {
    prepare: false,
    max: process.env.NODE_ENV === "production" ? 5 : 3,
    idle_timeout: 20,
    types: { date: { to: 1082, from: [1082], serialize: (x: string) => x, parse: (x: string) => x }, numeric: { to: 1700, from: [1700], serialize: (x: number) => String(x), parse: (x: string) => Number(x) } },
  });
if (process.env.NODE_ENV !== "production") g.__sql = sql;
