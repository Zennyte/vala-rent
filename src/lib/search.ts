import { kosovoDay, kosovoTime } from "./time";
import type { Key } from "./i18n";

export type Search = {
  pl: string; rl: string; pd: string; pt: string; rd: string; rt: string;
  from: Date | null; to: Date | null; error: Key | null;
};
type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined, d = "") => (Array.isArray(v) ? v[0] : v) ?? d;

/** Read the search (place, dates, times) from the URL so every step can be shared and reloaded. */
export function parseSearch(sp: SP, opts = { leadHours: 3, maxDays: 60 }): Search {
  const pl = one(sp.pl, "prishtina-airport");
  const rl = one(sp.rl) || pl;
  const pd = one(sp.pd, kosovoDay(1)), pt = one(sp.pt, "10:00");
  const rd = one(sp.rd, kosovoDay(4)), rt = one(sp.rt, "10:00");
  const from = kosovoTime(pd, pt), to = kosovoTime(rd, rt);
  let error: Key | null = null;
  if (!from || !to || to <= from) error = "err_dates";
  else if (from.getTime() < Date.now() + opts.leadHours * 3600000) error = "err_lead";
  else if ((to.getTime() - from.getTime()) / 86400000 > opts.maxDays) error = "err_dates";
  return { pl, rl, pd, pt, rd, rt, from, to, error };
}
export const searchQuery = (s: Pick<Search, "pl" | "rl" | "pd" | "pt" | "rd" | "rt">) =>
  new URLSearchParams({ pl: s.pl, rl: s.rl, pd: s.pd, pt: s.pt, rd: s.rd, rt: s.rt }).toString();
