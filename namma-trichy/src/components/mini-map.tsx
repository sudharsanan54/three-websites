"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import type { Place } from "@/data/types";
import type { Lang } from "@/lib/i18n";

const CityMap = dynamic(() => import("./city-map"), { ssr: false });

/** A map whose pins open the place's page. */
export function MiniMap({ lang, ...rest }: { places: Place[]; lang: Lang; selected?: string; numbered?: boolean }) {
  const router = useRouter();
  const open = useCallback((slug: string) => router.push(`/${lang}/places/${slug}`), [router, lang]);
  return <CityMap lang={lang} follow={false} onSelect={open} {...rest} />;
}
