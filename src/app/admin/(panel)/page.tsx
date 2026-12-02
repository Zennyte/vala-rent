import Link from "next/link";
import { sql } from "@/lib/db";
import { getALang } from "@/lib/alang";
import { a } from "@/lib/adict";
import { fmtDateTime } from "@/lib/time";
import { Card, H1, Status } from "@/components/admin-ui";

export const metadata = { title: "Dashboard" };
const LOC = (l: string) => (l === "en" ? "en-GB" : "sq-AL");
const eur = (n: number) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(n);

export default async function Dashboard() {
  const l = await getALang();
  const [stats] = await sql`
    select
      (select count(*)::int from bookings where status in ('pending','confirmed') and (pickup_at at time zone 'Europe/Belgrade')::date = (now() at time zone 'Europe/Belgrade')::date) pickups,
      (select count(*)::int from bookings where status = 'picked_up' and (return_at at time zone 'Europe/Belgrade')::date = (now() at time zone 'Europe/Belgrade')::date) returns,
      (select count(*)::int from bookings where status = 'pending') pending,
      (select count(*)::int from bookings where status in ('pending','confirmed') and pickup_at between now() and now() + interval '7 days') upcoming,
      (select coalesce(sum(total),0) from bookings where status in ('confirmed','picked_up','returned') and date_trunc('month', pickup_at) = date_trunc('month', now())) revenue`;
  const pending = await sql`select b.id, b.ref, b.first_name, b.last_name, b.pickup_at, b.return_at, b.total, b.status, c.make, c.model
                            from bookings b join cars c on c.id = b.car_id where b.status = 'pending' order by b.pickup_at limit 12`;
  const today = await sql`select b.id, b.ref, b.first_name, b.last_name, b.pickup_at, b.return_at, b.status, c.make, c.model
                          from bookings b join cars c on c.id = b.car_id
                          where (b.status in ('pending','confirmed') and (b.pickup_at at time zone 'Europe/Belgrade')::date = (now() at time zone 'Europe/Belgrade')::date)
                             or (b.status = 'picked_up' and (b.return_at at time zone 'Europe/Belgrade')::date = (now() at time zone 'Europe/Belgrade')::date)
                          order by least(b.pickup_at, b.return_at)`;
  const tiles: [string, string | number][] = [
    [a(l, "today_pickups"), stats.pickups], [a(l, "today_returns"), stats.returns], [a(l, "pending"), stats.pending],
    [a(l, "upcoming"), stats.upcoming], [a(l, "revenue_month"), eur(stats.revenue)],
  ];
  return (
    <>
      <H1>{a(l, "dashboard")}</H1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {tiles.map(([k, v]) => <Card key={k} className="!p-4"><p className="text-[13px] font-[600] text-muted">{k}</p><p className="num mt-1 text-[28px] font-[800]">{v}</p></Card>)}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="text-[17px] font-[800]">{a(l, "new_bookings")}</h2>
          <List rows={pending} l={l} />
        </Card>
        <Card>
          <h2 className="text-[17px] font-[800]">{a(l, "today_pickups")} / {a(l, "today_returns")}</h2>
          <List rows={today} l={l} />
        </Card>
      </div>
    </>
  );
}
function List({ rows, l }: { rows: Record<string, any>[]; l: "sq" | "en" }) { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!rows.length) return <p className="mt-3 text-[14px] text-muted">{a(l, "none")}</p>;
  return (
    <ul className="mt-3 divide-y divide-line">
      {rows.map((r) => (
        <li key={r.id}>
          <Link href={"/admin/bookings/" + r.id} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:bg-paper">
            <span><b className="num">{r.ref}</b> · {r.first_name} {r.last_name}<br /><span className="text-[13px] text-muted">{r.make} {r.model} · {fmtDateTime(new Date(r.pickup_at), LOC(l))}</span></span>
            <Status s={r.status} l={l} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
