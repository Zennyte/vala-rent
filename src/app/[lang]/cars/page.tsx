import Link from "next/link";
import type { Metadata } from "next";
import { t, type Lang } from "@/lib/i18n";
import { getCars, getContent } from "@/lib/data";
import { kosovoDay } from "@/lib/time";
import { searchQuery } from "@/lib/search";
import { CarCard } from "@/components/CarCard";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const c = await getContent((await params).lang as Lang);
  return { title: c("fleet.title") };
}
const CATS = ["all", "economy", "compact", "suv", "van", "premium"] as const;

export default async function Fleet({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ cat?: string; gear?: string }> }) {
  const lang = (await params).lang as Lang;
  const sp = await searchParams;
  const cat = CATS.includes(sp.cat as (typeof CATS)[number]) ? sp.cat! : "all";
  const gear = sp.gear === "automatic" || sp.gear === "manual" ? sp.gear : "";
  const [c, cars] = await Promise.all([getContent(lang), getCars()]);
  const list = cars.filter((x) => (cat === "all" || x.category === cat) && (!gear || x.transmission === gear));
  const q = searchQuery({ pl: "prishtina-airport", rl: "prishtina-airport", pd: kosovoDay(1), pt: "10:00", rd: kosovoDay(4), rt: "10:00" });
  const link = (o: { cat?: string; gear?: string }) => {
    const p = new URLSearchParams();
    const cc = o.cat ?? cat, gg = o.gear ?? gear;
    if (cc !== "all") p.set("cat", cc);
    if (gg) p.set("gear", gg);
    const s = p.toString();
    return `/${lang}/cars` + (s ? "?" + s : "");
  };
  const chip = (on: boolean) => "rounded-full px-4 py-2 text-[14px] font-[600] ring-1 " + (on ? "bg-ink text-white ring-ink" : "bg-card text-ink ring-line hover:ring-ink/40");
  return (
    <div className="mx-auto max-w-6xl px-4 pt-12">
      <h1 className="text-[clamp(2rem,4vw,3rem)] font-[800] tracking-[-0.04em]">{c("fleet.title")}</h1>
      <p className="mt-1 text-muted">{c("fleet.sub")}</p>
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Category">
        {CATS.map((k) => <Link key={k} href={link({ cat: k })} className={chip(cat === k)} aria-current={cat === k ? "true" : undefined}>{t(lang, ("cat_" + k) as "cat_all")}</Link>)}
        <span className="mx-1 hidden w-px bg-line sm:block" />
        {(["automatic", "manual"] as const).map((g) => <Link key={g} href={link({ gear: gear === g ? "" : g })} className={chip(gear === g)} aria-pressed={gear === g}>{t(lang, g)}</Link>)}
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((car) => (
          <CarCard key={car.id} car={car} lang={lang} href={`/${lang}/book/${car.slug}?${q}`} price={car.daily_price} priceLabel={t(lang, "from") + " " + t(lang, "per_day").replace("/", "").trim()} cta={t(lang, "book_now")} />
        ))}
      </div>
    </div>
  );
}
