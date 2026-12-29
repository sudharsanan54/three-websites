"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ui, type Lang } from "@/lib/i18n";
import { useState } from "react";
import { useDay } from "./use-day";

export function Header({ lang }: { lang: Lang }) {
  const path = usePathname();
  const other = lang === "en" ? "ta" : "en";
  const count = useDay()?.length ?? 0;
  const [still, setStill] = useState(false);
  const links = [
    [`/${lang}`, ui.places[lang]],
    [`/${lang}/timeline`, ui.timeline[lang]],
    [`/${lang}/my-day`, `${ui.myDay[lang]}${count ? ` (${count})` : ""}`],
  ];
  return (
    <header className="relative z-10 bg-night text-white">
      <div className="flex flex-wrap items-center gap-x-6 px-5 py-2.5 md:px-10">
        <Link href={`/${lang}`} className="py-1 font-display text-2xl font-extrabold text-gold">
          {ui.name[lang]}
        </Link>
        <nav className="order-last flex w-full flex-wrap items-center gap-x-5 md:order-none md:ml-auto md:w-auto md:gap-x-7">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className="py-2.5 decoration-gold decoration-4 underline-offset-8 hover:underline aria-[current=page]:underline">
              {label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          aria-label={(still ? ui.play : ui.pause)[lang]}
          title={(still ? ui.play : ui.pause)[lang]}
          onClick={() => {
            document.documentElement.toggleAttribute("data-still", !still);
            setStill(!still);
          }}
          className="ml-auto grid size-11 place-items-center rounded-full hover:bg-white/15 motion-reduce:hidden md:ml-0"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
            <path d={still ? "M7 4l13 8-13 8Z" : "M6 4h4v16H6ZM14 4h4v16h-4Z"} />
          </svg>
        </button>
        <Link href={path.replace(/^\/(en|ta)/, `/${other}`)} lang={other} hrefLang={other} className="py-2.5 font-semibold motion-reduce:ml-auto underline decoration-gold decoration-2 underline-offset-4">
          {other === "ta" ? "தமிழ்" : "English"}
        </Link>
      </div>
    </header>
  );
}
