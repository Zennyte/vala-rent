import postgres from "postgres";
const sql = postgres("postgres://postgres:postgres@127.0.0.1:5433/postgres", { max: 2, prepare: false });
console.log(await sql`select count(*)::int n from cars`);
const [c] = await sql`select id from cars where slug='vw-golf'`;
const ins = (ref) => sql`insert into bookings (ref, manage_token, car_id, pickup_at, return_at, period) values (${ref}, 'x', ${c.id}, '2027-03-01 10:00+01', '2027-03-05 10:00+01', tstzrange('2027-03-01 10:00+01','2027-03-05 12:00+01','[)'))`;
const r = await Promise.allSettled([ins("A1"), ins("A2")]);
console.log(r.map(x => x.status + (x.reason ? " " + x.reason.code + " " + x.reason.message : "")));
await sql`delete from bookings where ref in ('A1','A2')`; await sql.end();
