"use client";
import { useActionState } from "react";
import { blockCar } from "@/lib/admin-actions";
import { a, type ALang } from "@/lib/adict";
export function BlockForm({ l, cars }: { l: ALang; cars: { id: number; name: string }[] }) {
  const [s, act, pending] = useActionState(blockCar, null);
  return (
    <form action={act} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="back" value="/admin/calendar" />
      <label className="field sm:col-span-2">{a(l, "car")}<select name="car_id" className="input">{cars.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label className="field">{a(l, "from")}<input type="date" name="from" required className="input" /></label>
      <label className="field">{a(l, "to")}<input type="date" name="to" required className="input" /></label>
      <label className="field sm:col-span-2">{a(l, "reason")}<input name="reason" className="input" maxLength={200} /></label>
      {s?.error && <p role="alert" className="text-[14px] font-[600] text-bad sm:col-span-2">{s.error}</p>}
      <button className="btn justify-self-start" disabled={pending}>{a(l, "block")}</button>
    </form>
  );
}
