// Removes test bookings and the throwaway test admin from the LOCAL database only.
import postgres from "postgres";
const url = process.env.DATABASE_URL || "postgres://postgres:postgres@127.0.0.1:5433/postgres";
if (!url.includes("127.0.0.1")) { console.error("refusing: not the local database"); process.exit(1); }
const sql = postgres(url, { max: 1, prepare: false });
await sql`delete from bookings where email like '%@example.com' or (status = 'blocked' and notes = 'e2e')`;
await sql`delete from activity`; await sql`delete from login_attempts`; await sql`delete from admins where email = 'owner@vala.test'`;
await sql.end(); console.log("local test data cleared");
