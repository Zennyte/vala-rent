import Link from "next/link";
import { sql } from "@/lib/db";
import { getALang } from "@/lib/alang";
import { a } from "@/lib/adict";
import { kosovoDay, kosovoTime } from "@/lib/time";
import { H1, Card, Saved } from "@/components/admin-ui";
import { BlockForm } from "@/components/BlockForm";

export const metadata = { title: "Calendar" };
const DAYS = 21;
const COLOR: Record<string, string> = { pending: "#E9A23B", confirmed: "#1E7A4C", picked_up: "#2443A6", blocked: "#7C5CC4" };

export default async function Calendar({ searchParams }: { searchParams: Promise<{ start?: string; saved?: string }> }) {
  const l = await getALang();
  const sp = await searchParams;
  const start = /^\d{4}-\d{2}-\d{2}$/.test(sp.start || "") ? sp.start! : kosovoDay(-1);
  const from = kosovoTime(start, "00:00")!, to = new Date(from.getTime() + DAYS * 86400000);
  const shift = (d: number) => new Date(from.getTime() + d * 86400000 + 12 * 3600000).toISOString().slice(0, 10);
  const cars = await sql`select id, make, model from cars order by sort, id`;
  const bookings = await sql`select id, ref, car_id, pickup_at, return_at, status, first_name, last_name from bookings
                             where status in ('pending','confirmed','picked_up','blocked') and pickup_at < ${to.toISOString()} and return_at > ${from.toISOString()}`;
  const loc = l === "en" ? "en-GB" : "sq-AL";
  const days = Array.from({ length: DAYS }, (_, i) => new Date(from.getTime() + i * 86400000 + 12 * 3600000));
  const pct = (d: Date) => Math.max(0, Math.min(100, ((d.getTime() - from.getTime()) / (to.getTime() - from.getTime())) * 100));
  const todayPct = pct(new Date());
  return (
    <>
      <H1 right={<div className="flex gap-2 text-[14px] font-[600]">
        <Link className="btn btn-ghost h-10" href={"/admin/calendar?start=" + shift(-14)}>{a(l, "prev")}</Link>
        <Link className="btn btn-ghost h-10" href="/admin/calendar">{a(l, "today")}</Link>
        <Link className="btn btn-ghost h-10" href={"/admin/calendar?start=" + shift(14)}>{a(l, "next")}</Link>
      </div>}>{a(l, "calendar")}</H1>
      <Saved show={!!sp.saved} l={l} />
      <div className="overflow-x-auto rounded-2xl bg-card ring-1 ring-line">
        <div className="min-w-[980px]">
          <div className="grid grid-cols-[170px_1fr] border-b border-line text-[11px] text-muted">
            <div />
            <div className="grid" style={{ gridTemplateColumns: `repeat(${DAYS}, 1fr)` }}>
              {days.map((d) => <div key={d.toISOString()} className="border-l border-line px-1 py-2 text-center">{new Intl.DateTimeFormat(loc, { timeZone: "Europe/Belgrade", weekday: "short" }).format(d)}<br /><b className="text-ink">{new Intl.DateTimeFormat(loc, { timeZone: "Europe/Belgrade", day: "numeric", month: "numeric" }).format(d)}</b></div>)}
            </div>
          </div>
          {cars.map((c) => (
            <div key={c.id} className="grid grid-cols-[170px_1fr] border-b border-line last:border-0">
              <div className="truncate px-3 py-3 text-[13px] font-[700]">{c.make} {c.model}</div>
              <div className="relative h-12" style={{ backgroundImage: `repeating-linear-gradient(90deg, transparent 0 calc(100%/${DAYS} - 1px), #D8DEE6 calc(100%/${DAYS} - 1px) calc(100%/${DAYS}))` }}>
                {todayPct > 0 && todayPct < 100 && <span className="absolute inset-y-0 w-0.5 bg-bad/60" style={{ left: todayPct + "%" }} />}
                {bookings.filter((b) => b.car_id === c.id).map((b) => {
                  const left = pct(new Date(b.pickup_at)), right = pct(new Date(b.return_at));
                  return (
                    <Link key={b.id} href={"/admin/bookings/" + b.id} title={`${b.ref} ${b.first_name} ${b.last_name}`}
                      className="absolute top-2 h-8 truncate rounded-md px-2 text-[12px] font-[700] leading-8 text-white hover:brightness-110"
                      style={{ left: left + "%", width: Math.max(1.5, right - left) + "%", background: COLOR[b.status] }}>
                      {b.status === "blocked" ? a(l, "st_blocked") : `${b.ref} · ${b.first_name}`}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-[12px] text-muted">
        {Object.entries(COLOR).map(([s, col]) => <span key={s} className="flex items-center gap-1.5"><i className="size-3 rounded" style={{ background: col }} />{a(l, ("st_" + s) as "st_pending")}</span>)}
      </div>
      <Card className="mt-6 max-w-2xl">
        <h2 className="mb-3 text-[17px] font-[800]">{a(l, "block_car")}</h2>
        <BlockForm l={l} cars={cars.map((c) => ({ id: c.id, name: `${c.make} ${c.model}` }))} />
      </Card>
    </>
  );
}
