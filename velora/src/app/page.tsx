import Link from "next/link";
import { LiveWatch } from "@/components/live-watch";
import { Stage } from "@/components/stage";
import { WATCHES, formatPrice } from "@/lib/catalogue";

/** Case diameter from the spec text, so the row below can be drawn to scale. */
const mm = (spec: string) => parseInt(spec, 10);
const largest = Math.max(...WATCHES.map((w) => mm(w.specs.case)));

export default function Home() {
  return (
    <>
      <Stage />
      <section id="watches" className="px-5 py-16 md:px-10 md:py-24">
        <h2 className="max-w-[20ch] font-display text-4xl leading-tight md:text-6xl">
          Side by side, drawn to scale
        </h2>
        <ul className="mt-12 grid grid-cols-2 items-end gap-x-4 gap-y-12 md:grid-cols-3 xl:grid-cols-6">
          {WATCHES.map((w) => (
            <li key={w.slug}>
              <Link href={`/watches/${w.slug}`} className="group block">
                <span className="grid aspect-[5/7] place-items-center">
                  <LiveWatch watch={w} className="w-full" style={{ scale: mm(w.specs.case) / largest }} />
                </span>
                <span className="mt-4 block font-display text-2xl underline-offset-4 group-hover:underline">{w.name}</span>
                <span className="block text-muted">{mm(w.specs.case)}&nbsp;mm</span>
                <span className="block">{formatPrice(w.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
