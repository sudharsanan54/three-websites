import type { Metadata } from "next";
import { Anek_Latin, Anek_Tamil } from "next/font/google";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { LANGS, isLang, ui } from "@/lib/i18n";
import "../globals.css";

const latin = Anek_Latin({ variable: "--font-anek-latin", subsets: ["latin"] });
const tamil = Anek_Tamil({ variable: "--font-anek-tamil", subsets: ["tamil"] });

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const name = lang === "ta" ? "நம்ம திருச்சி" : "Namma Trichy";
  return { title: { default: name, template: `%s | ${name}` }, description: ui.tagline[lang] };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} className={`${latin.variable} ${tamil.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <Header lang={lang} />
        <main className="flex-1">{children}</main>
        <footer className="px-5 py-8 text-sm text-muted md:px-10">
          <p className="max-w-[75ch]">{ui.footer[lang]}</p>
        </footer>
        <div className="kaavi h-3" />
      </body>
    </html>
  );
}
