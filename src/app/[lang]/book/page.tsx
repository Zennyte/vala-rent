import type { Metadata } from "next";
import { t, type Lang } from "@/lib/i18n";
import { busyCarIds, getCars, getLocations, getSettings, L, pricingContext, quoteFor } from "@/lib/data";
import { parseSearch, searchQuery } from "@/lib/search";
import { fmtDateTime, kosovoDay } from "@/lib/time";
import { LOCALE } from "@/lib/i18n";
import { SearchForm } from "@/components/SearchForm";
import { CarCard } from "@/components/CarCard";
import { Steps } from "@/components/Steps";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return { title: t((await params).lang as Lang, "results_title") };
}

export default async function Results({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const lang = (await params).lang as Lang;
  const settings = await getSettings();
  const s = parseSearch(await searchParams, settings.booking);
  const [cars, locs, ctx] = await Promise.all([getCars(), getLocations(), pricingContext()]);
  const pl = locs.find((l) => l.slug === s.pl), rl = locs.find((l) => l.slug === s.rl);
  const locsFor = locs.map((l) => ({ slug: l.slug, name: L(l, "name", lang), fee: l.fee }));
  const fees = (pl ? pl.fee : 0) + (rl && pl && rl.id !== pl.id ? rl.fee : 0);
  const busy = s.from && s.to && !s.error ? await busyCarIds(s.from, s.to, settings.booking.bufferHours) : new Set<number>();
  const q = searchQuery(s);
  const free = cars.filter((c) => !busy.has(c.id)), taken = cars.filter((c) => busy.has(c.id));
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <Steps lang={lang} at={s.error ? 1 : 2} />
      <div className="mt-6"><SearchForm lang={lang} compact initial={s} minDate={kosovoDay(0)} locations={locsFor} /></div>
      {s.error ? (
        <p role="alert" className="mt-6 rounded-xl bg-bad/10 px-4 py-3 font-[600] text-bad">{t(lang, s.error)}</p>
      ) : (
        <>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-2">
            <h1 className="text-[clamp(1.6rem,3vw,2.2rem)] font-[800] tracking-[-0.035em]">{t(lang, "results_title")} <span className="text-muted">({free.length})</span></h1>
            <p className="text-[14px] text-muted">{fmtDateTime(s.from!, LOCALE[lang])} → {fmtDateTime(s.to!, LOCALE[lang])}</p>
          </div>
          {free.length === 0 && <p className="mt-6 rounded-xl bg-card p-5 ring-1 ring-line">{t(lang, "results_none")}</p>}
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {free.map((car) => {
              const qt = quoteFor(car, s.from!, s.to!, ctx, [], fees);
              return <CarCard key={car.id} car={car} lang={lang} href={`/${lang}/book/${car.slug}?${q}`} price={qt.total} priceLabel={`${t(lang, "total_for")} ${qt.days} ${qt.days === 1 ? t(lang, "day") : t(lang, "days")}`} cta={t(lang, "choose")} />;
            })}
            {taken.map((car) => (
              <CarCard key={car.id} car={car} lang={lang} href="#" price={car.daily_price} priceLabel={t(lang, "from") + " " + t(lang, "per_day").replace("/", "").trim()} cta="" disabled={t(lang, "unavailable")} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
