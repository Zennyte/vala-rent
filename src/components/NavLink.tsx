"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export function NavLink({ href, exact, children }: { href: string; exact?: boolean; children: React.ReactNode }) {
  const p = usePathname();
  const on = exact ? p === href : p === href || p.startsWith(href + "/");
  return <Link href={href} aria-current={on ? "page" : undefined} className={"whitespace-nowrap rounded-lg px-3 py-2 " + (on ? "bg-white/12 text-white" : "text-white/70 hover:bg-white/5 hover:text-white")}>{children}</Link>;
}
