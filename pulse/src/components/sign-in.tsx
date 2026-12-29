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
  const [on, setOn] = useState(false);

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
    <main
      data-live={on}
      className="frame grid flex-1 gap-10 px-5 py-8 md:px-12 lg:grid-cols-[1fr_24rem] lg:grid-rows-[1fr_auto_1fr] lg:gap-x-16"
    >
      <div className="lg:self-end">
        <p className="text-2xl font-black">Pulse</p>
        <h1 className="mt-4 md:mt-6 max-w-[17ch] text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
          Chat with your group. Show where you are only when you choose.
        </h1>
      </div>
      <div className="max-lg:order-last lg:row-start-2">
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Try the location switch"
          aria-describedby="switch-note"
          onClick={() => setOn(!on)}
          className="block rounded-full text-[clamp(7rem,21vw,15rem)] leading-none"
        >
          <span className="switch" />
        </button>
        <p id="switch-note" className="mt-6 min-h-[4.5em] max-w-[44ch] text-lg leading-relaxed">
          {on
            ? "While you're sharing, all of Pulse turns this colour, so you can't forget it's on. It switches itself off when the time you picked runs out."
            : "Your location stays off until you turn it on. Flip this switch to see what on looks like. It's only a demonstration and doesn't use your location."}
        </p>
      </div>
      {sentTo ? (
        <p role="status" className="self-center rounded-3xl bg-panel p-7 text-lg lg:col-start-2 lg:row-span-3 lg:row-start-1">
          Check {sentTo} for a confirmation link, then come back here to sign in.
        </p>
      ) : (
        <form
          className="space-y-4 self-center rounded-3xl bg-panel p-7 lg:col-start-2 lg:row-span-3 lg:row-start-1"
          onSubmit={(e) => {
            e.preventDefault();
            void submit(new FormData(e.currentTarget));
          }}
        >
          <h2 className="text-2xl font-extrabold">
            {demo ? "Try it in this browser" : creating ? "Create an account" : "Sign in"}
          </h2>
          {creating && (
            <label className="block font-semibold">
              Your name
              <input name="name" required maxLength={40} autoComplete="nickname" className="field mt-1" />
            </label>
          )}
          {!demo && (
            <>
              <label className="block font-semibold">
                Email
                <input name="email" type="email" required autoComplete="email" spellCheck={false} className="field mt-1" />
              </label>
              <label className="block font-semibold">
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
          {error && <p role="alert" className="text-error">{error}</p>}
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
