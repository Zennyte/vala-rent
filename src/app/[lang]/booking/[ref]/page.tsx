import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { LOCALE, money, t, type Lang } from "@/lib/i18n";
import { L, type Car, type Location } from "@/lib/data";
import { fmtDateTime } from "@/lib/time";
import { cancelBooking } from "@/lib/actions";
import { CarVisual } from "@/components/CarArt";
import { Steps } from "@/components/Steps";

export const metadata: Metadata = { title: "Booking", robots: { index: false } };
type P = { params: Promise<{ lang: string; ref: string }>; searchParams: Promise<{ t?: string; new?: string }> };

export default async function Booking({ params, searchParams }: P) {
  const { lang: lg, ref } = await params;
  const lang = lg as Lang;
  const { t: token, new: isNew } = await searchParams;
  if (!token) notFound();
  const [b] = await sql`select *, pickup_at > now() + interval '24 hours' as cancel_window from bookings where ref = ${ref} and manage_token = ${token} and status <> 'blocked'`;
  if (!b) notFound();
  const [[car], [pl], [rl], extras] = await Promise.all([
    sql<Car[]>`select * from cars where id = ${b.car_id}`,
    sql<Location[]>`select * from locations where id = ${b.pickup_loc}`,
    sql<Location[]>`select * from locations where id = ${b.return_loc}`,
    sql`select be.*, e.name_sq, e.name_en, e.name_de from booking_extras be join extras e on e.id = be.extra_id where be.booking_id = ${b.id}`,
  ]);
  const canCancel = (b.status === "pending" || b.status === "confirmed") && b.cancel_window;
  const late = (b.status === "pending" || b.status === "confirmed") && !canCancel;
  const tone = b.status === "confirmed" ? "bg-ok/10 text-ok" : b.status === "cancelled" ? "bg-bad/10 text-bad" : "bg-brass/15 text-warn";
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8">
      {isNew && <Steps lang={lang} at={4} />}
      {isNew && (
        <div className="mt-6 rounded-2xl bg-ink p-6 text-white">
          <h1 className="text-[clamp(1.6rem,3vw,2.2rem)] font-[800] tracking-[-0.035em]">{t(lang, "booked_title")}</h1>
          <p className="mt-2 text-white/75">{t(lang, "booked_sub")}</p>
        </div>
      )}
      <div className="mt-6 rounded-2xl bg-card p-6 ring-1 ring-line">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[13px] font-[600] text-muted">{t(lang, "booking_ref")}</p>
            <p className="num text-[30px] font-[800] tracking-[0.02em]">{b.ref}</p>
          </div>
          <p className={"rounded-full px-3 py-1 text-[13px] font-[700] " + tone}>{t(lang, ("st_" + b.status) as "st_pending")}</p>
        </div>
        <div className="mt-4 grid items-center gap-4 sm:grid-cols-[220px_1fr]">
          <div className="aspect-[320/112]"><CarVisual car={car} className="h-full w-full" /></div>
          <div className="text-[15px]">
            <p className="text-[18px] font-[800]">{car.make} {car.model}</p>
            <p className="mt-1"><span className="text-muted">{t(lang, "pickup_short")}:</span> {L(pl, "name", lang)} · {fmtDateTime(new Date(b.pickup_at), LOCALE[lang])}</p>
            <p><span className="text-muted">{t(lang, "return_short")}:</span> {L(rl, "name", lang)} · {fmtDateTime(new Date(b.return_at), LOCALE[lang])}</p>
            <p className="mt-1"><span className="text-muted">{t(lang, "driver")}:</span> {b.first_name} {b.last_name}</p>
          </div>
        </div>
        <dl className="num mt-5 grid gap-2 border-t border-line pt-4 text-[15px]">
          <div className="flex justify-between"><dt className="text-muted">{t(lang, "rental")} · {b.days} {b.days === 1 ? t(lang, "day") : t(lang, "days")}</dt><dd>{money(lang, b.base_total)}</dd></div>
          {b.discount_total > 0 && <div className="flex justify-between text-ok"><dt>{t(lang, "discount")}</dt><dd>−{money(lang, b.discount_total)}</dd></div>}
          {extras.map((e) => <div key={e.extra_id} className="flex justify-between"><dt className="text-muted">{L(e, "name", lang)}{e.qty > 1 ? ` ×${e.qty}` : ""}</dt><dd>{money(lang, e.line_total)}</dd></div>)}
          {b.location_fees > 0 && <div className="flex justify-between"><dt className="text-muted">{t(lang, "location_fee")}</dt><dd>{money(lang, b.location_fees)}</dd></div>}
          <div className="flex items-end justify-between border-t border-line pt-3"><dt className="font-[700]">{t(lang, "total")} <span className="font-[500] text-muted">({t(lang, "pay_at_pickup")})</span></dt><dd className="text-[26px] font-[800]">{money(lang, b.total)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">{t(lang, "deposit")}</dt><dd>{money(lang, b.deposit)}</dd></div>
        </dl>
        <p className="mt-5 rounded-xl bg-paper p-4 text-[14px] text-muted">{t(lang, "keep_link")}</p>
        {canCancel && (
          <details className="mt-4">
            <summary className="btn btn-ghost cursor-pointer list-none">{t(lang, "cancel_booking")}</summary>
            <form action={cancelBooking} className="mt-3">
              <input type="hidden" name="ref" value={b.ref} /><input type="hidden" name="t" value={token} /><input type="hidden" name="lang" value={lang} />
              <button className="btn bg-bad hover:bg-[#8f1c13]">{t(lang, "cancel_confirm")}</button>
            </form>
          </details>
        )}
        {late && <p className="mt-4 text-[14px] text-muted">{t(lang, "cancel_late")}</p>}
      </div>
      <p className="mt-6"><Link href={"/" + lang} className="font-[700] text-cobalt">← Vala</Link></p>
    </div>
  );
}
