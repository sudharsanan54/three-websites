import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Art, artStyle } from "@/components/art";
import { SourceLine } from "@/components/claim";
import { DayButton } from "@/components/day-button";
import { MiniMap } from "@/components/mini-map";
import { Poster } from "@/components/poster";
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

  const other = lang === "en" ? "ta" : "en";
  return (
    <>
      <section style={artStyle(place.slug)} className="grid overflow-hidden md:min-h-[34rem] md:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col justify-center px-5 py-10 md:px-10">
          <h1 className="font-display text-5xl font-extrabold leading-[0.95] lg:text-7xl">{place.name[lang]}</h1>
          <p lang={other} className="mt-3 font-display text-2xl font-bold leading-tight lg:text-3xl">{place.name[other]}</p>
          <p className="mt-6 max-w-[34ch] text-xl leading-snug lg:text-2xl">{place.summary[lang]}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <DayButton slug={place.slug} lang={lang} />
            <a href={directionsUrl([place])} target="_blank" rel="noreferrer" title={ui.directionsNote[lang]} className="btn btn-line">{ui.directions[lang]}</a>
          </div>
        </div>
        <Art slug={place.slug} className="w-full self-end md:[mask-image:linear-gradient(to_right,transparent,#000_16%)]" />
      </section>
      <div className="grid gap-12 px-5 py-14 md:px-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <section>
          <h2 className="font-display text-4xl font-extrabold leading-none md:text-5xl">{ui.known[lang]}</h2>
          <ul className="mt-5 max-w-[62ch]">
            {place.claims.map((c) => (
              <li key={c.text.en} className="border-t-2 border-line py-5">
                <p className="text-xl leading-relaxed">{c.text[lang]}</p>
                <SourceLine {...c} lang={lang} />
              </li>
            ))}
          </ul>
        </section>
        <div>
          <div className="relative h-96 overflow-hidden rounded-3xl bg-lilac lg:h-[30rem]">
            <MiniMap places={[place, ...near.map((n) => n.p)]} lang={lang} selected={place.slug} />
          </div>
          <p className="mt-4">{ui.position[lang]}: {place.lat.toFixed(4)}, {place.lng.toFixed(4)}</p>
          <SourceLine source={place.positionSource} certainty="stated" lang={lang} />
        </div>
      </div>
      <section className="bg-lilac px-5 py-14 md:px-10">
        <h2 className="font-display text-4xl font-extrabold leading-none md:text-5xl">{ui.nearby[lang]}</h2>
        <ul className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          {near.map(({ p, km }) => (
            <li key={p.slug} className="enter max-md:last:hidden">
              <Poster place={p} lang={lang} note={formatKm(km, lang)} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
