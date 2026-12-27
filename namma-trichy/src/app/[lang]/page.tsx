import { Explorer } from "@/components/explorer";
import { Kolam } from "@/components/kolam";
import { ui, type Lang } from "@/lib/i18n";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = (await params).lang as Lang;
  return (
    <>
      <section className="grid items-end gap-6 px-5 pb-10 pt-8 md:grid-cols-[1fr_auto] md:px-10">
        <div>
          <h1 className={`font-extrabold leading-none tracking-tight ${lang === "ta" ? "text-[clamp(3rem,9vw,8rem)]" : "text-[clamp(3.5rem,12vw,11rem)]"}`}>
            {lang === "ta" ? "நம்ம திருச்சி" : "Namma Trichy"}
          </h1>
          <p className="mt-4 max-w-[52ch] text-xl leading-relaxed">{ui.tagline[lang]}</p>
        </div>
        <Kolam seed="namma-trichy" size={7} className="hidden size-60 text-kaavi md:block" />
      </section>
      <Explorer lang={lang} />
    </>
  );
}
