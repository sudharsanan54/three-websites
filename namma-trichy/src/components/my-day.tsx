"use client";

import Link from "next/link";
import { PLACES } from "@/data/places";
import { directionsUrl, distanceKm, formatKm, nearestOrder } from "@/lib/geo";
import { ui, type Lang } from "@/lib/i18n";
import { Art, artStyle } from "./art";
import { MiniMap } from "./mini-map";
import { setDay, toggleDay, useDay } from "./use-day";

export function MyDay({ lang }: { lang: Lang }) {
  const day = useDay();
  if (!day) return null;
  if (!day.length)
    return (
      <>
        <p className="max-w-[55ch] text-xl leading-relaxed">{ui.myDayEmpty[lang]}</p>
        <Link href={`/${lang}`} className="btn btn-fill mt-6">{ui.browse[lang]}</Link>
      </>
    );
  const stops = nearestOrder(day.map((s) => PLACES.find((p) => p.slug === s)!));
  return (
    <div className="grid gap-10 *:min-w-0 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <p className="max-w-[55ch] text-xl leading-relaxed">{ui.myDayIntro[lang]}</p>
        <ol className="mt-8">
          {stops.map((p, i) => (
            <li key={p.slug}>
              {i > 0 && (
                <p className="ml-9 border-l-6 border-dotted border-night py-3 pl-6 font-semibold">+ {formatKm(distanceKm(stops[i - 1], p), lang)}</p>
              )}
              <div style={artStyle(p.slug)} className="grid grid-cols-[minmax(0,1fr)_7rem] items-end overflow-hidden rounded-3xl sm:grid-cols-[1fr_12rem]">
                <div className="self-center p-5">
                  <Link href={`/${lang}/places/${p.slug}`} className="[overflow-wrap:anywhere] font-display text-2xl font-extrabold leading-tight underline-offset-4 hover:underline md:text-3xl">{i + 1}. {p.name[lang]}</Link>
                  <div className="mt-1 flex flex-wrap gap-x-5">
                    {i > 0 && (
                      <button className="py-2.5 underline underline-offset-4" onClick={() => setDay([p.slug, ...day.filter((s) => s !== p.slug)])}>{ui.startHere[lang]}</button>
                    )}
                    <button className="py-2.5 underline underline-offset-4" onClick={() => toggleDay(p.slug)}>{ui.remove[lang]}</button>
                  </div>
                </div>
                <Art slug={p.slug} className="w-full" />
              </div>
            </li>
          ))}
        </ol>
        <a className="btn btn-fill mt-8" href={directionsUrl(stops)} target="_blank" rel="noreferrer">{ui.openRoute[lang]}</a>
      </div>
      <div className="relative h-96 overflow-hidden rounded-3xl bg-lilac lg:sticky lg:top-6 lg:h-[calc(100svh-3rem)]">
        <MiniMap places={stops} lang={lang} numbered />
      </div>
    </div>
  );
}
