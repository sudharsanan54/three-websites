import type { Metadata, Viewport } from "next";
import { Reddit_Sans } from "next/font/google";
import "./globals.css";

const reddit = Reddit_Sans({ variable: "--font-reddit", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pulse",
  description: "Group chat with live location that stays off until you turn it on.",
};
export const viewport: Viewport = { themeColor: "#e4eaec" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${reddit.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
