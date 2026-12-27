"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ui, type Lang } from "@/lib/i18n";
import { useDay } from "./use-day";

export function Header({ lang }: { lang: Lang }) {
  const path = usePathname();
  const other = lang === "en" ? "ta" : "en";
  const count = useDay()?.length ?? 0;
  const links = [
    [`/${lang}`, ui.places[lang]],
    [`/${lang}/timeline`, ui.timeline[lang]],
    [`/${lang}/my-day`, `${ui.myDay[lang]}${count ? ` (${count})` : ""}`],
  ];
  return (
    <header>
      <div className="kaavi h-3" />
      <div className="flex flex-wrap items-center gap-x-7 px-5 py-3 md:px-10">
        <Link href={`/${lang}`} className="py-2 text-xl font-bold">
          {lang === "ta" ? "நம்ம திருச்சி" : "Namma Trichy"}
        </Link>
        <nav className="order-last flex w-full flex-wrap items-center gap-x-5 md:order-none md:ml-auto md:w-auto md:gap-x-7">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className="py-2.5 decoration-kaavi decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline">
              {label}
            </Link>
          ))}
        </nav>
        <Link href={path.replace(/^\/(en|ta)/, `/${other}`)} lang={other} hrefLang={other} className="ml-auto py-2.5 font-semibold text-kaavi md:ml-0">
          {other === "ta" ? "தமிழ்" : "English"}
        </Link>
      </div>
    </header>
  );
}
