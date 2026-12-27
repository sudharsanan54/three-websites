"use client";

import Link from "next/link";
import { PLACES } from "@/data/places";
import { directionsUrl, distanceKm, formatKm, nearestOrder } from "@/lib/geo";
import { ui, type Lang } from "@/lib/i18n";
import { setDay, toggleDay, useDay } from "./use-day";

export function MyDay({ lang }: { lang: Lang }) {
  const day = useDay();
  if (!day) return null;
  if (!day.length)
    return (
      <>
        <p className="mt-6 max-w-[55ch] text-lg leading-relaxed">{ui.myDayEmpty[lang]}</p>
        <Link href={`/${lang}`} className="btn btn-fill mt-6">{ui.browse[lang]}</Link>
      </>
    );
  const stops = nearestOrder(day.map((s) => PLACES.find((p) => p.slug === s)!));
  return (
    <>
      <p className="mt-6 max-w-[55ch] text-lg leading-relaxed">{ui.myDayIntro[lang]}</p>
      <ol className="mt-8 max-w-3xl border-t border-line">
        {stops.map((p, i) => (
          <li key={p.slug} className="grid grid-cols-[2.5rem_1fr] items-baseline gap-x-3 border-b border-line py-4 sm:grid-cols-[2.5rem_1fr_auto]">
            <span className="text-3xl font-bold text-kaavi">{i + 1}</span>
            <div>
              <Link href={`/${lang}/places/${p.slug}`} className="text-xl font-semibold underline-offset-4 hover:underline">{p.name[lang]}</Link>
              {i > 0 && <p className="text-muted">+ {formatKm(distanceKm(stops[i - 1], p), lang)}</p>}
            </div>
            <div className="col-start-2 flex gap-5 sm:col-start-auto">
              {i > 0 && (
                <button className="py-2 underline underline-offset-4" onClick={() => setDay([p.slug, ...day.filter((s) => s !== p.slug)])}>{ui.startHere[lang]}</button>
              )}
              <button className="py-2 underline underline-offset-4" onClick={() => toggleDay(p.slug)}>{ui.remove[lang]}</button>
            </div>
          </li>
        ))}
      </ol>
      <a className="btn btn-fill mt-8" href={directionsUrl(stops)} target="_blank" rel="noreferrer">{ui.openRoute[lang]}</a>
    </>
  );
}
