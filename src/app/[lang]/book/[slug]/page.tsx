import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALE, money, t, type Lang } from "@/lib/i18n";
import { busyCarIds, getCar, getExtras, getLocations, getSettings, L, pricingContext } from "@/lib/data";
import { parseSearch, searchQuery } from "@/lib/search";
import { fmtDateTime } from "@/lib/time";
import { CarVisual } from "@/components/CarArt";
import { Specs } from "@/components/CarCard";
import { Steps } from "@/components/Steps";
import { BookingForm } from "@/components/BookingForm";

type P = { params: Promise<{ lang: string; slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const car = await getCar((await params).slug);
  return { title: car ? `${car.make} ${car.model}` : undefined };
}

export default async function BookCar({ params, searchParams }: P) {
  const { lang: lg, slug } = await params;
  const lang = lg as Lang;
  const car = await getCar(slug);
  if (!car) notFound();
  const settings = await getSettings();
  const s = parseSearch(await searchParams, settings.booking);
  const q = searchQuery(s);
  const [locs, extras, ctx] = await Promise.all([getLocations(), getExtras(), pricingContext()]);
  const pl = locs.find((l) => l.slug === s.pl) || locs[0], rl = locs.find((l) => l.slug === s.rl) || pl;
  const busy = s.from && s.to && !s.error ? (await busyCarIds(s.from, s.to, settings.booking.bufferHours)).has(car.id) : false;
  const fees = pl.fee + (rl.id !== pl.id ? rl.fee : 0);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <Steps lang={lang} at={3} />
      <div className="mt-6 grid items-center gap-6 rounded-2xl bg-card p-5 ring-1 ring-line md:grid-cols-[300px_1fr_auto]">
        <div className="aspect-[320/112]"><CarVisual car={car} className="h-full w-full" /></div>
        <div>
          <p className="text-[12px] font-[700] uppercase tracking-[0.08em] text-cobalt">{t(lang, ("cat_" + car.category) as "cat_suv")}</p>
          <h1 className="text-[clamp(1.6rem,3vw,2.2rem)] font-[800] tracking-[-0.035em]">{car.make} {car.model} <span className="text-[16px] font-[500] text-muted">{car.year}</span></h1>
          <p className="mt-1 text-[15px] text-muted">{L(car, "desc", lang)}</p>
          <div className="mt-2"><Specs car={car} lang={lang} /></div>
          <p className="mt-2 text-[13px] text-muted">{t(lang, "min_age")}: {car.min_age} {t(lang, "years")} · {t(lang, "deposit")}: {money(lang, car.deposit)}</p>
        </div>
        <div className="text-[14px] md:text-right">
          {!s.error && <>
            <p><span className="text-muted">{t(lang, "pickup_short")}:</span> <b>{L(pl, "name", lang)}</b><br />{fmtDateTime(s.from!, LOCALE[lang])}</p>
            <p className="mt-2"><span className="text-muted">{t(lang, "return_short")}:</span> <b>{L(rl, "name", lang)}</b><br />{fmtDateTime(s.to!, LOCALE[lang])}</p>
          </>}
          <Link href={`/${lang}/book?${q}`} className="mt-3 inline-block text-[14px] font-[700] text-cobalt underline-offset-4 hover:underline">{t(lang, "change_search")}</Link>
        </div>
      </div>

      {s.error || busy ? (
        <div role="alert" className="mt-6 rounded-xl bg-bad/10 px-4 py-4 font-[600] text-bad">
          {s.error ? t(lang, s.error) : t(lang, "unavailable")}{" "}
          <Link href={`/${lang}/book?${q}`} className="underline">{t(lang, "results_title")} →</Link>
        </div>
      ) : (
        <div className="mt-8">
          <BookingForm lang={lang} carSlug={car.slug} dailyPrice={car.daily_price} deposit={car.deposit}
            search={{ pl: s.pl, rl: s.rl, pd: s.pd, pt: s.pt, rd: s.rd, rt: s.rt }} fromISO={s.from!.toISOString()} toISO={s.to!.toISOString()} fees={fees}
            seasons={ctx.seasons.map((x) => ({ start_date: x.start_date, end_date: x.end_date, multiplier: x.multiplier }))} discounts={ctx.discounts.map((d) => ({ min_days: d.min_days, percent: d.percent }))}
            extras={extras.map((e) => ({ id: e.id, code: e.code, name: L(e, "name", lang), price: e.price, per: e.per, max_qty: e.max_qty }))} />
        </div>
      )}
    </div>
  );
}
