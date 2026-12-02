import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { money, t } from "@/lib/i18n";
import { getCars, getContent, getLocations, L } from "@/lib/data";
import { kosovoDay } from "@/lib/time";
import { SearchForm } from "@/components/SearchForm";
import { CarCard } from "@/components/CarCard";
import { CarArt } from "@/components/CarArt";
import { searchQuery } from "@/lib/search";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const [c, cars, locs] = await Promise.all([getContent(lang), getCars(), getLocations()]);
  const initial = { pl: "prishtina-airport", rl: "prishtina-airport", pd: kosovoDay(1), pt: "10:00", rd: kosovoDay(4), rt: "10:00" };
  const q = searchQuery(initial);
  const show = ["economy", "compact", "suv", "van", "premium"];
  return (
    <>
      {/* hero: the booking search is the first thing, on a night-road band */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-0 pt-12 md:grid-cols-[1fr_1.05fr] md:pt-20">
          <div className="md:pt-6">
            <h1 className="text-[clamp(2.4rem,6vw,4.4rem)] font-[800] leading-[0.98] tracking-[-0.045em]">{c("hero.title")}</h1>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/75">{c("hero.sub")}</p>
            <p className="mt-6 text-[14px] text-white/60">
              {t(lang, "from")} <span className="num text-[20px] font-[800] text-brass">{money(lang, Math.min(...cars.map((x) => x.daily_price)))}</span> {t(lang, "per_day")}
            </p>
          </div>
          <div className="text-ink md:pt-2">
            <SearchForm lang={lang} initial={initial} minDate={kosovoDay(0)} locations={locs.map((l) => ({ slug: l.slug, name: L(l, "name", lang), fee: l.fee }))} />
          </div>
        </div>
        {/* the fleet drives in along the road line */}
        <div className="mx-auto mt-12 max-w-6xl px-4" aria-hidden="true">
          <div className="flex items-end justify-between gap-2 overflow-hidden">
            {show.map((cat, i) => (
              <CarArt key={cat} category={cat} seed={[0, 3, 4, 7, 1][i]} className={"drive-in w-[38%] shrink-0 sm:w-[19%] " + (i > 1 ? "hidden sm:block" : "")} />
            ))}
          </div>
        </div>
        <div className="road" />
        <div className="h-10" />
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="border-l-2 border-brass pl-5">
            <h2 className="text-[18px] font-[800] tracking-[-0.01em]">{c(`usp.${i}.title`)}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{c(`usp.${i}.text`)}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4" aria-labelledby="fleetT">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="fleetT" className="text-[clamp(1.8rem,3.5vw,2.6rem)] font-[800] tracking-[-0.035em]">{c("fleet.title")}</h2>
            <p className="mt-1 text-muted">{c("fleet.sub")}</p>
          </div>
          <Link href={`/${lang}/cars`} className="btn btn-ghost h-11">{t(lang, "nav_fleet")} →</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cars.slice(0, 6).map((car) => (
            <CarCard key={car.id} car={car} lang={lang} href={`/${lang}/book/${car.slug}?${q}`} price={car.daily_price} priceLabel={t(lang, "from") + " " + t(lang, "per_day").replace("/", "").trim()} cta={t(lang, "book_now")} />
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
        <h2 className="text-[clamp(1.8rem,3.5vw,2.6rem)] font-[800] tracking-[-0.035em]">{c("how.title")}</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <li key={i} className="rounded-2xl bg-card p-5 ring-1 ring-line">
              <span className="num grid size-9 place-items-center rounded-full bg-ink text-[15px] font-[800] text-brass">{i}</span>
              <p className="mt-4 text-[16px] font-[600] leading-snug">{c(`how.${i}`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4">
        <h2 className="text-[clamp(1.8rem,3.5vw,2.6rem)] font-[800] tracking-[-0.035em]">{c("faq.title")}</h2>
        <div className="mt-6 divide-y divide-line rounded-2xl bg-card ring-1 ring-line">
          {[1, 2, 3, 4].map((i) => (
            <details key={i} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-[700]">
                {c(`faq.${i}.q`)}<span className="text-cobalt transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 leading-relaxed text-muted">{c(`faq.${i}.a`)}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
