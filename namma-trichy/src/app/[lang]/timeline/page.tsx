import type { Metadata } from "next";
import Link from "next/link";
import { Art, BANDS, Wave, artStyle } from "@/components/art";
import { SourceLine } from "@/components/claim";
import { PLACES } from "@/data/places";
import { TIMELINE } from "@/data/timeline";
import { ui, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/timeline">): Promise<Metadata> {
  return { title: ui.timeline[(await params).lang as Lang] };
}

export default async function TimelinePage({ params }: PageProps<"/[lang]/timeline">) {
  const lang = (await params).lang as Lang;
  const other = lang === "en" ? "ta" : "en";
  return (
    <>
      <section className="relative overflow-hidden bg-[#1f55d6] px-5 pb-36 pt-12 text-white md:px-10 md:pt-16">
        <h1 className="font-display text-6xl font-extrabold leading-none md:text-8xl">{ui.timeline[lang]}</h1>
        <p lang={other} className="mt-2 font-display text-3xl font-bold text-gold md:text-4xl">{ui.timeline[other]}</p>
        <p className="mt-5 max-w-[52ch] text-xl leading-snug">{ui.timelineIntro[lang]}</p>
        <svg aria-hidden viewBox="0 0 1600 110" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-28 w-full">
          <Wave y={30} depth={90} fill="#2a78e4" seconds={12} width={1800} />
          <Wave y={56} depth={70} fill="#39a8e8" seconds={8} width={1800} />
          <Wave y={82} depth={50} fill="#5fd4e8" seconds={5} width={1800} />
        </svg>
      </section>
      <ol>
        {[...TIMELINE].sort((a, b) => a.year - b.year).map((e, i) => {
          const [background, color] = BANDS[i % BANDS.length];
          const flip = i % 2 === 1;
          const slug = e.places?.[0];
          return (
            <li key={e.when.en + e.text.en} style={{ background, color }} className="grid grid-cols-[4.5rem_1fr] md:grid-cols-[1fr_9rem_1fr]">
              <River />
              <div className={`py-10 pr-5 md:row-start-1 md:flex md:min-h-[22rem] md:flex-col md:justify-center md:py-14 ${flip ? "md:col-start-3 md:pr-10" : "md:col-start-1 md:pl-10 md:pr-0"}`}>
                <h2 className="font-display text-3xl font-extrabold leading-none md:text-5xl">{e.when[lang]}</h2>
                <p className="mt-3 max-w-[44ch] text-lg leading-relaxed md:text-xl">{e.text[lang]}</p>
                <SourceLine source={e.source} certainty={e.certainty} lang={lang} />
                {e.places && (
                  <p className="mt-3 flex flex-wrap gap-2">
                    {e.places.map((s) => (
                      <Link key={s} href={`/${lang}/places/${s}`} className="btn btn-line">
                        {PLACES.find((p) => p.slug === s)!.name[lang]}
                      </Link>
                    ))}
                  </p>
                )}
              </div>
              {slug && (
                <div className={`self-center max-md:col-start-2 max-md:pb-10 max-md:pr-5 md:row-start-1 md:px-10 ${flip ? "md:col-start-1" : "md:col-start-3"}`}>
                  <div style={artStyle(slug)} className="enter mx-auto max-w-md overflow-hidden rounded-3xl">
                    <Art slug={slug} className="w-full" />
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}

/** One bend of the Kaveri. Bands stack, so the bends join into a river down the whole page. */
function River() {
  const bend = "M60 0C90 50 90 80 60 120S30 190 60 240";
  return (
    <div aria-hidden className="relative md:col-start-2 md:row-start-1">
      <svg viewBox="0 0 120 240" preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none">
        <path d={bend} vectorEffect="non-scaling-stroke" stroke="#5fd4e8" className="[stroke-width:34px] md:[stroke-width:56px]" />
        {[-7, 7].map((dx) => (
          <path key={dx} d={bend} transform={`translate(${dx} 0)`} vectorEffect="non-scaling-stroke" stroke="#d7fbff" strokeWidth="3" strokeDasharray={dx < 0 ? "46 30" : "22 54"} strokeLinecap="round" className="flow" />
        ))}
      </svg>
      <span className="absolute left-1/2 top-1/2 size-7 -translate-1/2 rounded-full border-[6px] border-white bg-night md:size-9" />
    </div>
  );
}
