import Link from "next/link";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { getALang } from "@/lib/alang";
import { a, type AKey } from "@/lib/adict";
import { fmtDateTime } from "@/lib/time";
import { saveBookingNote, setBookingStatus, unblock } from "@/lib/admin-actions";
import { Card, H1, Saved, Status } from "@/components/admin-ui";

export const metadata = { title: "Booking" };
const ACTIONS: Record<string, [string, AKey, string][]> = {
  pending: [["confirm", "confirm", "btn"], ["picked_up", "picked_up", "btn btn-ghost"], ["cancel", "cancel", "btn btn-ghost text-bad"], ["no_show", "no_show", "btn btn-ghost"]],
  confirmed: [["picked_up", "picked_up", "btn"], ["cancel", "cancel", "btn btn-ghost text-bad"], ["no_show", "no_show", "btn btn-ghost"]],
  picked_up: [["returned", "returned", "btn"]],
};

export default async function BookingDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const l = await getALang();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [b] = await sql`select b.*, c.make, c.model, c.year, pl.name_sq pl_name, rl.name_sq rl_name
                        from bookings b join cars c on c.id = b.car_id left join locations pl on pl.id = b.pickup_loc left join locations rl on rl.id = b.return_loc where b.id = ${id}`;
  if (!b) notFound();
  const extras = await sql`select be.*, e.name_sq, e.name_en from booking_extras be join extras e on e.id = be.extra_id where booking_id = ${id}`;
  const loc = l === "en" ? "en-GB" : "sq-AL";
  const eur = (n: number) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(n);
  const row = (k: string, v: React.ReactNode) => <div className="grid grid-cols-[130px_1fr] gap-3 py-1.5"><dt className="text-muted">{k}</dt><dd className="font-[500]">{v || "—"}</dd></div>;
  return (
    <>
      <p className="mb-2 text-[14px]"><Link href="/admin/bookings" className="text-cobalt">{a(l, "prev")}</Link></p>
      <H1 right={<Status s={b.status} l={l} />}><span className="num">{b.ref}</span></H1>
      <Saved show={!!(await searchParams).saved} l={l} />
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <Card>
          <dl className="text-[14px]">
            {row(a(l, "car"), `${b.make} ${b.model} ${b.year}`)}
            {row(a(l, "pickup"), `${fmtDateTime(new Date(b.pickup_at), loc)} · ${b.pl_name || ""}`)}
            {row(a(l, "ret"), `${fmtDateTime(new Date(b.return_at), loc)} · ${b.rl_name || ""}`)}
            {b.status !== "blocked" && <>
              {row(a(l, "customer"), `${b.first_name} ${b.last_name}`)}
              {row(a(l, "email"), <a className="text-cobalt" href={"mailto:" + b.email}>{b.email}</a>)}
              {row(a(l, "phone"), <span className="flex flex-wrap gap-3"><a className="text-cobalt" href={"tel:" + b.phone.replace(/\s/g, "")}>{b.phone}</a><a className="text-cobalt" target="_blank" rel="noopener" href={"https://wa.me/" + b.phone.replace(/[^0-9]/g, "")}>WhatsApp ↗</a></span>)}
              {row(a(l, "country"), b.country)}
              {row(a(l, "birth"), b.birth_date)}
              {row(a(l, "flight"), b.flight_no)}
            </>}
            {row(b.status === "blocked" ? a(l, "reason") : a(l, "notes"), b.notes)}
          </dl>
        </Card>
        <div className="grid content-start gap-6">
          {b.status !== "blocked" && (
            <Card>
              <dl className="num grid gap-1.5 text-[14px]">
                <div className="flex justify-between"><dt className="text-muted">{b.days} {a(l, "days_n")}</dt><dd>{eur(b.base_total)}</dd></div>
                {b.discount_total > 0 && <div className="flex justify-between text-ok"><dt>−</dt><dd>−{eur(b.discount_total)}</dd></div>}
                {extras.map((e) => <div key={e.extra_id} className="flex justify-between"><dt className="text-muted">{l === "en" ? e.name_en : e.name_sq}{e.qty > 1 ? ` ×${e.qty}` : ""}</dt><dd>{eur(e.line_total)}</dd></div>)}
                {b.location_fees > 0 && <div className="flex justify-between"><dt className="text-muted">+</dt><dd>{eur(b.location_fees)}</dd></div>}
                <div className="mt-1 flex justify-between border-t border-line pt-2 text-[18px] font-[800]"><dt>{a(l, "total")}</dt><dd>{eur(b.total)}</dd></div>
                <div className="flex justify-between text-muted"><dt>{a(l, "deposit")}</dt><dd>{eur(b.deposit)}</dd></div>
              </dl>
            </Card>
          )}
          {(ACTIONS[b.status] || b.status === "blocked") && (
            <Card>
              <div className="flex flex-wrap gap-2">
                {b.status === "blocked" ? (
                  <form action={unblock}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="back" value="/admin/calendar" /><button className="btn">{a(l, "unblock")}</button></form>
                ) : ACTIONS[b.status].map(([act, k, cls]) => (
                  <form key={act} action={setBookingStatus}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="act" value={act} /><button className={cls}>{a(l, k)}</button></form>
                ))}
              </div>
            </Card>
          )}
          <Card>
            <form action={saveBookingNote} className="grid gap-3">
              <input type="hidden" name="id" value={b.id} />
              <label className="field">{a(l, "admin_note")}<textarea name="admin_note" rows={3} defaultValue={b.admin_note} className="input" /></label>
              <button className="btn btn-ghost justify-self-start">{a(l, "save")}</button>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
