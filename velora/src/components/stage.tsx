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
      <LiveWatch key={watch.slug} watch={watch} className="settle mx-auto my-3 h-[42svh] lg:mx-0 lg:my-0 lg:h-[min(110svh,62vw)] lg:-translate-y-[8svh] lg:justify-self-center" />
      <fieldset className="relative mb-6 grid grid-cols-6 gap-x-1 bg-(--dial) transition-colors duration-600 motion-reduce:transition-none md:gap-x-4 lg:col-span-full lg:row-start-2 lg:mb-0 lg:py-6">
        <legend className="sr-only">Choose a watch</legend>
        {WATCHES.map((w) => (
          <label
            key={w.slug}
            className="flex min-h-14 cursor-pointer items-center gap-2.5 max-md:justify-center md:min-h-12 border-t border-current/40 has-checked:border-t-4 has-checked:border-current has-focus-visible:outline-2"
          >
            <input type="radio" name="watch" className="sr-only" checked={w === watch} onChange={() => setWatch(w)} />
            <span className="size-6 shrink-0 md:size-4 rounded-full ring-1 ring-current" style={{ background: w.dial }} />
            <span className="max-md:sr-only">{w.name}</span>
          </label>
        ))}
      </fieldset>
      <div className="flex flex-col items-start gap-4 pb-10 md:text-lg lg:col-start-3 lg:row-start-1 lg:self-end lg:pb-8">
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
    </section>
  );
}
