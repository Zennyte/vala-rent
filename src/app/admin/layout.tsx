import "../globals.css";
import type { Metadata } from "next";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Admin · Vala", template: "%s · Admin · Vala" }, robots: { index: false, follow: false } };
export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <html lang="sq"><body className="min-h-dvh bg-paper antialiased">{children}</body></html>;
}
