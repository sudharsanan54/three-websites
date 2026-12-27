import { Board } from "@/components/board";
import { Explorer } from "@/components/explorer";
import { ui, type Lang } from "@/lib/i18n";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = (await params).lang as Lang;
  return (
    <>
      <Board text={ui.name} lang={lang} />
      <div className="bg-white px-5 py-6 md:px-10">
        <p className="max-w-[60ch] text-xl leading-relaxed">{ui.tagline[lang]}</p>
      </div>
      <Explorer lang={lang} />
    </>
  );
}
