"use client";
import { useActionState } from "react";
import { addStaff, changePassword } from "@/lib/admin-actions";
import { a, type ALang } from "@/lib/adict";
export function PasswordForm({ l }: { l: ALang }) {
  const [s, act, pending] = useActionState(changePassword, null);
  return (
    <form action={act} className="grid gap-3">
      <label className="field">{a(l, "new_password")}<input type="password" name="password" minLength={10} required autoComplete="new-password" className="input" /></label>
      {s?.error && <p role="alert" className="text-[14px] font-[600] text-bad">{s.error}</p>}
      {s?.ok && <p role="status" className="text-[14px] font-[600] text-ok">{a(l, "saved")}</p>}
      <button className="btn btn-ghost justify-self-start" disabled={pending}>{a(l, "save")}</button>
    </form>
  );
}
export function StaffForm({ l }: { l: ALang }) {
  const [s, act, pending] = useActionState(addStaff, null);
  return (
    <form action={act} className="grid gap-3 sm:grid-cols-2">
      <label className="field">{a(l, "name")}<input name="name" className="input" /></label>
      <label className="field">{a(l, "email")}<input type="email" name="email" required className="input" /></label>
      <label className="field sm:col-span-2">{a(l, "password")}<input type="password" name="password" minLength={10} required autoComplete="new-password" className="input" /></label>
      {s?.error && <p role="alert" className="text-[14px] font-[600] text-bad sm:col-span-2">{s.error}</p>}
      {s?.ok && <p role="status" className="text-[14px] font-[600] text-ok sm:col-span-2">{a(l, "saved")}</p>}
      <button className="btn btn-ghost justify-self-start" disabled={pending}>{a(l, "add")}</button>
    </form>
  );
}
