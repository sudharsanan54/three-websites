"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { PLACES } from "@/data/places";
import type { Kind } from "@/data/types";
import { ui, type Lang } from "@/lib/i18n";
import { Art, artStyle } from "./art";
import { DayButton } from "./day-button";
import { Poster } from "./poster";

const CityMap = dynamic(() => import("./city-map"), { ssr: false });
const KINDS = [...new Set(PLACES.map((p) => p.kind))];

export function Explorer({ lang }: { lang: Lang }) {
  const [kind, setKind] = useState<Kind | "all">("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  // Matches either language, so an English search works on the Tamil page.
  const shown = PLACES.filter(
    (p) => (kind === "all" || p.kind === kind) && (!q || `${p.name.en} ${p.name.ta}`.toLowerCase().includes(q)),
  );
  const current = shown.find((p) => p.slug === selected);

  return (
    <>
      <section id="places" className="scroll-mt-4 px-5 py-14 md:px-10 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <h2 className="font-display text-5xl font-extrabold leading-none md:text-7xl">{ui.places[lang]}</h2>
          <input type="search" name="places" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={ui.search[lang]} placeholder={`${ui.search[lang]}…`} className="min-h-12 w-full rounded-full border-2 border-night px-5 pt-0.5 placeholder:text-muted sm:w-80" />
        </div>
        <div role="group" aria-label={ui.filter[lang]} className="mt-6 flex flex-wrap gap-2">
          {(["all", ...KINDS] as const).map((k) => (
            <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className="min-h-11 rounded-full bg-lilac px-5 pt-0.5 font-semibold hover:bg-line aria-pressed:bg-night aria-pressed:text-white">
              {(k === "all" ? ui.all : ui.kinds[k])[lang]}
            </button>
          ))}
        </div>
        {shown.length === 0 && <p role="status" className="mt-10 text-lg">{ui.noMatch[lang]}</p>}
        <ul className="mt-8 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-3">
          {shown.map((p) => (
            <li key={p.slug} className="enter">
              <Poster place={p} lang={lang} />
            </li>
          ))}
        </ul>
      </section>

      <section className="relative h-[80svh] min-h-[34rem] bg-lilac">
        <h2 className="sr-only">{ui.map[lang]}</h2>
        <CityMap places={shown} lang={lang} selected={current?.slug ?? null} onSelect={setSelected} />
        {current && (
          <div key={current.slug} style={artStyle(current.slug)} className="card absolute z-10 inset-x-3 bottom-3 max-w-sm overflow-hidden rounded-3xl md:left-10 md:bottom-10">
            <Art slug={current.slug} className="w-full max-md:hidden" />
            <div className="p-5">
              <h3 className="font-display text-2xl font-extrabold leading-tight">{current.name[lang]}</h3>
              <p className="mt-1 leading-snug">{current.summary[lang]}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link href={`/${lang}/places/${current.slug}`} className="btn btn-line">{ui.read[lang]}</Link>
                <DayButton slug={current.slug} lang={lang} />
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
