"use client";
import { useActionState } from "react";
import { findBooking } from "@/lib/actions";
import { t, type Lang } from "@/lib/i18n";
export function ManageForm({ lang }: { lang: Lang }) {
  const [state, action, pending] = useActionState(findBooking, null);
  return (
    <form action={action} className="mt-6 grid gap-4 rounded-2xl bg-card p-5 ring-1 ring-line">
      <input type="hidden" name="lang" value={lang} />
      <label className="field">{t(lang, "booking_ref")}<input name="ref" required placeholder="VA-XXXXX" className="input uppercase" autoComplete="off" /></label>
      <label className="field">{t(lang, "email")}<input name="email" type="email" required className="input" autoComplete="email" /></label>
      {state?.error && <p role="alert" className="font-[600] text-bad">{state.error}</p>}
      <button className="btn" disabled={pending}>{t(lang, "find")}</button>
    </form>
  );
}
