"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sql } from "./db";
import { a, type ALang } from "./adict";
import { adminCount, checkPassword, endSession, hashPassword, log, requireAdmin, startSession } from "./auth";
import { kosovoTime } from "./time";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const num = (fd: FormData, k: string) => Number(String(fd.get(k) ?? "").replace(",", "."));
async function alang(): Promise<ALang> { return (await cookies()).get("admin_lang")?.value === "en" ? "en" : "sq"; }
const done = (path: string) => { revalidatePath("/", "layout"); redirect(path + (path.includes("?") ? "&" : "?") + "saved=1"); };

export async function setAdminLang(fd: FormData) {
  (await cookies()).set("admin_lang", str(fd, "l") === "en" ? "en" : "sq", { path: "/", maxAge: 31536000, sameSite: "lax" });
  redirect(str(fd, "back") || "/admin");
}

// ---------- login ----------
export async function login(_p: { error?: string } | null, fd: FormData) {
  const l = await alang();
  const email = str(fd, "email").toLowerCase(), pw = String(fd.get("password") || "");
  const [{ n }] = await sql<{ n: number }[]>`select count(*)::int n from login_attempts where email = ${email} and at > now() - interval '15 minutes'`;
  if (n >= 5) return { error: a(l, "too_many") };
  const [adm] = await sql<{ id: number; password_hash: string }[]>`select id, password_hash from admins where lower(email) = ${email}`;
  if (!adm || !checkPassword(pw, adm.password_hash)) {
    await sql`insert into login_attempts (email) values (${email})`;
    return { error: a(l, "bad_login") };
  }
  await sql`delete from login_attempts where email = ${email}`;
  await startSession(adm.id);
  await log(adm.id, "login");
  redirect("/admin");
}
export async function setupOwner(_p: { error?: string } | null, fd: FormData) {
  const l = await alang();
  if ((await adminCount()) > 0) redirect("/admin/login");
  const email = str(fd, "email").toLowerCase(), name = str(fd, "name"), pw = String(fd.get("password") || "");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: a(l, "bad_login") };
  if (pw.length < 10) return { error: a(l, "err_short") };
  const [adm] = await sql<{ id: number }[]>`insert into admins (email, name, password_hash, role) values (${email}, ${name}, ${hashPassword(pw)}, 'owner') returning id`;
  await startSession(adm.id);
  redirect("/admin");
}
export async function logout() { await endSession(); redirect("/admin/login"); }

// ---------- bookings ----------
const NEXT: Record<string, string[]> = {
  confirm: ["pending"], picked_up: ["pending", "confirmed"], returned: ["picked_up"], cancel: ["pending", "confirmed"], no_show: ["pending", "confirmed"],
};
const TO: Record<string, string> = { confirm: "confirmed", picked_up: "picked_up", returned: "returned", cancel: "cancelled", no_show: "no_show" };
export async function setBookingStatus(fd: FormData) {
  const me = await requireAdmin();
  const id = str(fd, "id"), act = str(fd, "act");
  if (!TO[act]) return;
  await sql`update bookings set status = ${TO[act]}::booking_status, updated_at = now() where id = ${id} and status::text = any(${NEXT[act]})`;
  await log(me.id, "booking." + act, id);
  done("/admin/bookings/" + id);
}
export async function saveBookingNote(fd: FormData) {
  const me = await requireAdmin();
  const id = str(fd, "id");
  await sql`update bookings set admin_note = ${str(fd, "admin_note").slice(0, 2000)}, updated_at = now() where id = ${id}`;
  await log(me.id, "booking.note", id);
  done("/admin/bookings/" + id);
}
export async function blockCar(_p: { error?: string } | null, fd: FormData) {
  const me = await requireAdmin();
  const l = await alang();
  const car = num(fd, "car_id");
  const from = kosovoTime(str(fd, "from"), "00:00"), to = kosovoTime(str(fd, "to"), "23:59");
  if (!from || !to || to <= from) return { error: a(l, "err_overlap") };
  const ref = "BL-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  try {
    await sql`insert into bookings (ref, manage_token, car_id, pickup_at, return_at, period, status, notes)
              values (${ref}, 'block', ${car}, ${from.toISOString()}, ${to.toISOString()}, tstzrange(${from.toISOString()}::timestamptz, ${to.toISOString()}::timestamptz, '[)'), 'blocked', ${str(fd, "reason").slice(0, 200)})`;
  } catch (e) {
    if ((e as { code?: string }).code === "23P01") return { error: a(l, "err_overlap") };
    throw e;
  }
  await log(me.id, "car.block", String(car));
  done(str(fd, "back") || "/admin/calendar");
  return null;
}
export async function unblock(fd: FormData) {
  const me = await requireAdmin();
  await sql`delete from bookings where id = ${str(fd, "id")} and status = 'blocked'`;
  await log(me.id, "car.unblock", str(fd, "id"));
  done(str(fd, "back") || "/admin/calendar");
}

