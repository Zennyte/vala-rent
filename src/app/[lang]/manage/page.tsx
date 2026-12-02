import type { Metadata } from "next";
import { t, type Lang } from "@/lib/i18n";
import { ManageForm } from "@/components/ManageForm";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return { title: t((await params).lang as Lang, "nav_manage") };
}
export default async function Manage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  return (
    <div className="mx-auto max-w-md px-4 pt-14">
      <h1 className="text-[clamp(1.8rem,3.5vw,2.4rem)] font-[800] tracking-[-0.035em]">{t(lang, "manage_title")}</h1>
      <p className="mt-1 text-muted">{t(lang, "manage_hint")}</p>
      <ManageForm lang={lang} />
    </div>
  );
}
