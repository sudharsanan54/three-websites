import type { Metadata, Viewport } from "next";
import { Baloo_Thambi_2, Hind_Madurai } from "next/font/google";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { LANGS, isLang, ui } from "@/lib/i18n";
import "../globals.css";
import "../motion.css";

const hind = Hind_Madurai({ variable: "--font-hind", subsets: ["latin", "tamil"], weight: ["400", "600", "700"] });
const baloo = Baloo_Thambi_2({ variable: "--font-baloo", subsets: ["latin", "tamil"], weight: ["700", "800"] });

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export const viewport: Viewport = { themeColor: "#1c1650" };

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
    <html lang={lang} className={`${hind.variable} ${baloo.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="btn btn-fill sr-only z-20 focus:not-sr-only focus:absolute focus:px-5">{ui.skip[lang]}</a>
        <Header lang={lang} />
        <main id="main" className="flex-1">{children}</main>
        <footer className="bg-night px-5 py-8 text-sm text-white md:px-10">
          <p className="max-w-[75ch]">{ui.footer[lang]}</p>
        </footer>
      </body>
    </html>
  );
}