// ---------- cars ----------
const CATS = ["economy", "compact", "suv", "van", "premium"], GEARS = ["manual", "automatic"], FUELS = ["petrol", "diesel", "hybrid", "electric"];
async function storeImage(file: File) {
  if (!file || file.size === 0) return null;
  if (!/^image\/(webp|jpeg|png)$/.test(file.type) || file.size > 1_500_000) return null;
  const buf = Buffer.from(await file.arrayBuffer());
  const [img] = await sql<{ id: string }[]>`insert into images (mime, data) values (${file.type}, ${buf}) returning id`;
  return "/img/" + img.id;
}
export async function saveCar(fd: FormData) {
  const me = await requireAdmin("owner");
  const id = num(fd, "id") || 0;
  const make = str(fd, "make").slice(0, 40), model = str(fd, "model").slice(0, 40);
  const slugBase = (make + "-" + model).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const v = {
    make, model, year: Math.round(num(fd, "year")) || 2024,
    category: CATS.includes(str(fd, "category")) ? str(fd, "category") : "compact",
    seats: Math.round(num(fd, "seats")) || 5, doors: Math.round(num(fd, "doors")) || 5, bags: Math.round(num(fd, "bags")) || 2,
    transmission: GEARS.includes(str(fd, "transmission")) ? str(fd, "transmission") : "manual",
    fuel: FUELS.includes(str(fd, "fuel")) ? str(fd, "fuel") : "petrol",
    daily_price: Math.max(1, num(fd, "daily_price") || 30), deposit: Math.max(0, num(fd, "deposit") || 0), min_age: Math.round(num(fd, "min_age")) || 21,
    sort: Math.round(num(fd, "sort")) || 0, active: fd.get("active") === "on",
    desc_sq: str(fd, "desc_sq").slice(0, 300), desc_en: str(fd, "desc_en").slice(0, 300), desc_de: str(fd, "desc_de").slice(0, 300),
  };
  const photo = await storeImage(fd.get("photo") as File);
  const removePhoto = fd.get("remove_photo") === "on";
  let carId = id;
  if (id) {
    await sql`update cars set ${sql(v)} where id = ${id}`;
    if (photo) await sql`update cars set image_url = ${photo} where id = ${id}`;
    else if (removePhoto) await sql`update cars set image_url = null where id = ${id}`;
  } else {
    let slug = slugBase || "car";
    const [{ n }] = await sql<{ n: number }[]>`select count(*)::int n from cars where slug like ${slug + "%"}`;
    if (n) slug += "-" + (n + 1);
    const [c] = await sql<{ id: number }[]>`insert into cars ${sql({ ...v, slug, image_url: photo })} returning id`;
    carId = c.id;
  }
  await log(me.id, id ? "car.update" : "car.create", String(carId));
  done("/admin/cars/" + carId);
}

