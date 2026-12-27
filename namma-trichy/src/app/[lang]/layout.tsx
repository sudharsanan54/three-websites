import type { Metadata } from "next";
import { Hind_Madurai } from "next/font/google";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { LANGS, isLang, ui } from "@/lib/i18n";
import "../globals.css";

const hind = Hind_Madurai({ variable: "--font-hind", subsets: ["latin", "tamil"], weight: ["400", "600", "700"] });

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const name = ui.name[lang];
  return { title: { default: name, template: `%s | ${name}` }, description: ui.tagline[lang] };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} className={`${hind.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="btn btn-fill sr-only z-20 focus:not-sr-only focus:absolute focus:px-5">{ui.skip[lang]}</a>
        <Header lang={lang} />
        <main id="main" className="flex-1">{children}</main>
        <footer className="px-5 py-8 text-sm text-muted md:px-10">
          <p className="max-w-[75ch]">{ui.footer[lang]}</p>
        </footer>
      </body>
    </html>
  );
}
