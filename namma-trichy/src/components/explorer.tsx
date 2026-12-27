"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { PLACES } from "@/data/places";
import type { Kind } from "@/data/types";
import { ui, type Lang } from "@/lib/i18n";
import { DayButton } from "./day-button";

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
    <section className="grid bg-white lg:h-[46rem] lg:grid-cols-[1fr_27rem]">
      <div className="relative h-[55vh] bg-platform lg:h-full">
        <CityMap places={shown} lang={lang} selected={current?.slug ?? null} onSelect={setSelected} />
        {current && (
          <div className="absolute inset-x-3 bottom-3 max-w-md rounded-2xl border-4 border-ink bg-board p-5 md:left-5 md:right-auto">
            <h2 className="text-2xl font-bold leading-tight">{current.name[lang]}</h2>
            <p className="mt-1 leading-relaxed">{current.summary[lang]}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={`/${lang}/places/${current.slug}`} className="btn btn-line">{ui.read[lang]}</Link>
              <DayButton slug={current.slug} lang={lang} />
            </div>
          </div>
        )}
      </div>
      <div className="flex min-h-0 flex-col">
        <div className="space-y-3 border-b border-line p-5">
          <input type="search" name="places" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={ui.search[lang]} placeholder={ui.search[lang]} className="w-full rounded-md border-2 border-muted px-3 py-2.5 placeholder:text-muted" />
          <div role="group" aria-label={ui.filter[lang]} className="flex flex-wrap gap-2">
            {(["all", ...KINDS] as const).map((k) => (
              <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className="min-h-11 rounded-md border border-muted px-3 hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
                {(k === "all" ? ui.all : ui.kinds[k])[lang]}
              </button>
            ))}
          </div>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {shown.length === 0 && <li className="p-5 text-muted">{ui.noMatch[lang]}</li>}
          {shown.map((p) => (
            <li key={p.slug} className="border-b border-line">
              <button aria-pressed={p.slug === selected} onClick={() => setSelected(p.slug)} className="w-full px-5 py-4 text-left hover:bg-platform aria-pressed:bg-board">
                <span className="block text-lg font-semibold">{p.name[lang]}</span>
                <span className="block leading-snug">{p.summary[lang]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
