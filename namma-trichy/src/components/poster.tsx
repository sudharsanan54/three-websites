import Link from "next/link";
import type { Place } from "@/data/types";
import type { Lang } from "@/lib/i18n";
import { Art, artStyle } from "./art";

/** A place as a painted poster, linking to its page. */
export function Poster({ place, lang, note }: { place: Place; lang: Lang; note?: string }) {
  return (
    <Link href={`/${lang}/places/${place.slug}`} style={artStyle(place.slug)} className="poster group flex h-full flex-col justify-between overflow-hidden rounded-3xl focus-visible:outline-night">
      <span className="p-3 pb-2 md:p-6 md:pb-3">
        <span className="block [overflow-wrap:anywhere] font-display text-[4.1vw] font-extrabold leading-[1.1] sm:text-2xl lg:text-3xl">{place.name[lang]}</span>
        <span className="mt-2 block leading-snug max-md:hidden">{place.summary[lang]}</span>
        {note && <span className="mt-1 block font-semibold">{note}</span>}
      </span>
      <Art slug={place.slug} className="art w-full" />
    </Link>
  );
}
