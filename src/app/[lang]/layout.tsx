import "../globals.css";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isLang, LANGS, t, type Lang } from "@/lib/i18n";
import { getContent, getSettings } from "@/lib/data";
import { Logo } from "@/components/Logo";
import { LangSwitch } from "@/components/LangSwitch";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#121A2B", width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const c = await getContent(lang);
  return {
    title: { default: "Vala Rent a Car — " + c("hero.title"), template: "%s · Vala Rent a Car" },
    description: c("hero.sub"),
    alternates: { languages: Object.fromEntries(LANGS.map((l) => [l, "/" + l])) },
    robots: { index: false, follow: false }, // demo site
  };
}

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const L = lang as Lang;
  const [c, s] = await Promise.all([getContent(L), getSettings()]);
  return (
    <html lang={L}>
      <body className="min-h-dvh antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2">Skip</a>
        <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 text-white backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
            <Link href={"/" + L} className="shrink-0"><Logo name={s.company.name?.split(" ")[0] || "Vala"} light /></Link>
            <nav className="ml-auto hidden items-center gap-6 text-[14px] font-[600] text-white/80 md:flex">
              <Link href={`/${L}/cars`} className="hover:text-white">{t(L, "nav_fleet")}</Link>
              <Link href={`/${L}#how`} className="hover:text-white">{t(L, "nav_how")}</Link>
              <Link href={`/${L}#faq`} className="hover:text-white">{t(L, "nav_faq")}</Link>
              <Link href={`/${L}/manage`} className="hover:text-white">{t(L, "nav_manage")}</Link>
            </nav>
            <div className="ml-auto md:ml-0"><Suspense><LangSwitch lang={L} light /></Suspense></div>
          </div>
          <nav className="flex gap-5 overflow-x-auto border-t border-white/10 px-4 py-2 text-[13px] font-[600] text-white/80 md:hidden" aria-label="Menu">
            <Link href={`/${L}/cars`}>{t(L, "nav_fleet")}</Link>
            <Link href={`/${L}#how`}>{t(L, "nav_how")}</Link>
            <Link href={`/${L}#faq`}>{t(L, "nav_faq")}</Link>
            <Link href={`/${L}/manage`}>{t(L, "nav_manage")}</Link>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className="mt-24 bg-ink text-white/70">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <Logo name={s.company.name?.split(" ")[0] || "Vala"} light />
              <p className="mt-4 max-w-sm text-[14px] leading-relaxed">{c("hero.sub")}</p>
            </div>
            <div className="text-[14px] leading-7">
              <p className="font-[700] text-white">{s.company.city}</p>
              {s.company.hours && <p>{s.company.hours}</p>}
              {s.company.email && <p><a className="hover:text-white" href={"mailto:" + s.company.email}>{s.company.email}</a></p>}
              {s.company.phone && <p><a className="hover:text-white" href={"tel:" + s.company.phone.replace(/\s/g, "")}>{s.company.phone}</a></p>}
            </div>
            <div className="flex flex-col gap-2 text-[14px]">
              <Link href={`/${L}/cars`} className="hover:text-white">{t(L, "nav_fleet")}</Link>
              <Link href={`/${L}/manage`} className="hover:text-white">{t(L, "nav_manage")}</Link>
            </div>
          </div>
          <div className="road opacity-40" />
          <p className="mx-auto max-w-6xl px-4 py-5 text-[12px] text-white/50">{c("footer.note")}</p>
        </footer>
      </body>
    </html>
  );
}
