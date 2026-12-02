"use client";
import { useState } from "react";
import { t, type Lang } from "@/lib/i18n";
import { TIMES } from "@/lib/time";

type Loc = { slug: string; name: string; fee: number };
export function SearchForm({ lang, locations, initial, minDate, compact = false }: {
  lang: Lang; locations: Loc[]; minDate: string; compact?: boolean;
  initial: { pl: string; rl: string; pd: string; pt: string; rd: string; rt: string };
}) {
  const [same, setSame] = useState(initial.rl === initial.pl);
  const [pd, setPd] = useState(initial.pd);
  const [rd, setRd] = useState(initial.rd);
  const opts = locations.map((l) => <option key={l.slug} value={l.slug}>{l.name}{l.fee ? ` (+${l.fee} €)` : ""}</option>);
  return (
    <form action={`/${lang}/book`} method="get" className={"grid gap-3 rounded-2xl bg-card p-4 shadow-[0_20px_60px_-30px_rgb(18_26_43/.5)] ring-1 ring-line " + (compact ? "md:grid-cols-[1.2fr_1.3fr_1.3fr_auto] md:items-end" : "md:grid-cols-2")}>
      <div className={"grid gap-3 " + (compact ? "" : "md:col-span-2 md:grid-cols-2")}>
        <label className="field">{t(lang, "pickup_place")}
          <select name="pl" defaultValue={initial.pl} className="input" onChange={(e) => same && ((e.currentTarget.form!.elements.namedItem("rl") as HTMLSelectElement).value = e.currentTarget.value)}>{opts}</select>
        </label>
        {!compact && (
          <div className="grid gap-2">
            <label className="field">{t(lang, "return_place")}
              <select name="rl" defaultValue={initial.rl} className="input" disabled={same} aria-disabled={same}>{opts}</select>
            </label>
            <label className="flex items-center gap-2 text-[13px] text-muted">
              <input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} className="size-4 accent-[#2443A6]" />
              {t(lang, "same_place")}
            </label>
          </div>
        )}
        {compact && initial.rl !== initial.pl && <input type="hidden" name="rl" value={initial.rl} />}
      </div>
      <div className="grid grid-cols-[1fr_104px] gap-3">
        <label className="field">{t(lang, "pickup_date")}
          <input type="date" name="pd" required min={minDate} value={pd} onChange={(e) => { setPd(e.target.value); if (e.target.value >= rd) { const d = new Date(e.target.value); d.setDate(d.getDate() + 3); setRd(d.toISOString().slice(0, 10)); } }} className="input" />
        </label>
        <label className="field">{t(lang, "time")}
          <select name="pt" defaultValue={initial.pt} className="input">{TIMES.map((x) => <option key={x}>{x}</option>)}</select>
        </label>
      </div>
      <div className="grid grid-cols-[1fr_104px] gap-3">
        <label className="field">{t(lang, "return_date")}
          <input type="date" name="rd" required min={pd || minDate} value={rd} onChange={(e) => setRd(e.target.value)} className="input" />
        </label>
        <label className="field">{t(lang, "time")}
          <select name="rt" defaultValue={initial.rt} className="input">{TIMES.map((x) => <option key={x}>{x}</option>)}</select>
        </label>
      </div>
      <button className={"btn " + (compact ? "" : "md:col-span-2 h-[52px] text-[16px]")}>{t(lang, "search")}</button>
    </form>
  );
}
