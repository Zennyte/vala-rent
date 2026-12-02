import { redirect } from "next/navigation";
import { adminCount, getAdmin } from "@/lib/auth";
import { getALang } from "@/lib/alang";
import { a } from "@/lib/adict";
import { Logo } from "@/components/Logo";
import { LoginForm } from "@/components/AuthForms";
export const metadata = { title: "Login" };
export default async function Login() {
  if ((await adminCount()) === 0) redirect("/admin/setup");
  if (await getAdmin()) redirect("/admin");
  const l = await getALang();
  return (
    <div className="grid min-h-dvh place-items-center bg-ink px-4">
      <div className="w-full max-w-sm rounded-2xl bg-card p-6">
        <Logo /><h1 className="mb-5 mt-5 text-[22px] font-[800]">{a(l, "login")}</h1>
        <LoginForm l={l} />
      </div>
    </div>
  );
}
