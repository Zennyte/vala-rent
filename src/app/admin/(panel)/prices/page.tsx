import { requireAdmin } from "@/lib/auth";
import { getALang } from "@/lib/alang";
import { a } from "@/lib/adict";
import { getDiscounts, getExtras, getLocations, getSeasons } from "@/lib/data";
import { savePrices } from "@/lib/admin-actions";
import { Card, H1, Saved } from "@/components/admin-ui";

export const metadata = { title: "Prices" };
const row = "grid items-end gap-2 border-b border-line py-3 last:border-0";

export default async function Prices({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin("owner");
  const l = await getALang();
  const [seasons, discounts, extras, locs] = await Promise.all([getSeasons(), getDiscounts(), getExtras(true), getLocations(true)]);
  const H = ({ k }: { k: "kind" }) => <input type="hidden" name={k} />;
  void H;
  return (
    <>
      <H1>{a(l, "prices")}</H1>
      <Saved show={!!(await searchParams).saved} l={l} />
      <div className="grid gap-6 2xl:grid-cols-2">
        <Card>
          <h2 className="text-[17px] font-[800]">{a(l, "seasons")}</h2>
          {[...seasons, { id: 0, name: "", start_date: "", end_date: "", multiplier: 1.2 }].map((s) => (
            <form key={s.id} action={savePrices} className={row + " sm:grid-cols-[1.4fr_1fr_1fr_.8fr_auto_auto]"}>
              <input type="hidden" name="kind" value="season" /><input type="hidden" name="id" value={s.id || ""} />
              <label className="field">{a(l, "name")}<input name="name" defaultValue={s.name} className="input" required={!s.id ? false : true} /></label>
              <label className="field">{a(l, "from")}<input type="date" name="start_date" defaultValue={s.start_date} className="input" /></label>
              <label className="field">{a(l, "to")}<input type="date" name="end_date" defaultValue={s.end_date} className="input" /></label>
              <label className="field">{a(l, "multiplier")}<input type="number" name="multiplier" step="0.05" min="0.3" max="5" defaultValue={s.multiplier} className="input" /></label>
              <button className="btn h-[46px]">{s.id ? a(l, "save") : a(l, "add")}</button>
              {s.id ? <button name="delete" value="1" className="btn btn-ghost h-[46px] text-bad">{a(l, "delete")}</button> : <span />}
            </form>
          ))}
        </Card>
        <Card>
          <h2 className="text-[17px] font-[800]">{a(l, "discounts")}</h2>
          {[...discounts, { min_days: 0, percent: 5 }].map((d) => (
            <form key={d.min_days} action={savePrices} className={row + " grid-cols-[1fr_1fr_auto_auto]"}>
              <input type="hidden" name="kind" value="discount" />
              <label className="field">{a(l, "min_days")}<input type="number" name="min_days" min="2" defaultValue={d.min_days || ""} readOnly={!!d.min_days} className="input" /></label>
              <label className="field">{a(l, "percent")}<input type="number" name="percent" min="1" max="80" step="0.5" defaultValue={d.percent} className="input" /></label>
              <button className="btn h-[46px]">{d.min_days ? a(l, "save") : a(l, "add")}</button>
              {d.min_days ? <button name="delete" value="1" className="btn btn-ghost h-[46px] text-bad">{a(l, "delete")}</button> : <span />}
            </form>
          ))}
        </Card>
        <Card>
          <h2 className="text-[17px] font-[800]">{a(l, "extras")}</h2>
          {[...extras, { id: 0, name_sq: "", name_en: "", name_de: "", price: 0, per: "day" as const, max_qty: 1, active: true }].map((e) => (
            <form key={e.id} action={savePrices} className={row + " sm:grid-cols-3"}>
              <input type="hidden" name="kind" value="extra" /><input type="hidden" name="id" value={e.id || ""} />
              <label className="field">SQ<input name="name_sq" defaultValue={e.name_sq} className="input" /></label>
              <label className="field">EN<input name="name_en" defaultValue={e.name_en} className="input" /></label>
              <label className="field">DE<input name="name_de" defaultValue={e.name_de} className="input" /></label>
              <label className="field">{a(l, "price")}<input type="number" name="price" min="0" step="0.5" defaultValue={e.price} className="input" /></label>
              <label className="field">{a(l, "per")}<select name="per" defaultValue={e.per} className="input"><option value="day">{a(l, "per_day")}</option><option value="rental">{a(l, "per_rental")}</option></select></label>
              <label className="field">{a(l, "max_qty")}<input type="number" name="max_qty" min="1" max="5" defaultValue={e.max_qty} className="input" /></label>
              <label className="flex items-center gap-2 text-[14px] font-[600]"><input type="checkbox" name="active" defaultChecked={e.active} className="size-4" />{a(l, "active")}</label>
              <button className="btn h-[46px] sm:col-start-3">{e.id ? a(l, "save") : a(l, "add")}</button>
            </form>
          ))}
        </Card>
        <Card>
          <h2 className="text-[17px] font-[800]">{a(l, "locations")}</h2>
          {[...locs, { id: 0, slug: "", name_sq: "", name_en: "", name_de: "", address: "", fee: 0, active: true, sort: 99 }].map((x) => (
            <form key={x.id} action={savePrices} className={row + " sm:grid-cols-3"}>
              <input type="hidden" name="kind" value="location" /><input type="hidden" name="id" value={x.id || ""} />
              <label className="field">SQ<input name="name_sq" defaultValue={x.name_sq} className="input" /></label>
              <label className="field">EN<input name="name_en" defaultValue={x.name_en} className="input" /></label>
              <label className="field">DE<input name="name_de" defaultValue={x.name_de} className="input" /></label>
              <label className="field sm:col-span-2">Address<input name="address" defaultValue={x.address} className="input" /></label>
              <label className="field">{a(l, "fee")}<input type="number" name="fee" min="0" step="1" defaultValue={x.fee} className="input" /></label>
              <label className="flex items-center gap-2 text-[14px] font-[600]"><input type="checkbox" name="active" defaultChecked={x.active} className="size-4" />{a(l, "active")}</label>
              <button className="btn h-[46px] sm:col-start-3">{x.id ? a(l, "save") : a(l, "add")}</button>
            </form>
          ))}
        </Card>
      </div>
    </>
  );
}
