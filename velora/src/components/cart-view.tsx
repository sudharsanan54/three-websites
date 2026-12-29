"use client";

import Link from "next/link";
import { useState } from "react";
import { MAX_PER_LINE, cartTotal } from "@/lib/cart";
import { STRAPS, findWatch, formatPrice } from "@/lib/catalogue";
import { setQuantity, useCart } from "./use-cart";
import { WatchFace } from "./watch-face";
import { WatchRow } from "./watch-row";

export function CartView({ demo, cancelled }: { demo: boolean; cancelled: boolean }) {
  const lines = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function checkout() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(lines),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      window.location.assign(body.url);
    } catch (e) {
      setError(e instanceof TypeError ? "Couldn't reach the shop. Check your connection and try again." : (e as Error).message);
      setBusy(false);
    }
  }

  if (!lines) return <p className="px-5 py-16 text-muted md:px-10">Opening your bag…</p>;
  if (!lines.length)
    return (
      <div className="px-5 py-16 md:px-10">
        <h1 className="font-display text-5xl md:text-7xl">Your bag is empty</h1>
        <p className="mb-10 mt-4 text-lg">Pick a watch to choose its strap.</p>
        <WatchRow />
      </div>
    );

  return (
    <div className="grid gap-12 px-5 py-12 md:px-10 lg:grid-cols-[1fr_24rem]">
      <div>
        <h1 className="font-display text-5xl md:text-7xl">Bag</h1>
        {cancelled && (
          <p role="status" className="mt-4">You left checkout before paying. Your bag is as you left it.</p>
        )}
        <ul className="mt-8 border-t border-line">
          {lines.map((l) => {
            const watch = findWatch(l.slug)!;
            return (
              <li key={l.slug + l.strap} className="flex items-center gap-5 border-b border-line py-5">
                <div className="grid h-40 w-28 shrink-0 place-items-center overflow-hidden sm:w-40" style={{ background: watch.dial }}>
                  <WatchFace watch={watch} strap={l.strap} className="h-44" />
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/watches/${l.slug}`} className="font-display text-3xl hover:underline">{watch.name}</Link>
                  <p className="text-muted">{STRAPS[l.strap].label}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-4">
                    <label>
                      Quantity{" "}
                      <select className="field py-1.5" value={l.quantity} onChange={(e) => setQuantity(l.slug, l.strap, Number(e.target.value))}>
                        {Array.from({ length: MAX_PER_LINE }, (_, i) => <option key={i}>{i + 1}</option>)}
                      </select>
                    </label>
                    <button className="py-2 underline underline-offset-4" onClick={() => setQuantity(l.slug, l.strap, 0)} aria-label={`Remove ${watch.name}`}>
                      Remove
                    </button>
                  </div>
                </div>
                <p>{formatPrice(watch.price * l.quantity)}</p>
              </li>
            );
          })}
        </ul>
      </div>
      <aside className="space-y-5 self-start bg-white p-7">
        <p className="flex justify-between text-xl">
          <span>Total</span>
          <span>{formatPrice(cartTotal(lines))}</span>
        </p>
        <p className="text-muted">
          {demo
            ? "Stripe isn't connected, so this places a demo order. You won't be asked for a card."
            : "Stripe test mode. Pay with card 4242 4242 4242 4242, any future date and any CVC."}
        </p>
        {error && <p role="alert" className="border-2 border-ink p-3">{error}</p>}
        <button className="btn w-full" disabled={busy} onClick={checkout}>
          {busy ? "One moment…" : demo ? "Place demo order" : "Go to test checkout"}
        </button>
      </aside>
    </div>
  );
}
