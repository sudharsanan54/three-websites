import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SourceLine } from "@/components/claim";
import { DayButton } from "@/components/day-button";
import { Kolam } from "@/components/kolam";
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
  const other = lang === "en" ? "ta" : "en";
  const near = PLACES.filter((p) => p !== place)
    .map((p) => ({ p, km: distanceKm(place, p) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, 3);

  return (
    <>
      <section className="grid overflow-hidden bg-kaavi text-white md:grid-cols-[1.5fr_1fr]">
        <div className="self-end px-5 py-10 md:px-10 md:py-14">
          <h1 className={`font-extrabold ${lang === "ta" ? "text-4xl leading-tight md:text-6xl" : "text-5xl leading-[1.05] md:text-7xl"}`}>{place.name[lang]}</h1>
          <p lang={other} className="mt-3 text-2xl">{place.name[other]}</p>
          <p className="mt-6 max-w-[48ch] text-xl leading-relaxed">{place.summary[lang]}</p>
        </div>
        <Kolam seed={place.slug} className="mx-auto w-72 p-6 md:w-full md:max-w-md md:p-8" />
      </section>
      <div className="grid gap-12 px-5 py-12 md:px-10 lg:grid-cols-[2fr_1fr]">
        <section>
          <h2 className="text-3xl font-bold">{ui.known[lang]}</h2>
          <ul className="mt-4 max-w-[65ch]">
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
            <ul className="mt-3">
              {near.map(({ p, km }) => (
                <li key={p.slug} className="border-t border-line">
                  <Link href={`/${lang}/places/${p.slug}`} className="flex justify-between gap-4 py-3 underline-offset-4 hover:underline">
                    <span>{p.name[lang]}</span>
                    <span className="shrink-0 text-muted">{formatKm(km, lang)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
