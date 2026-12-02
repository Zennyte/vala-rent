// Prices are computed in one place, on the server, and stored on the booking at the moment it is made.
export type Season = { start_date: string; end_date: string; multiplier: number };
export type Discount = { min_days: number; percent: number };
export type Extra = { id: number; code: string; price: number; per: "day" | "rental"; max_qty: number };
export type QuoteInput = {
  dailyPrice: number;
  pickupAt: Date;
  returnAt: Date;
  seasons: Season[];
  discounts: Discount[];
  extras: { extra: Extra; qty: number }[];
  locationFees: number;
};
export type Quote = {
  days: number;
  base: number;           // daily price x days, with season multipliers applied day by day
  discountPercent: number;
  discount: number;
  extrasTotal: number;
  extraLines: { id: number; code: string; qty: number; unit: number; total: number }[];
  locationFees: number;
  total: number;
};

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Rental days: every started 24 h counts, with a 59-minute grace period. Minimum 1. */
export function rentalDays(pickupAt: Date, returnAt: Date) {
  const mins = (returnAt.getTime() - pickupAt.getTime()) / 60000;
  return Math.max(1, Math.ceil((mins - 59) / 1440));
}

function dayKey(d: Date) {
  // calendar day in Kosovo time
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Belgrade" }).format(d);
}

export function quote(q: QuoteInput): Quote {
  const days = rentalDays(q.pickupAt, q.returnAt);
  let base = 0;
  for (let i = 0; i < days; i++) {
    const k = dayKey(new Date(q.pickupAt.getTime() + i * 86400000));
    const s = q.seasons.find((s) => k >= s.start_date && k <= s.end_date);
    base += q.dailyPrice * (s ? s.multiplier : 1);
  }
  base = r2(base);
  const d = [...q.discounts].sort((a, b) => b.min_days - a.min_days).find((d) => days >= d.min_days);
  const discountPercent = d ? d.percent : 0;
  const discount = r2((base * discountPercent) / 100);
  const extraLines = q.extras
    .filter((e) => e.qty > 0)
    .map(({ extra, qty }) => {
      const n = Math.min(qty, extra.max_qty);
      const unit = extra.per === "day" ? extra.price * days : extra.price;
      return { id: extra.id, code: extra.code, qty: n, unit: r2(unit), total: r2(unit * n) };
    });
  const extrasTotal = r2(extraLines.reduce((s, l) => s + l.total, 0));
  const total = r2(base - discount + extrasTotal + q.locationFees);
  return { days, base, discountPercent, discount, extrasTotal, extraLines, locationFees: q.locationFees, total };
}
