"use client";

import { ui, type Lang } from "@/lib/i18n";
import { toggleDay, useDay } from "./use-day";

export function DayButton({ slug, lang }: { slug: string; lang: Lang }) {
  const saved = useDay()?.includes(slug) ?? false;
  return (
    <button className={`btn ${saved ? "btn-line" : "btn-fill"}`} onClick={() => toggleDay(slug)}>
      {(saved ? ui.remove : ui.add)[lang]}
    </button>
  );
}
