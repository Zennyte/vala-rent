import "server-only";
import { sql } from "./db";
import type { Lang } from "./i18n";
import { quote, type Discount, type Extra, type Season } from "./pricing";

export type Car = {
  id: number; slug: string; make: string; model: string; year: number; category: string;
  seats: number; doors: number; bags: number; transmission: string; fuel: string;
  daily_price: number; deposit: number; min_age: number; image_url: string | null;
  desc_sq: string; desc_en: string; desc_de: string; active: boolean; sort: number;
};
export type Location = { id: number; slug: string; name_sq: string; name_en: string; name_de: string; address: string; fee: number; active: boolean; sort: number };
export type ExtraRow = Extra & { name_sq: string; name_en: string; name_de: string; active: boolean; sort: number };

export const L = <T extends Record<string, unknown>>(row: T, field: string, lang: Lang) =>
  String((row as Record<string, unknown>)[field + "_" + lang] ?? (row as Record<string, unknown>)[field + "_en"] ?? "");

export async function getContent(lang: Lang) {
  const rows = await sql<{ key: string; sq: string; en: string; de: string }[]>`select key, sq, en, de from content`;
  const m: Record<string, string> = {};
  for (const r of rows) m[r.key] = r[lang] || r.en || r.sq;
  return (k: string) => m[k] ?? "";
}

export async function getSettings() {
  const rows = await sql<{ key: string; value: Record<string, unknown> }[]>`select key, value from settings`;
  const s = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    company: (s.company || {}) as { name: string; city: string; email: string; phone: string; hours: string },
    booking: { bufferHours: 2, minDays: 1, maxDays: 60, leadHours: 3, ...(s.booking || {}) } as { bufferHours: number; minDays: number; maxDays: number; leadHours: number },
  };
}

export const getCars = (all = false) =>
  all ? sql<Car[]>`select * from cars order by sort, id` : sql<Car[]>`select * from cars where active order by sort, id`;
export const getCar = async (slug: string) => (await sql<Car[]>`select * from cars where slug = ${slug} and active`)[0];
export const getLocations = (all = false) =>
  all ? sql<Location[]>`select * from locations order by sort, id` : sql<Location[]>`select * from locations where active order by sort, id`;
export const getExtras = (all = false) =>
  all ? sql<ExtraRow[]>`select * from extras order by sort, id` : sql<ExtraRow[]>`select * from extras where active order by sort, id`;
export const getSeasons = () => sql<(Season & { id: number; name: string })[]>`select * from seasons order by start_date`;
export const getDiscounts = () => sql<Discount[]>`select * from duration_discounts order by min_days`;

/** ids of cars that are busy (booked, held or blocked) at any moment of [from, to + buffer) */
export async function busyCarIds(from: Date, to: Date, bufferHours: number) {
  const end = new Date(to.getTime() + bufferHours * 3600000);
  const rows = await sql<{ car_id: number }[]>`
    select distinct car_id from bookings
    where status in ('pending','confirmed','picked_up','blocked')
      and period && tstzrange(${from.toISOString()}::timestamptz, ${end.toISOString()}::timestamptz, '[)')`;
  return new Set(rows.map((r) => r.car_id));
}

export async function pricingContext() {
  const [seasons, discounts] = await Promise.all([getSeasons(), getDiscounts()]);
  return { seasons, discounts };
}

export function quoteFor(car: Car, from: Date, to: Date, ctx: { seasons: Season[]; discounts: Discount[] }, extras: { extra: Extra; qty: number }[] = [], locationFees = 0) {
  return quote({ dailyPrice: car.daily_price, pickupAt: from, returnAt: to, seasons: ctx.seasons, discounts: ctx.discounts, extras, locationFees });
}
