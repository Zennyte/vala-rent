"use client";
import { useActionState, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { createBooking, type BookState } from "@/lib/actions";
import { money, t, type Lang } from "@/lib/i18n";
import { quote, type Discount, type Season } from "@/lib/pricing";

type Extra = { id: number; code: string; name: string; price: number; per: "day" | "rental"; max_qty: number };
type Props = {
  lang: Lang; carSlug: string; dailyPrice: number; deposit: number;
  search: { pl: string; rl: string; pd: string; pt: string; rd: string; rt: string };
  fromISO: string; toISO: string; fees: number; seasons: Season[]; discounts: Discount[]; extras: Extra[];
};

function Submit({ lang }: { lang: Lang }) {
  const { pending } = useFormStatus();
  return <button className="btn h-[52px] w-full text-[16px]" disabled={pending}>{pending ? t(lang, "sending") : t(lang, "confirm_booking")}</button>;
}

export function BookingForm(p: Props) {
  const [state, action] = useActionState<BookState, FormData>(createBooking, null);
  const [qty, setQty] = useState<Record<number, number>>({});
  const q = useMemo(
    () => quote({ dailyPrice: p.dailyPrice, pickupAt: new Date(p.fromISO), returnAt: new Date(p.toISO), seasons: p.seasons, discounts: p.discounts, locationFees: p.fees,
      extras: p.extras.map((e) => ({ extra: e, qty: qty[e.id] || 0 })) }),
    [qty, p],
  );
  const f = state?.fields || {};
  const v = state?.values || {};
  const inp = (name: string, label: string, type = "text", extra: Record<string, unknown> = {}) => (
    <label className="field">{label}
      <input name={name} type={type} defaultValue={v[name] || ""} className="input" aria-invalid={f[name] ? "true" : undefined} aria-describedby={f[name] ? name + "-err" : undefined} {...extra} />
      {f[name] && <span id={name + "-err"} className="text-[12px] font-[600] text-bad">{f[name]}</span>}
    </label>
  );
  const seasonal = q.base !== p.dailyPrice * q.days;
  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
      <div className="grid gap-8">
        <input type="hidden" name="lang" value={p.lang} />
        <input type="hidden" name="car" value={p.carSlug} />
        {Object.entries(p.search).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

        <fieldset className="rounded-2xl bg-card p-5 ring-1 ring-line">
          <legend className="px-1 text-[18px] font-[800]">{t(p.lang, "extras")}</legend>
          <ul className="mt-3 divide-y divide-line">
            {p.extras.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="font-[600]">{e.name}</p>
                  <p className="num text-[13px] text-muted">{money(p.lang, e.price)} {e.per === "day" ? t(p.lang, "per_day") : t(p.lang, "per_rental")}</p>
                </div>
                {e.max_qty > 1 ? (
                  <div className="flex items-center gap-2">
                    <button type="button" className="grid size-9 place-items-center rounded-lg ring-1 ring-line" aria-label="-" onClick={() => setQty((s) => ({ ...s, [e.id]: Math.max(0, (s[e.id] || 0) - 1) }))}>−</button>
                    <output className="num w-5 text-center font-[700]" aria-live="polite">{qty[e.id] || 0}</output>
                    <button type="button" className="grid size-9 place-items-center rounded-lg ring-1 ring-line" aria-label="+" onClick={() => setQty((s) => ({ ...s, [e.id]: Math.min(e.max_qty, (s[e.id] || 0) + 1) }))}>+</button>
                    <input type="hidden" name={"extra_" + e.id} value={qty[e.id] || 0} />
                  </div>
                ) : (
                  <input type="checkbox" name={"extra_" + e.id} value="1" className="size-5 shrink-0 accent-[#2443A6]" aria-label={e.name}
                    checked={!!qty[e.id]} onChange={(ev) => setQty((s) => ({ ...s, [e.id]: ev.target.checked ? 1 : 0 }))} />
                )}
              </li>
            ))}
          </ul>
        </fieldset>

        <fieldset className="grid gap-4 rounded-2xl bg-card p-5 ring-1 ring-line sm:grid-cols-2">
          <legend className="px-1 text-[18px] font-[800]">{t(p.lang, "driver")}</legend>
          {inp("first_name", t(p.lang, "first_name"), "text", { required: true, autoComplete: "given-name" })}
          {inp("last_name", t(p.lang, "last_name"), "text", { required: true, autoComplete: "family-name" })}
          {inp("email", t(p.lang, "email"), "email", { required: true, autoComplete: "email" })}
          {inp("phone", t(p.lang, "phone"), "tel", { required: true, autoComplete: "tel", placeholder: "+383 / +49 / +41 …" })}
          {inp("country", t(p.lang, "country"), "text", { required: true, autoComplete: "country-name" })}
          {inp("birth_date", t(p.lang, "birth_date"), "date", { required: true, max: new Date().toISOString().slice(0, 10) })}
          {inp("flight_no", t(p.lang, "flight"), "text", { maxLength: 12 })}
          <label className="field sm:col-span-2">{t(p.lang, "notes")}<textarea name="notes" rows={3} maxLength={500} defaultValue={v.notes || ""} className="input" /></label>
          <label className="flex items-start gap-3 text-[14px] sm:col-span-2">
            <input type="checkbox" name="terms" required defaultChecked={v.terms === "on"} className="mt-0.5 size-5 accent-[#2443A6]" aria-invalid={f.terms ? "true" : undefined} />
            <span>{t(p.lang, "terms")}</span>
          </label>
        </fieldset>
      </div>

      <aside className="sticky top-20 rounded-2xl bg-ink p-5 text-white" aria-label={t(p.lang, "summary")}>
        <h2 className="text-[18px] font-[800]">{t(p.lang, "summary")}</h2>
        <dl className="num mt-4 grid gap-2 text-[14px]">
          <div className="flex justify-between gap-3"><dt className="text-white/70">{t(p.lang, "rental")} · {q.days} {q.days === 1 ? t(p.lang, "day") : t(p.lang, "days")}{seasonal ? ` (${t(p.lang, "season_note")})` : ""}</dt><dd>{money(p.lang, q.base)}</dd></div>
          {q.discount > 0 && <div className="flex justify-between gap-3 text-[#9BE3B9]"><dt>{t(p.lang, "discount")} −{q.discountPercent}%</dt><dd>−{money(p.lang, q.discount)}</dd></div>}
          {q.extraLines.map((l) => {
            const e = p.extras.find((x) => x.id === l.id)!;
            return <div key={l.id} className="flex justify-between gap-3"><dt className="text-white/70">{e.name}{l.qty > 1 ? ` ×${l.qty}` : ""}</dt><dd>{money(p.lang, l.total)}</dd></div>;
          })}
          {q.locationFees > 0 && <div className="flex justify-between gap-3"><dt className="text-white/70">{t(p.lang, "location_fee")}</dt><dd>{money(p.lang, q.locationFees)}</dd></div>}
          <div className="mt-2 flex items-end justify-between gap-3 border-t border-white/15 pt-3">
            <dt className="font-[700]">{t(p.lang, "total")}<span className="block text-[12px] font-[500] text-white/60">{t(p.lang, "pay_at_pickup")}</span></dt>
            <dd className="text-[30px] font-[800] tracking-[-0.02em] text-brass" aria-live="polite">{money(p.lang, q.total)}</dd>
          </div>
          <div className="flex justify-between gap-3 text-white/70"><dt>{t(p.lang, "deposit")}</dt><dd>{money(p.lang, p.deposit)}</dd></div>
        </dl>
        {state?.error && <p role="alert" className="mt-4 rounded-lg bg-[#B42318]/25 px-3 py-2 text-[14px] font-[600] text-[#FFD7D2]">{state.error}</p>}
        <div className="mt-5"><Submit lang={p.lang} /></div>
        <p className="mt-3 text-[13px] leading-relaxed text-white/60">{t(p.lang, "pay_note")}</p>
      </aside>
    </form>
  );
}
