import Link from "next/link";
import { headers } from "next/headers";
import { requireAdmin } from "@/lib/auth";
import { getALang } from "@/lib/alang";
import { a, type AKey } from "@/lib/adict";
import { logout, setAdminLang } from "@/lib/admin-actions";
import { Logo } from "@/components/Logo";
import { NavLink } from "@/components/NavLink";

export default async function Panel({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin();
  const l = await getALang();
  const path = (await headers()).get("x-pathname") || "/admin";
  const items: [string, AKey, boolean][] = [
    ["/admin", "dashboard", true], ["/admin/bookings", "bookings", true], ["/admin/calendar", "calendar", true],
    ["/admin/cars", "cars", me.role === "owner"], ["/admin/prices", "prices", me.role === "owner"], ["/admin/texts", "texts", me.role === "owner"], ["/admin/settings", "settings", true],
  ];
  return (
    <div className="md:grid md:min-h-dvh md:grid-cols-[230px_1fr]">
      <aside className="bg-ink text-white md:sticky md:top-0 md:h-dvh">
        <div className="flex items-center justify-between gap-3 p-4 md:block">
          <Link href="/admin"><Logo light /></Link>
          <p className="hidden text-[12px] text-white/50 md:mt-2 md:block">{me.name || me.email}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 text-[14px] font-[600] md:flex-col md:overflow-visible" aria-label="Admin">
          {items.filter((i) => i[2]).map(([href, k]) => <NavLink key={href} href={href} exact={href === "/admin"}>{a(l, k)}</NavLink>)}
        </nav>
        <div className="hidden gap-2 border-t border-white/10 p-4 text-[13px] md:grid">
          <Link href="/sq" target="_blank" className="text-white/70 hover:text-white">{a(l, "view_site")} ↗</Link>
          <form action={setAdminLang} className="flex gap-1">
            <input type="hidden" name="back" value={path} />
            {(["sq", "en"] as const).map((x) => <button key={x} name="l" value={x} className={"rounded px-2 py-1 uppercase " + (l === x ? "bg-white/15" : "text-white/60 hover:text-white")}>{x}</button>)}
          </form>
          <form action={logout}><button className="text-white/70 hover:text-white">{a(l, "logout")}</button></form>
        </div>
      </aside>
      <div className="min-w-0 px-4 py-6 md:px-8 md:py-8">{children}
        <div className="mt-10 flex gap-4 text-[13px] text-muted md:hidden">
          <form action={setAdminLang}><input type="hidden" name="back" value={path} /><button name="l" value={l === "en" ? "sq" : "en"}>{l === "en" ? "Shqip" : "English"}</button></form>
          <form action={logout}><button>{a(l, "logout")}</button></form>
        </div>
      </div>
    </div>
  );
}
