import type { Lang, Text } from "@/lib/i18n";

/** The page heading as a station board, always in both scripts. */
export function Board({ text, lang }: { text: Text; lang: Lang }) {
  const other = lang === "en" ? "ta" : "en";
  const size = Math.max(text.en.length, text.ta.length) > 22
    ? ["text-3xl md:text-5xl lg:text-6xl", "text-xl md:text-3xl lg:text-4xl"]
    : ["text-4xl md:text-7xl lg:text-8xl", "text-2xl md:text-5xl lg:text-6xl"];
  return (
    <div className="border-b-8 border-ink px-5 pt-2 md:px-10">
      <div className="board px-5 pb-5 pt-7 text-center font-bold md:px-10 md:pb-8 md:pt-11">
        <h1 className={`leading-[1.1] ${size[0]}`}>{text[lang]}</h1>
        <p lang={other} className={`mt-2 leading-[1.15] md:mt-3 ${size[1]}`}>{text[other]}</p>
      </div>
    </div>
  );
}
