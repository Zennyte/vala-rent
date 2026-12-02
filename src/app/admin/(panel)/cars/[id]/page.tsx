import Link from "next/link";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getALang } from "@/lib/alang";
import { a } from "@/lib/adict";
import type { Car } from "@/lib/data";
import { saveCar } from "@/lib/admin-actions";
import { Card, H1, Saved } from "@/components/admin-ui";
import { CarVisual } from "@/components/CarArt";
import { PhotoInput } from "@/components/PhotoInput";

export const metadata = { title: "Car" };
const BLANK: Car = { id: 0, slug: "", make: "", model: "", year: 2024, category: "compact", seats: 5, doors: 5, bags: 2, transmission: "manual", fuel: "petrol",
  daily_price: 35, deposit: 200, min_age: 21, image_url: null, desc_sq: "", desc_en: "", desc_de: "", active: true, sort: 50 };

export default async function EditCar({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin("owner");
  const l = await getALang();
  const { id } = await params;
  let car = BLANK;
  if (id !== "new") {
    const [c] = await sql<Car[]>`select * from cars where id = ${Number(id) || 0}`;
    if (!c) notFound();
    car = c;
  }
  const f = (name: keyof Car, label: string, type = "text", extra: Record<string, unknown> = {}) => (
    <label className="field">{label}<input name={name} type={type} defaultValue={String(car[name] ?? "")} className="input" {...extra} /></label>
  );
  const sel = (name: keyof Car, label: string, opts: [string, string][]) => (
    <label className="field">{label}<select name={name} defaultValue={String(car[name])} className="input">{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
  );
  return (
    <>
      <p className="mb-2 text-[14px]"><Link href="/admin/cars" className="text-cobalt">{a(l, "prev")}</Link></p>
      <H1>{car.id ? `${car.make} ${car.model}` : a(l, "new_car")}</H1>
      <Saved show={!!(await searchParams).saved} l={l} />
      <form action={saveCar} className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <input type="hidden" name="id" value={car.id || ""} />
        <Card className="grid gap-4 sm:grid-cols-3">
          {f("make", a(l, "make"), "text", { required: true })}
          {f("model", a(l, "model"), "text", { required: true })}
          {f("year", a(l, "year"), "number", { min: 1990, max: 2100 })}
          {sel("category", a(l, "category"), [["economy", "Economy"], ["compact", "Compact"], ["suv", "SUV"], ["van", "Van / 7"], ["premium", "Premium"]])}
          {sel("transmission", a(l, "gearbox"), [["manual", "Manual"], ["automatic", "Automatic"]])}
          {sel("fuel", a(l, "fuel"), [["petrol", "Petrol"], ["diesel", "Diesel"], ["hybrid", "Hybrid"], ["electric", "Electric"]])}
          {f("seats", a(l, "seats"), "number", { min: 2, max: 9 })}
          {f("doors", a(l, "doors"), "number", { min: 2, max: 5 })}
          {f("bags", a(l, "bags"), "number", { min: 0, max: 8 })}
          {f("daily_price", a(l, "daily"), "number", { min: 1, step: "0.5", required: true })}
          {f("deposit", a(l, "deposit") + " (€)", "number", { min: 0, step: "10" })}
          {f("min_age", a(l, "min_age"), "number", { min: 18, max: 30 })}
          <label className="field sm:col-span-3">{a(l, "desc")} · SQ<input name="desc_sq" defaultValue={car.desc_sq} className="input" maxLength={300} /></label>
          <label className="field sm:col-span-3">{a(l, "desc")} · EN<input name="desc_en" defaultValue={car.desc_en} className="input" maxLength={300} /></label>
          <label className="field sm:col-span-3">{a(l, "desc")} · DE<input name="desc_de" defaultValue={car.desc_de} className="input" maxLength={300} /></label>
          {f("sort", a(l, "order"), "number")}
          <label className="flex items-center gap-2 self-end pb-3 text-[14px] font-[600] sm:col-span-2"><input type="checkbox" name="active" defaultChecked={car.active} className="size-5 accent-[#2443A6]" />{a(l, "active")}</label>
        </Card>
        <Card className="grid content-start gap-4">
          <p className="text-[13px] font-[600] text-muted">{a(l, "photo")}</p>
          <div className="aspect-[320/112] rounded-xl bg-paper"><CarVisual car={car} className="h-full w-full" /></div>
          <PhotoInput hint={a(l, "photo_hint")} />
          {car.image_url && <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" name="remove_photo" className="size-4" />{a(l, "remove_photo")}</label>}
          <button className="btn">{a(l, "save")}</button>
        </Card>
      </form>
    </>
  );
}
