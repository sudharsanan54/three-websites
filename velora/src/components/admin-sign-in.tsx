"use client";

import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";

export function AdminSignIn() {
  const [error, action, pending] = useActionState(signIn, "");
  return (
    <form action={action} className="mt-8 flex max-w-sm flex-col gap-4">
      <label className="flex flex-col gap-1">
        Password
        <input name="password" type="password" required autoComplete="current-password" className="field" />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Checking…" : "Sign in"}</button>
    </form>
  );
}
