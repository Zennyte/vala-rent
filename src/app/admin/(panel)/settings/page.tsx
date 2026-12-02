import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getALang } from "@/lib/alang";
import { a } from "@/lib/adict";
import { getSettings } from "@/lib/data";
import { saveSettings } from "@/lib/admin-actions";
import { Card, H1, Saved } from "@/components/admin-ui";
import { PasswordForm, StaffForm } from "@/components/AccountForms";

export const metadata = { title: "Settings" };
export default async function Settings({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const me = await requireAdmin();
  const l = await getALang();
  const s = await getSettings();
  const team = me.role === "owner" ? await sql`select email, name, role from admins order by id` : [];
  const activity = me.role === "owner" ? await sql`select a.action, a.detail, a.at, ad.email from activity a left join admins ad on ad.id = a.admin_id order by a.at desc limit 15` : [];
  return (
    <>
      <H1>{a(l, "settings")}</H1>
      <Saved show={!!(await searchParams).saved} l={l} />
      <div className="grid gap-6 xl:grid-cols-2">
        {me.role === "owner" && (
          <Card>
            <form action={saveSettings} className="grid gap-4 sm:grid-cols-2">
              <h2 className="text-[17px] font-[800] sm:col-span-2">{a(l, "company")}</h2>
              <label className="field">{a(l, "name")}<input name="name" defaultValue={s.company.name} className="input" /></label>
              <label className="field">{a(l, "city")}<input name="city" defaultValue={s.company.city} className="input" /></label>
              <label className="field">{a(l, "email")}<input name="email" type="email" defaultValue={s.company.email} className="input" /></label>
              <label className="field">{a(l, "phone")}<input name="phone" defaultValue={s.company.phone} className="input" /></label>
              <label className="field sm:col-span-2">{a(l, "hours")}<input name="hours" defaultValue={s.company.hours} className="input" /></label>
              <h2 className="mt-2 text-[17px] font-[800] sm:col-span-2">{a(l, "booking_rules")}</h2>
              <label className="field">{a(l, "buffer")}<input type="number" name="bufferHours" min="0" max="48" defaultValue={s.booking.bufferHours} className="input" /></label>
              <label className="field">{a(l, "lead")}<input type="number" name="leadHours" min="0" max="168" defaultValue={s.booking.leadHours} className="input" /></label>
              <label className="field">{a(l, "max_days")}<input type="number" name="maxDays" min="1" max="365" defaultValue={s.booking.maxDays} className="input" /></label>
              <button className="btn self-end">{a(l, "save")}</button>
            </form>
          </Card>
        )}
        <div className="grid content-start gap-6">
          <Card><h2 className="mb-3 text-[17px] font-[800]">{a(l, "account")}</h2><p className="mb-3 text-[14px] text-muted">{me.email}</p><PasswordForm l={l} /></Card>
          {me.role === "owner" && (
            <Card>
              <h2 className="mb-2 text-[17px] font-[800]">{a(l, "team")}</h2>
              <ul className="mb-4 text-[14px]">{team.map((t) => <li key={t.email} className="flex justify-between border-b border-line py-2">{t.name || t.email}<span className="text-muted">{t.role}</span></li>)}</ul>
              <p className="mb-2 text-[13px] font-[600] text-muted">{a(l, "add_staff")}</p>
              <StaffForm l={l} />
            </Card>
          )}
          {me.role === "owner" && (
            <Card>
              <h2 className="mb-2 text-[17px] font-[800]">{a(l, "activity")}</h2>
              <ul className="num text-[13px] text-muted">{activity.map((x, i) => <li key={i} className="border-b border-line py-1.5">{new Date(x.at).toLocaleString(l === "en" ? "en-GB" : "sq-AL", { timeZone: "Europe/Belgrade" })} · {x.email} · {x.action}</li>)}</ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
