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
        <p className="max-w-[55ch] text-lg leading-relaxed">{ui.myDayEmpty[lang]}</p>
        <Link href={`/${lang}`} className="btn btn-fill mt-6">{ui.browse[lang]}</Link>
      </>
    );
  const stops = nearestOrder(day.map((s) => PLACES.find((p) => p.slug === s)!));
  return (
    <>
      <p className="max-w-[55ch] text-lg leading-relaxed">{ui.myDayIntro[lang]}</p>
      <ol className="track mt-10 py-6">
        {stops.map((p, i) => (
          <li key={p.slug} data-stop={i + 1} className="flex flex-wrap items-baseline justify-between gap-x-6 pb-12 last:pb-0">
            <div>
              <Link href={`/${lang}/places/${p.slug}`} className="text-2xl font-bold underline-offset-4 hover:underline">{p.name[lang]}</Link>
              {i > 0 && <p className="text-muted">+ {formatKm(distanceKm(stops[i - 1], p), lang)}</p>}
            </div>
            <div className="flex gap-5">
              {i > 0 && (
                <button className="link py-2" onClick={() => setDay([p.slug, ...day.filter((s) => s !== p.slug)])}>{ui.startHere[lang]}</button>
              )}
              <button className="link py-2" onClick={() => toggleDay(p.slug)}>{ui.remove[lang]}</button>
            </div>
          </li>
        ))}
      </ol>
      <a className="btn btn-fill mt-8" href={directionsUrl(stops)} target="_blank" rel="noreferrer">{ui.openRoute[lang]}</a>
    </>
  );
}
