import Link from "next/link";
import { sql } from "@/lib/db";
import { getALang } from "@/lib/alang";
import { a } from "@/lib/adict";
import { fmtDate } from "@/lib/time";
import { H1, Status } from "@/components/admin-ui";

export const metadata = { title: "Bookings" };
const STATUSES = ["pending", "confirmed", "picked_up", "returned", "cancelled", "no_show", "blocked"];

export default async function Bookings({ searchParams }: { searchParams: Promise<{ s?: string; q?: string; when?: string }> }) {
  const l = await getALang();
  const sp = await searchParams;
  const st = STATUSES.includes(sp.s || "") ? sp.s! : "";
  const q = (sp.q || "").trim().slice(0, 60);
  const when = sp.when === "past" ? "past" : sp.when === "all" ? "all" : "upcoming";
  const like = "%" + q.toLowerCase() + "%";
  const rows = await sql`
    select b.id, b.ref, b.first_name, b.last_name, b.email, b.phone, b.pickup_at, b.return_at, b.total, b.status, b.days, c.make, c.model
    from bookings b join cars c on c.id = b.car_id
    where (${st} = '' or b.status::text = ${st})
      and (${q} = '' or lower(b.ref || ' ' || b.first_name || ' ' || b.last_name || ' ' || b.email || ' ' || b.phone) like ${like})
      and (${when} = 'all' or (${when} = 'upcoming' and b.return_at >= now()) or (${when} = 'past' and b.return_at < now()))
    order by case when ${when} = 'past' then -extract(epoch from b.pickup_at) else extract(epoch from b.pickup_at) end
    limit 200`;
  const loc = l === "en" ? "en-GB" : "sq-AL";
  const eur = (n: number) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(n);
  return (
    <>
      <H1>{a(l, "bookings")}</H1>
      <form className="mb-4 flex flex-wrap gap-2" role="search">
        <input name="q" defaultValue={q} placeholder={a(l, "search")} className="input max-w-xs" />
        <select name="s" defaultValue={st} className="input w-auto"><option value="">{a(l, "all")}</option>{STATUSES.map((s) => <option key={s} value={s}>{a(l, ("st_" + s) as "st_pending")}</option>)}</select>
        <select name="when" defaultValue={when} className="input w-auto">
          <option value="upcoming">{a(l, "upcoming").split(" (")[0]}</option><option value="past">←</option><option value="all">{a(l, "all")}</option>
        </select>
        <button className="btn h-[46px]">{a(l, "filter")}</button>
      </form>
      <div className="overflow-x-auto rounded-2xl bg-card ring-1 ring-line">
        <table className="w-full min-w-[760px] text-left text-[14px]">
          <thead className="border-b border-line text-[12px] uppercase tracking-[0.06em] text-muted">
            <tr><th className="p-3">{a(l, "ref")}</th><th className="p-3">{a(l, "customer")}</th><th className="p-3">{a(l, "car")}</th><th className="p-3">{a(l, "dates")}</th><th className="p-3 text-right">{a(l, "total")}</th><th className="p-3">{a(l, "status")}</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id} className="relative hover:bg-paper">
                <td className="p-3"><Link href={"/admin/bookings/" + r.id} className="num font-[700] text-cobalt after:absolute after:inset-0">{r.ref}</Link></td>
                <td className="p-3">{r.status === "blocked" ? "—" : `${r.first_name} ${r.last_name}`}<br /><span className="text-[12px] text-muted">{r.phone}</span></td>
                <td className="p-3">{r.make} {r.model}</td>
                <td className="num p-3">{fmtDate(new Date(r.pickup_at), loc)} → {fmtDate(new Date(r.return_at), loc)}<br /><span className="text-[12px] text-muted">{r.days || ""} {r.days ? a(l, "days_n") : ""}</span></td>
                <td className="num p-3 text-right">{r.total ? eur(r.total) : ""}</td>
                <td className="p-3"><Status s={r.status} l={l} /></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="p-6 text-center text-muted">{a(l, "none")}</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
