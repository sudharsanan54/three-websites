"use client";

import Link from "next/link";
import { useState } from "react";
import { MAX_PER_LINE } from "@/lib/cart";
import { STRAPS, formatPrice, type Watch } from "@/lib/catalogue";
import { setQuantity, useCart } from "./use-cart";
import { WatchFace } from "./watch-face";

export function Configurator({ watch, stock }: { watch: Watch; stock: number }) {
  const [strap, setStrap] = useState(watch.straps[0]);
  const inBag = useCart()?.find((l) => l.slug === watch.slug && l.strap === strap)?.quantity ?? 0;
  const full = inBag >= Math.min(MAX_PER_LINE, stock);

  return (
    <div className="grid md:min-h-[82vh] md:grid-cols-2">
      <div className="grid place-items-center py-10" style={{ background: watch.dial }}>
        <WatchFace watch={watch} strap={strap} className="h-[56vh] max-h-[680px] md:h-[74vh]" />
      </div>
      <div className="flex flex-col justify-center gap-7 px-5 py-10 md:px-14">
        <div>
          <h1 className="font-display text-5xl md:text-6xl">{watch.name}</h1>
          <p className="mt-2 text-lg text-muted">{watch.line}</p>
        </div>
        <p className="max-w-[52ch] leading-relaxed">{watch.description}</p>
        <fieldset>
          <legend className="mb-2 font-medium">Strap: {STRAPS[strap].label}</legend>
          <div className="flex gap-3">
            {watch.straps.map((s) => (
              <label
                key={s}
                className="block size-11 cursor-pointer rounded-full border-4 border-porcelain ring-1 ring-line has-checked:ring-2 has-checked:ring-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-4"
                style={{ background: STRAPS[s].color }}
              >
                <input type="radio" name="strap" className="sr-only" checked={s === strap} onChange={() => setStrap(s)} aria-label={STRAPS[s].label} />
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="text-2xl">{formatPrice(watch.price)}</p>
          <button className="btn" disabled={full} onClick={() => setQuantity(watch.slug, strap, inBag + 1)}>
            {stock === 0 ? "Sold out" : full ? "Limit reached" : "Add to bag"}
          </button>
          {inBag > 0 && (
            <Link href="/cart" className="py-2 underline underline-offset-4">
              View bag ({inBag} of this)
            </Link>
          )}
        </div>
        <p className="text-muted" role="status">
          {stock === 0 ? "None left." : stock <= 3 ? `${stock} left.` : "In stock."}
        </p>
        <dl className="grid max-w-md grid-cols-[auto_1fr] gap-x-8 gap-y-2 border-t border-line pt-6">
          {(
            [
              ["Case", watch.specs.case],
              ["Movement", watch.specs.movement],
              ["Crystal", watch.specs.crystal],
              ["Water resistance", watch.specs.water],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="col-span-2 grid grid-cols-subgrid">
              <dt className="text-muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
