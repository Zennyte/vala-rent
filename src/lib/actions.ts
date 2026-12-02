"use server";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sql } from "./db";
import { getCar, getExtras, getLocations, getSettings, pricingContext, quoteFor } from "./data";
import { isLang, t, type Key, type Lang } from "./i18n";
import { parseSearch } from "./search";
import { notifyNewBooking } from "./notify";

export type BookState = { error?: string; fields?: Record<string, string>; values?: Record<string, string> } | null;

const ALPH = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const newRef = () => "VA-" + Array.from(randomBytes(5), (b) => ALPH[b % ALPH.length]).join("");
const newToken = () => randomBytes(18).toString("base64url");

const Driver = z.object({
  first_name: z.string().trim().min(1).max(60),
  last_name: z.string().trim().min(1).max(60),
  email: z.string().trim().toLowerCase().email().max(120),
  phone: z.string().trim().min(6).max(30).regex(/^[+0-9 ()-]+$/),
  country: z.string().trim().min(2).max(60),
  birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  flight_no: z.string().trim().max(12).optional().default(""),
  notes: z.string().trim().max(500).optional().default(""),
  terms: z.literal("on"),
});

function ageAt(birth: string, at: Date) {
  const b = new Date(birth + "T00:00:00Z");
  let a = at.getUTCFullYear() - b.getUTCFullYear();
  const m = at.getUTCMonth() - b.getUTCMonth();
  if (m < 0 || (m === 0 && at.getUTCDate() < b.getUTCDate())) a--;
  return a;
}

export async function createBooking(_prev: BookState, fd: FormData): Promise<BookState> {
  const lang: Lang = isLang(String(fd.get("lang"))) ? (String(fd.get("lang")) as Lang) : "sq";
  // React resets the form after an action, so failed submissions send the typed values back
  const values = Object.fromEntries(["first_name", "last_name", "email", "phone", "country", "birth_date", "flight_no", "notes", "terms"].map((k) => [k, String(fd.get(k) ?? "")]));
  const fail = (error: string, fields?: Record<string, string>): BookState => ({ error, fields, values });
  if (fd.get("website")) return fail(t(lang, "err_form")); // honeypot: bots fill every field
  const settings = await getSettings();
  const sp = Object.fromEntries(["pl", "rl", "pd", "pt", "rd", "rt"].map((k) => [k, String(fd.get(k) || "")]));
  const s = parseSearch(sp, settings.booking);
  if (s.error || !s.from || !s.to) return fail(t(lang, (s.error || "err_dates") as Key));

  const car = await getCar(String(fd.get("car") || ""));
  if (!car) return fail(t(lang, "err_taken"));

  const parsed = Driver.safeParse(values);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] = i.path[0] === "email" ? t(lang, "invalid_email") : t(lang, "required");
    return fail(t(lang, "err_form"), fields);
  }
  const d = parsed.data;
  if (ageAt(d.birth_date, s.from) < car.min_age) return fail(t(lang, "err_age", { age: car.min_age }), { birth_date: t(lang, "err_age", { age: car.min_age }) });

  const [locs, extras, ctx] = await Promise.all([getLocations(), getExtras(), pricingContext()]);
  const pl = locs.find((l) => l.slug === s.pl), rl = locs.find((l) => l.slug === s.rl);
  if (!pl || !rl) return fail(t(lang, "err_form"));
  const fees = Number(pl.fee) + (rl.id !== pl.id ? Number(rl.fee) : 0);
  const chosen = extras.map((e) => ({ extra: e, qty: Math.max(0, Math.min(e.max_qty, Number(fd.get("extra_" + e.id)) || 0)) })).filter((x) => x.qty > 0);
  const q = quoteFor(car, s.from, s.to, ctx, chosen, fees);

  const ref = newRef(), token = newToken();
  const end = new Date(s.to.getTime() + settings.booking.bufferHours * 3600000);
  try {
    await sql.begin(async (tx) => {
      const [b] = await tx<{ id: string }[]>`
        insert into bookings (ref, manage_token, car_id, pickup_loc, return_loc, pickup_at, return_at, period, status,
          first_name, last_name, email, phone, country, birth_date, flight_no, notes, lang,
          days, base_total, extras_total, discount_total, location_fees, total, deposit)
        values (${ref}, ${token}, ${car.id}, ${pl.id}, ${rl.id}, ${s.from!.toISOString()}, ${s.to!.toISOString()},
          tstzrange(${s.from!.toISOString()}::timestamptz, ${end.toISOString()}::timestamptz, '[)'), 'pending',
          ${d.first_name}, ${d.last_name}, ${d.email}, ${d.phone}, ${d.country}, ${d.birth_date}, ${d.flight_no}, ${d.notes}, ${lang},
          ${q.days}, ${q.base}, ${q.extrasTotal}, ${q.discount}, ${q.locationFees}, ${q.total}, ${car.deposit})
        returning id`;
      for (const l of q.extraLines)
        await tx`insert into booking_extras (booking_id, extra_id, qty, unit_price, line_total) values (${b.id}, ${l.id}, ${l.qty}, ${l.unit}, ${l.total})`;
    });
  } catch (e) {
    if ((e as { code?: string }).code === "23P01") return fail(t(lang, "err_taken")); // someone else got the car first
    throw e;
  }
  await notifyNewBooking(ref).catch(() => {});
  redirect(`/${lang}/booking/${ref}?t=${token}&new=1`);
}

export async function cancelBooking(fd: FormData) {
  const ref = String(fd.get("ref") || ""), token = String(fd.get("t") || "");
  const lang = isLang(String(fd.get("lang"))) ? String(fd.get("lang")) : "sq";
  await sql`update bookings set status = 'cancelled', updated_at = now()
            where ref = ${ref} and manage_token = ${token} and status in ('pending','confirmed')
              and pickup_at > now() + interval '24 hours'`;
  redirect(`/${lang}/booking/${ref}?t=${token}`);
}

export async function findBooking(_prev: { error?: string } | null, fd: FormData) {
  const lang: Lang = isLang(String(fd.get("lang"))) ? (String(fd.get("lang")) as Lang) : "sq";
  const ref = String(fd.get("ref") || "").trim().toUpperCase();
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const [b] = await sql<{ manage_token: string }[]>`select manage_token from bookings where ref = ${ref} and lower(email) = ${email} and status <> 'blocked'`;
  if (!b) return { error: t(lang, "not_found") };
  redirect(`/${lang}/booking/${ref}?t=${b.manage_token}`);
}
