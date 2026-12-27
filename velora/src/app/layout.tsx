import type { Metadata } from "next";
import { Figtree, Marcellus } from "next/font/google";
import { Header } from "@/components/header";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const marcellus = Marcellus({ variable: "--font-marcellus", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: { default: "Velora", template: "%s | Velora" },
  description: "Six mechanical watches, made in small numbers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} ${marcellus.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line px-5 py-8 text-sm text-muted md:px-10">
          Velora is a fictional brand built as a demonstration. The watches don&apos;t exist, and no
          real payment is ever taken.
        </footer>
      </body>
    </html>
  );
}
