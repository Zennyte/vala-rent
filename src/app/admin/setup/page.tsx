import { redirect } from "next/navigation";
import { adminCount } from "@/lib/auth";
import { getALang } from "@/lib/alang";
import { a } from "@/lib/adict";
import { Logo } from "@/components/Logo";
import { SetupForm } from "@/components/AuthForms";
export const metadata = { title: "Setup" };
// First visit only: whoever opens this first creates the owner account. After that it redirects to login.
export default async function Setup() {
  if ((await adminCount()) > 0) redirect("/admin/login");
  const l = await getALang();
  return (
    <div className="grid min-h-dvh place-items-center bg-ink px-4">
      <div className="w-full max-w-sm rounded-2xl bg-card p-6">
        <Logo /><h1 className="mt-5 text-[22px] font-[800]">{a(l, "setup_title")}</h1>
        <p className="mb-5 mt-1 text-[14px] text-muted">{a(l, "setup_hint")}</p>
        <SetupForm l={l} />
      </div>
    </div>
  );
}
