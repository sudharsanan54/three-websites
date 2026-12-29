import { SOURCES, type SourceId } from "@/data/sources";
import type { Certainty } from "@/data/types";
import { ui, type Lang } from "@/lib/i18n";

export function SourceLine({ source, certainty, lang }: { source: SourceId; certainty: Certainty; lang: Lang }) {
  return (
    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 text-sm">
      {certainty !== "stated" && <span className="rounded-full bg-night px-3 pb-0.5 pt-1 font-semibold text-white">{ui[certainty][lang]}</span>}
      <a href={SOURCES[source].url} target="_blank" rel="noreferrer" className="py-1 underline underline-offset-4 hover:decoration-2">
        {ui.source[lang]}: {SOURCES[source].title}
      </a>
    </p>
  );
}
