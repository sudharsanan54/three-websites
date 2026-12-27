"use client";

import { useState } from "react";
import { getBackend } from "@/lib/backend";

export function SignIn() {
  const backend = getBackend();
  const demo = backend.mode === "demo";
  const [creating, setCreating] = useState(demo);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  async function submit(form: FormData) {
    const get = (k: string) => String(form.get(k) ?? "").trim();
    const password = String(form.get("password") ?? "");
    setBusy(true);
    setError("");
    try {
      if (creating) {
        const result = await backend.signUp(get("name"), get("email"), password);
        if (result === "confirm-email") setSentTo(get("email"));
      } else {
        await backend.signIn(get("email"), password);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid flex-1 content-center gap-10 px-6 py-10 md:grid-cols-[1.2fr_1fr] md:items-center md:gap-16 md:px-[8vw]">
      <div>
        <h1 className="text-6xl font-bold tracking-tight md:text-8xl">Pulse</h1>
        <p className="mt-5 max-w-[24ch] text-2xl leading-snug md:text-3xl">
          Group chat that can show where everyone is.
        </p>
        <p className="mt-5 max-w-[46ch] border-l-4 border-live pl-4 leading-relaxed text-muted">
          Your location is off. It stays off until you turn it on for one conversation, for a time
          you choose, and you can stop at any moment.
        </p>
      </div>
      {sentTo ? (
        <p role="status" className="max-w-sm text-lg">
          Check {sentTo} for a confirmation link, then come back here to sign in.
        </p>
      ) : (
        <form
          className="w-full max-w-sm space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void submit(new FormData(e.currentTarget));
          }}
        >
          {creating && (
            <label className="block font-medium">
              Your name
              <input name="name" required maxLength={40} autoComplete="nickname" className="field mt-1" />
            </label>
          )}
          {!demo && (
            <>
              <label className="block font-medium">
                Email
                <input name="email" type="email" required autoComplete="email" className="field mt-1" />
              </label>
              <label className="block font-medium">
                Password
                <input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete={creating ? "new-password" : "current-password"}
                  className="field mt-1"
                />
              </label>
            </>
          )}
          {error && <p role="alert" className="text-live">{error}</p>}
          <button className="btn btn-primary w-full" disabled={busy}>
            {demo ? "Enter demo" : creating ? "Create account" : "Sign in"}
          </button>
          {!demo && (
            <button
              type="button"
              className="w-full py-2 text-muted underline underline-offset-4"
              onClick={() => {
                setCreating(!creating);
                setError("");
              }}
            >
              {creating ? "I already have an account" : "Create an account"}
            </button>
          )}
        </form>
      )}
    </main>
  );
}
