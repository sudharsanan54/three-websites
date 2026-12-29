import type { Metadata } from "next";
import { Auto, Palm } from "@/components/art";
import { MyDay } from "@/components/my-day";
import { ui, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/my-day">): Promise<Metadata> {
  return { title: ui.myDay[(await params).lang as Lang] };
}

export default async function MyDayPage({ params }: PageProps<"/[lang]/my-day">) {
  const lang = (await params).lang as Lang;
  const other = lang === "en" ? "ta" : "en";
  return (
    <>
      <section className="relative overflow-hidden bg-gold px-5 pb-64 pt-12 md:px-10 md:pt-16">
        <h1 className="font-display text-6xl font-extrabold leading-none md:text-8xl">{ui.myDay[lang]}</h1>
        <p lang={other} className="mt-2 font-display text-3xl font-bold text-pink md:text-4xl">{ui.myDay[other]}</p>
        <svg aria-hidden viewBox="0 0 1200 190" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-48 w-full overflow-visible">
          <path d="M0 110Q300 50 620 100T1200 84V190H0Z" fill="#8fd44a" />
          {[80, 330, 560, 800, 1090].map((x, i) => <Palm key={x} x={x} y={132} h={96 + (i % 3) * 16} lean={i % 2 ? -1 : 1} />)}
          <path d="M0 130h1200v60H0Z" fill="#1c1650" />
          <path d="M0 162h1200" stroke="#fff" strokeWidth="5" strokeDasharray="34 26" />
          <g className="drive"><Auto x={0} y={158} s={0.95} /></g>
        </svg>
      </section>
      <div className="px-5 py-12 md:px-10">
        <MyDay lang={lang} />
      </div>
    </>
  );
}
