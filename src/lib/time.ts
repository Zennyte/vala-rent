// All times are Kosovo local time (Europe/Belgrade zone, same rules as Prishtina).
export const TZ = "Europe/Belgrade";

function offsetMinutes(at: Date) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TZ, timeZoneName: "longOffset" }).formatToParts(at);
  const v = parts.find((p) => p.type === "timeZoneName")?.value || "GMT+01:00"; // "GMT+02:00"
  const m = v.match(/GMT([+-])(\d{2}):?(\d{2})?/);
  if (!m) return 60;
  return (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0));
}

/** "2027-03-01" + "10:00" in Kosovo -> Date (UTC instant) */
export function kosovoTime(date: string, time: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const guess = new Date(date + "T" + time + ":00Z");
  if (isNaN(guess.getTime())) return null;
  const off = offsetMinutes(guess);
  const d = new Date(guess.getTime() - off * 60000);
  // re-check across a DST switch
  const off2 = offsetMinutes(d);
  return off2 === off ? d : new Date(guess.getTime() - off2 * 60000);
}

export function fmtDateTime(d: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, { timeZone: TZ, weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d);
}
export function fmtDate(d: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, { timeZone: TZ, day: "numeric", month: "short" }).format(d);
}
/** today in Kosovo as yyyy-mm-dd, plus n days */
export function kosovoDay(plusDays = 0) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(Date.now() + plusDays * 86400000));
}
export const TIMES = Array.from({ length: 25 }, (_, i) => {
  const h = 8 + Math.floor(i / 2);
  return String(h).padStart(2, "0") + ":" + (i % 2 ? "30" : "00");
}); // 08:00 .. 20:00
