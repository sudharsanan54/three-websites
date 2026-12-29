import Link from "next/link";
import { WATCHES, formatPrice } from "@/lib/catalogue";
import { LiveWatch } from "./live-watch";

/** Case diameter from the spec text, so the row can be drawn to scale. */
const mm = (spec: string) => parseInt(spec, 10);
const largest = Math.max(...WATCHES.map((w) => mm(w.specs.case)));

/** All six watches, side by side at their true relative sizes. */
export function WatchRow({ current }: { current?: string }) {
  return (
    <ul className="grid grid-cols-2 items-end gap-x-4 gap-y-12 md:grid-cols-3 xl:grid-cols-6">
      {WATCHES.map((w) => (
        <li key={w.slug}>
          <Link
            href={`/watches/${w.slug}`}
            aria-current={w.slug === current ? "page" : undefined}
            className="group block border-t-4 border-transparent pt-3 aria-[current=page]:border-ink"
          >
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
  );
}
