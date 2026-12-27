import type { Metadata } from "next";
import Link from "next/link";
import { SourceLine } from "@/components/claim";
import { PLACES } from "@/data/places";
import { TIMELINE } from "@/data/timeline";
import { ui, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/timeline">): Promise<Metadata> {
  return { title: ui.timeline[(await params).lang as Lang] };
}

export default async function TimelinePage({ params }: PageProps<"/[lang]/timeline">) {
  const lang = (await params).lang as Lang;
  return (
    <div className="px-5 py-10 md:px-10">
      <h1 className="text-6xl font-extrabold md:text-8xl">{ui.timeline[lang]}</h1>
      <p className="mt-4 max-w-[60ch] text-lg leading-relaxed">{ui.timelineIntro[lang]}</p>
      <ol className="mt-12">
        {[...TIMELINE].sort((a, b) => a.year - b.year).map((e) => (
          <li key={e.when.en + e.text.en} className="grid gap-x-10 gap-y-2 border-t border-line py-7 md:grid-cols-[minmax(14rem,1fr)_2.4fr]">
            <h2 className="text-3xl font-bold leading-tight text-kaavi md:text-4xl">{e.when[lang]}</h2>
            <div className="max-w-[62ch]">
              <p className="text-lg leading-relaxed">{e.text[lang]}</p>
              <SourceLine source={e.source} certainty={e.certainty} lang={lang} />
              {e.places?.map((slug) => (
                <Link key={slug} href={`/${lang}/places/${slug}`} className="mr-5 inline-block py-2 font-semibold text-river underline underline-offset-4">
                  {PLACES.find((p) => p.slug === slug)!.name[lang]}
                </Link>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
