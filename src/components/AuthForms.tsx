"use client";
import { useActionState } from "react";
import { login, setupOwner } from "@/lib/admin-actions";
import { a, type ALang } from "@/lib/adict";

export function LoginForm({ l }: { l: ALang }) {
  const [s, act, pending] = useActionState(login, null);
  return (
    <form action={act} className="grid gap-4">
      <label className="field">{a(l, "email")}<input name="email" type="email" required autoComplete="username" className="input" /></label>
      <label className="field">{a(l, "password")}<input name="password" type="password" required autoComplete="current-password" className="input" /></label>
      {s?.error && <p role="alert" className="text-[14px] font-[600] text-bad">{s.error}</p>}
      <button className="btn" disabled={pending}>{a(l, "login")}</button>
    </form>
  );
}
export function SetupForm({ l }: { l: ALang }) {
  const [s, act, pending] = useActionState(setupOwner, null);
  return (
    <form action={act} className="grid gap-4">
      <label className="field">{a(l, "name")}<input name="name" required className="input" autoComplete="name" /></label>
      <label className="field">{a(l, "email")}<input name="email" type="email" required autoComplete="username" className="input" /></label>
      <label className="field">{a(l, "password")}<input name="password" type="password" required minLength={10} autoComplete="new-password" className="input" /></label>
      {s?.error && <p role="alert" className="text-[14px] font-[600] text-bad">{s.error}</p>}
      <button className="btn" disabled={pending}>{a(l, "create")}</button>
    </form>
  );
}
