import Link from "next/link";
import { money, t, type Lang } from "@/lib/i18n";
import type { Car } from "@/lib/data";
import { CarVisual } from "./CarArt";

export function Specs({ car, lang }: { car: Car; lang: Lang }) {
  const items = [
    `${car.seats} ${t(lang, "seats")}`,
    t(lang, car.transmission as "manual"),
    t(lang, car.fuel as "petrol"),
    `${car.bags} ${t(lang, "bags")}`,
  ];
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-muted">
      {items.map((x) => <li key={x}>{x}</li>)}
    </ul>
  );
}

export function CarCard({ car, lang, href, price, priceLabel, cta, disabled }: {
  car: Car; lang: Lang; href: string; price: number; priceLabel: string; cta: string; disabled?: string;
}) {
  return (
    <article className={"group relative flex flex-col rounded-2xl bg-card p-5 ring-1 ring-line transition hover:ring-cobalt/40 " + (disabled ? "opacity-60" : "")}>
      <p className="text-[12px] font-[700] uppercase tracking-[0.08em] text-cobalt">{t(lang, ("cat_" + car.category) as "cat_suv")}</p>
      <h3 className="mt-1 text-[20px] font-[800] tracking-[-0.02em]">{car.make} {car.model} <span className="text-[14px] font-[500] text-muted">{car.year}</span></h3>
      <div className="relative my-4 aspect-[320/112]">
        <CarVisual car={car} className="h-full w-full" />
      </div>
      <Specs car={car} lang={lang} />
      <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4">
        <div>
          <p className="text-[12px] text-muted">{priceLabel}</p>
          <p className="num text-[24px] font-[800] tracking-[-0.02em]">{money(lang, price)}</p>
        </div>
        {disabled ? (
          <span className="text-[13px] font-[600] text-muted">{disabled}</span>
        ) : (
          <Link href={href} className="btn h-11 px-5 after:absolute after:inset-0 after:content-['']">{cta}</Link>
        )}
      </div>
    </article>
  );
}
