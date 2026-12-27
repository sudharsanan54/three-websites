import Link from "next/link";
import { LiveWatch } from "@/components/live-watch";
import { WatchFace } from "@/components/watch-face";
import { WATCHES, findWatch, formatPrice } from "@/lib/catalogue";

const hero = findWatch("meridian")!;

export default function Home() {
  return (
    <>
      <section
        className="grid items-center overflow-hidden text-white md:h-[82vh] md:grid-cols-2 md:grid-rows-[100%]"
        style={{ background: hero.dial }}
      >
        <div className="px-5 pt-14 md:px-10 md:pt-0">
          <h1 className="max-w-[11ch] font-display text-5xl leading-[1.05] md:text-7xl lg:text-8xl">
            It&apos;s keeping your time already.
          </h1>
          <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-white/85">
            This is the {hero.name}, set to the clock on your device. It is one of six mechanical
            watches we make in small numbers.
          </p>
          <Link
            href={`/watches/${hero.slug}`}
            className="mt-8 inline-flex min-h-12 items-center bg-white px-7 text-ink hover:bg-porcelain"
          >
            See the {hero.name}
          </Link>
        </div>
        <LiveWatch watch={hero} className="mx-auto h-[70vh] md:h-[118vh] md:self-center" />
      </section>

      <section id="watches" className="grid sm:grid-cols-2 lg:grid-cols-3">
        {WATCHES.map((w) => (
          <Link key={w.slug} href={`/watches/${w.slug}`} className="group border-b border-r border-line pb-7">
            <div className="grid place-items-center overflow-hidden pt-10">
              <WatchFace watch={w} className="h-96 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
            </div>
            <div className="mt-6 flex items-baseline justify-between gap-4 px-5 md:px-10">
              <h2 className="font-display text-3xl">{w.name}</h2>
              <p>{formatPrice(w.price)}</p>
            </div>
            <p className="px-5 text-muted md:px-10">{w.line}</p>
          </Link>
        ))}
      </section>
    </>
  );
}