// ---------- prices ----------
export async function savePrices(fd: FormData) {
  const me = await requireAdmin("owner");
  const kind = str(fd, "kind");
  if (kind === "season") {
    const id = num(fd, "id");
    if (fd.get("delete")) await sql`delete from seasons where id = ${id}`;
    else {
      const row = { name: str(fd, "name").slice(0, 60) || "—", start_date: str(fd, "start_date"), end_date: str(fd, "end_date"), multiplier: Math.min(5, Math.max(0.3, num(fd, "multiplier") || 1)) };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(row.start_date) || !/^\d{4}-\d{2}-\d{2}$/.test(row.end_date) || row.end_date < row.start_date) return done("/admin/prices");
      if (id) await sql`update seasons set ${sql(row)} where id = ${id}`; else await sql`insert into seasons ${sql(row)}`;
    }
  } else if (kind === "discount") {
    const md = Math.round(num(fd, "min_days"));
    if (fd.get("delete")) await sql`delete from duration_discounts where min_days = ${md}`;
    else if (md > 1) await sql`insert into duration_discounts (min_days, percent) values (${md}, ${Math.min(80, Math.max(1, num(fd, "percent")))})
                               on conflict (min_days) do update set percent = excluded.percent`;
  } else if (kind === "extra") {
    const row = { name_sq: str(fd, "name_sq"), name_en: str(fd, "name_en"), name_de: str(fd, "name_de"), price: Math.max(0, num(fd, "price")),
      per: str(fd, "per") === "rental" ? "rental" : "day", max_qty: Math.max(1, Math.round(num(fd, "max_qty")) || 1), active: fd.get("active") === "on" };
    const id = num(fd, "id");
    if (id) await sql`update extras set ${sql(row)} where id = ${id}`;
    else if (row.name_sq) await sql`insert into extras ${sql({ ...row, code: "x" + Date.now().toString(36), sort: 99 })}`;
  } else if (kind === "location") {
    const row = { name_sq: str(fd, "name_sq"), name_en: str(fd, "name_en"), name_de: str(fd, "name_de"), address: str(fd, "address"), fee: Math.max(0, num(fd, "fee")), active: fd.get("active") === "on" };
    const id = num(fd, "id");
    if (id) await sql`update locations set ${sql(row)} where id = ${id}`;
    else if (row.name_sq) await sql`insert into locations ${sql({ ...row, slug: row.name_en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "place-" + Date.now(), sort: 99 })}`;
  }
  await log(me.id, "prices." + kind);
  done("/admin/prices");
}

// ---------- texts & settings ----------
export async function saveTexts(fd: FormData) {
  const me = await requireAdmin("owner");
  const keys = String(fd.get("keys") || "").split(",").filter(Boolean);
  for (const k of keys)
    await sql`update content set sq = ${str(fd, k + "__sq")}, en = ${str(fd, k + "__en")}, de = ${str(fd, k + "__de")}, updated_at = now() where key = ${k}`;
  await log(me.id, "texts.update", String(keys.length));
  done("/admin/texts");
}
export async function saveSettings(fd: FormData) {
  const me = await requireAdmin("owner");
  const company = { name: str(fd, "name") || "Vala Rent a Car", city: str(fd, "city"), email: str(fd, "email"), phone: str(fd, "phone"), hours: str(fd, "hours") };
  const booking = { bufferHours: Math.max(0, Math.min(48, num(fd, "bufferHours"))), leadHours: Math.max(0, Math.min(168, num(fd, "leadHours"))), maxDays: Math.max(1, Math.min(365, num(fd, "maxDays"))), minDays: 1 };
  await sql`insert into settings (key, value) values ('company', ${sql.json(company)}) on conflict (key) do update set value = excluded.value`;
  await sql`insert into settings (key, value) values ('booking', ${sql.json(booking)}) on conflict (key) do update set value = excluded.value`;
  await log(me.id, "settings.update");
  done("/admin/settings");
}
export async function changePassword(_p: { error?: string; ok?: boolean } | null, fd: FormData) {
  const me = await requireAdmin();
  const l = await alang();
  const pw = String(fd.get("password") || "");
  if (pw.length < 10) return { error: a(l, "err_short") };
  await sql`update admins set password_hash = ${hashPassword(pw)} where id = ${me.id}`;
  await log(me.id, "account.password");
  return { ok: true };
}
export async function addStaff(_p: { error?: string; ok?: boolean } | null, fd: FormData) {
  const me = await requireAdmin("owner");
  const l = await alang();
  const email = str(fd, "email").toLowerCase(), pw = String(fd.get("password") || "");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: a(l, "bad_login") };
  if (pw.length < 10) return { error: a(l, "err_short") };
  await sql`insert into admins (email, name, password_hash, role) values (${email}, ${str(fd, "name")}, ${hashPassword(pw)}, 'staff') on conflict (email) do nothing`;
  await log(me.id, "staff.add", email);
  return { ok: true };
}
