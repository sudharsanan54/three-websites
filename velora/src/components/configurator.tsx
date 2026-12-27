"use client";

import Link from "next/link";
import { useState } from "react";
import { MAX_PER_LINE } from "@/lib/cart";
import { STRAPS, dialStyle, formatPrice, type Watch } from "@/lib/catalogue";
import { LiveWatch } from "./live-watch";
import { setQuantity, useCart } from "./use-cart";

export function Configurator({ watch, stock }: { watch: Watch; stock: number }) {
  const [strap, setStrap] = useState(watch.straps[0]);
  const inBag = useCart()?.find((l) => l.slug === watch.slug && l.strap === strap)?.quantity ?? 0;
  const full = inBag >= Math.min(MAX_PER_LINE, stock);

  return (
    <>
      <section
        {...dialStyle(watch.dial)}
        className="dial grid gap-x-8 gap-y-6 overflow-hidden px-5 pb-10 md:min-h-svh md:grid-cols-2 md:px-10 lg:grid-cols-[1fr_auto_1fr]"
      >
        <div className="self-end pt-4 lg:pb-6">
          <h1 className="font-display text-6xl leading-none md:text-7xl xl:text-8xl">{watch.name}</h1>
          <p className="mt-3 text-xl">{watch.line}</p>
          <p className="mt-6 max-w-[42ch] text-lg leading-relaxed">{watch.description}</p>
        </div>
        <LiveWatch
          watch={watch}
          strap={strap}
          className="mx-auto h-[56svh] self-center md:row-span-2 md:h-[80svh] lg:row-span-1 lg:h-[88svh]"
        />
        <div className="space-y-6 self-end lg:justify-self-end lg:pb-6">
          <fieldset>
            <legend className="mb-3 text-lg">{STRAPS[strap].label} strap</legend>
            <div className="flex gap-4">
              {watch.straps.map((s) => (
                <label
                  key={s}
                  className="block size-12 cursor-pointer rounded-full ring-1 ring-current ring-offset-4 ring-offset-(--dial) has-checked:ring-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-8"
                  style={{ background: STRAPS[s].color }}
                >
                  <input type="radio" name="strap" className="sr-only" checked={s === strap} onChange={() => setStrap(s)} aria-label={STRAPS[s].label} />
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <p className="font-display text-4xl">{formatPrice(watch.price)}</p>
            <p role="status">{stock === 0 ? "None left" : stock <= 3 ? `${stock} left` : "In stock"}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <button className="btn" disabled={full} onClick={() => setQuantity(watch.slug, strap, inBag + 1)}>
              {stock === 0 ? "Sold out" : full ? "Limit reached" : "Add to bag"}
            </button>
            {inBag > 0 && (
              <Link href="/cart" className="py-2 underline underline-offset-4">
                View bag ({inBag} of this)
              </Link>
            )}
          </div>
        </div>
      </section>
      <dl className="grid gap-x-8 gap-y-8 px-5 py-14 sm:grid-cols-2 md:px-10 lg:grid-cols-4">
        {(
          [
            ["Case", watch.specs.case],
            ["Movement", watch.specs.movement],
            ["Crystal", watch.specs.crystal],
            ["Water resistance", watch.specs.water],
          ] as const
        ).map(([k, v]) => (
          <div key={k}>
            <dt className="text-muted">{k}</dt>
            <dd className="mt-1 font-display text-2xl leading-snug">{v}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
