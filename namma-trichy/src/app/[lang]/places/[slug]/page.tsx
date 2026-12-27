import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Board } from "@/components/board";
import { SourceLine } from "@/components/claim";
import { DayButton } from "@/components/day-button";
import { PLACES } from "@/data/places";
import { directionsUrl, distanceKm, formatKm } from "@/lib/geo";
import { ui, type Lang } from "@/lib/i18n";

export const dynamicParams = false;
export const generateStaticParams = () => PLACES.map(({ slug }) => ({ slug }));

type Props = PageProps<"/[lang]/places/[slug]">;
const load = async (params: Props["params"]) => {
  const { lang, slug } = await params;
  return { lang: lang as Lang, place: PLACES.find((p) => p.slug === slug) };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, place } = await load(params);
  return place ? { title: place.name[lang], description: place.summary[lang] } : {};
}

export default async function PlacePage({ params }: Props) {
  const { lang, place } = await load(params);
  if (!place) notFound();
  const near = PLACES.filter((p) => p !== place)
    .map((p) => ({ p, km: distanceKm(place, p) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, 3);

  return (
    <>
      <Board text={place.name} lang={lang} />
      <div className="grid gap-12 bg-white px-5 py-10 md:px-10 lg:grid-cols-[2fr_1fr] lg:gap-20">
        <section>
          <p className="max-w-[40ch] text-2xl font-semibold leading-snug md:text-3xl">{place.summary[lang]}</p>
          <h2 className="mt-10 text-2xl font-bold">{ui.known[lang]}</h2>
          <ul className="mt-2 max-w-[65ch]">
            {place.claims.map((c) => (
              <li key={c.text.en} className="border-t border-line py-5">
                <p className="text-lg leading-relaxed">{c.text[lang]}</p>
                <SourceLine {...c} lang={lang} />
              </li>
            ))}
          </ul>
        </section>
        <aside className="space-y-10">
          <div>
            <div className="flex flex-wrap gap-3">
              <a href={directionsUrl([place])} target="_blank" rel="noreferrer" title={ui.directionsNote[lang]} className="btn btn-line">{ui.directions[lang]}</a>
              <DayButton slug={place.slug} lang={lang} />
            </div>
            <p className="mt-5">{ui.position[lang]}: {place.lat.toFixed(4)}, {place.lng.toFixed(4)}</p>
            <SourceLine source={place.positionSource} certainty="stated" lang={lang} />
          </div>
          <div>
            <h2 className="text-2xl font-bold">{ui.nearby[lang]}</h2>
            <ul className="track mt-4 py-3">
              {near.map(({ p, km }) => (
                <li key={p.slug} className="pb-6 last:pb-0">
                  <Link href={`/${lang}/places/${p.slug}`} className="link font-semibold">{p.name[lang]}</Link>
                  <p className="text-muted">{formatKm(km, lang)}</p>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
