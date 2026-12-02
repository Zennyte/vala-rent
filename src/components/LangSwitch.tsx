"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LANGS, type Lang } from "@/lib/i18n";

export function LangSwitch({ lang, light = false }: { lang: Lang; light?: boolean }) {
  const path = usePathname() || "/" + lang;
  const sp = useSearchParams();
  const q = sp.toString();
  return (
    <nav aria-label="Language" className="flex gap-1 text-[13px] font-[700]">
      {LANGS.map((l) => (
        <Link key={l} href={path.replace(/^\/(sq|en|de)/, "/" + l) + (q ? "?" + q : "")} hrefLang={l} aria-current={l === lang ? "true" : undefined}
          className={"rounded-md px-2 py-1 uppercase " + (l === lang ? (light ? "bg-white/15 text-white" : "bg-ink text-white") : light ? "text-white/70 hover:text-white" : "text-muted hover:text-ink")}>
          {l}
        </Link>
      ))}
    </nav>
  );
}
