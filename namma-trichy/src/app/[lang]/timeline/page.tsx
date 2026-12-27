import type { Metadata } from "next";
import Link from "next/link";
import { Board } from "@/components/board";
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
    <>
      <Board text={ui.timeline} lang={lang} />
      <div className="mx-auto max-w-5xl px-5 py-12 md:px-10">
      <p className="max-w-[60ch] text-lg leading-relaxed">{ui.timelineIntro[lang]}</p>
      <ol className="track mt-10 py-8">
        {[...TIMELINE].sort((a, b) => a.year - b.year).map((e) => (
          <li key={e.when.en + e.text.en} className="pb-14 last:pb-0">
            <h2 className="pt-1 text-2xl font-bold leading-tight md:text-3xl">{e.when[lang]}</h2>
            <div className="mt-2 max-w-[62ch]">
              <p className="text-lg leading-relaxed">{e.text[lang]}</p>
              <SourceLine source={e.source} certainty={e.certainty} lang={lang} />
              {e.places?.map((slug) => (
                <Link key={slug} href={`/${lang}/places/${slug}`} className="link mr-5 inline-block py-2 font-semibold">
                  {PLACES.find((p) => p.slug === slug)!.name[lang]}
                </Link>
              ))}
            </div>
          </li>
        ))}
      </ol>
      </div>
    </>
  );
}
