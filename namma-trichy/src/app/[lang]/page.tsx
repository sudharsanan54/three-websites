import Link from "next/link";
import { Art } from "@/components/art";
import { Explorer } from "@/components/explorer";
import { Scene } from "@/components/scene";
import { Sky } from "@/components/sky";
import { ui, type Lang } from "@/lib/i18n";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = (await params).lang as Lang;
  const other = lang === "en" ? "ta" : "en";
  return (
    <>
      <Sky lang={lang}>
        <Scene />
        <div className="relative min-h-[max(38rem,calc(100svh-4rem))] px-5 pb-[21rem] pt-8 md:px-10 md:pb-0 md:pt-10">
          <h1 className="font-display text-[clamp(3.4rem,11vw,9.5rem)] font-extrabold leading-[0.9]">{ui.name[lang]}</h1>
          <p lang={other} className="mt-2 font-display text-[clamp(1.6rem,4vw,3.4rem)] font-bold leading-none text-gold">{ui.name[other]}</p>
          <p className="mt-4 max-w-[36ch] text-lg leading-snug md:text-xl">{ui.tagline[lang]}</p>
          <a href="#places" className="btn btn-gold mt-5">{ui.browse[lang]}</a>
        </div>
      </Sky>
      <Explorer lang={lang} />
      <div className="grid md:grid-cols-2">
        {(
          [
            ["timeline", ui.timeline, ui.timelineIntro, "kallanai", "bg-[#1f55d6] text-white"],
            ["my-day", ui.myDay, ui.myDayIntro, "railway-heritage-centre", "bg-[#35bfe0]"],
          ] as const
        ).map(([href, title, text, art, colour]) => (
          <Link key={href} href={`/${lang}/${href}`} className={`poster flex flex-col justify-between overflow-hidden ${colour}`}>
            <span className="p-6 md:p-10">
              <span className="block font-display text-5xl font-extrabold leading-none md:text-7xl">{title[lang]}</span>
              <span className="mt-3 block max-w-[46ch] text-lg leading-snug">{text[lang]}</span>
            </span>
            <Art slug={art} className="art w-full" />
          </Link>
        ))}
      </div>
    </>
  );
}
