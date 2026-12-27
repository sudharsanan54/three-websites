"use client";

import Link from "next/link";
import { useState } from "react";
import { WATCHES, dialStyle, formatPrice } from "@/lib/catalogue";
import { LiveWatch } from "./live-watch";

/** The opening screen: choose a watch and the page becomes its dial. */
export function Stage() {
  const [watch, setWatch] = useState(WATCHES[0]);
  return (
    <section
      {...dialStyle(watch.dial)}
      className="dial grid overflow-hidden px-5 md:px-10 lg:h-svh lg:min-h-[40rem] lg:grid-cols-[1fr_1.1fr_1fr] lg:grid-rows-[minmax(0,1fr)_auto] lg:gap-x-6"
    >
      <h1 className="max-w-[16ch] pt-6 font-display text-3xl leading-tight md:text-5xl lg:pt-10 lg:text-4xl xl:text-5xl">
        Six watches, all set to your time.
      </h1>
      <LiveWatch watch={watch} className="mx-auto my-4 h-[46svh] lg:mx-0 lg:my-0 lg:h-[min(110svh,62vw)] lg:-translate-y-[8svh] lg:justify-self-center" />
      <div className="flex flex-col items-start gap-4 self-end md:text-lg lg:pb-8">
        <h2 className="font-display text-6xl leading-none md:text-7xl lg:text-6xl xl:text-7xl 2xl:text-8xl">{watch.name}</h2>
        <p>
          {watch.line}
          <br />
          {formatPrice(watch.price)}
        </p>
        <Link href={`/watches/${watch.slug}`} className="btn">
          See the {watch.name}
        </Link>
      </div>
      <fieldset className="relative col-span-full grid bg-(--dial) transition-colors duration-600 motion-reduce:transition-none grid-cols-3 gap-x-4 py-6 md:grid-cols-6">
        <legend className="sr-only">Choose a watch</legend>
        {WATCHES.map((w) => (
          <label
            key={w.slug}
            className="flex min-h-12 cursor-pointer items-center gap-2.5 border-t border-current/40 has-checked:border-t-4 has-checked:border-current has-focus-visible:outline-2"
          >
            <input type="radio" name="watch" className="sr-only" checked={w === watch} onChange={() => setWatch(w)} />
            <span className="size-4 shrink-0 rounded-full ring-1 ring-current" style={{ background: w.dial }} />
            {w.name}
          </label>
        ))}
      </fieldset>
    </section>
  );
}
