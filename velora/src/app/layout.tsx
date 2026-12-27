import type { Metadata } from "next";
import { Hedvig_Letters_Sans, Hedvig_Letters_Serif } from "next/font/google";
import { Header } from "@/components/header";
import "./globals.css";

const sans = Hedvig_Letters_Sans({ variable: "--font-hedvig-sans", subsets: ["latin"], weight: "400" });
const serif = Hedvig_Letters_Serif({ variable: "--font-hedvig-serif", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: { default: "Velora", template: "%s | Velora" },
  description: "Six mechanical watches, made in small numbers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="btn sr-only z-20 focus:not-sr-only focus:absolute focus:px-7">
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <footer className="px-5 py-10 text-sm text-muted md:px-10">
          <p className="max-w-[60ch]">
            Velora is a fictional brand built as a demonstration. The watches don&apos;t exist, and
            no real payment is ever taken.
          </p>
        </footer>
      </body>
    </html>
  );
}
