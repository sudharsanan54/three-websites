"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { ui, type Lang } from "@/lib/i18n";

const ZONE = { timeZone: "Asia/Kolkata" } as const;
const everyMinute = (cb: () => void) => {
  const id = setInterval(cb, 10_000);
  return () => clearInterval(id);
};
const minute = () => Math.floor(Date.now() / 60_000);

/** The opening screen. Its sky follows the clock in Trichy, wherever the visitor is. */
export function Sky({ lang, children }: { lang: Lang; children: ReactNode }) {
  const now = useSyncExternalStore(everyMinute, minute, () => null);
  const date = now === null ? null : new Date(now * 60_000);
  const hour = date ? Number(new Intl.DateTimeFormat("en-GB", { ...ZONE, hour: "2-digit" }).format(date)) : 18;
  const sky = hour >= 7 && hour < 17 ? "day" : hour >= 19 || hour < 5 ? "night" : "dusk";
  return (
    <section data-sky={sky} className="sky relative overflow-hidden text-white">
      {children}
      <p className="absolute right-5 top-5 hidden font-semibold md:right-10 md:block">
        {date && `${new Intl.DateTimeFormat(lang === "ta" ? "ta-IN" : "en-IN", { ...ZONE, timeStyle: "short" }).format(date)} ${ui.now[lang]}`}
      </p>
    </section>
  );
}
