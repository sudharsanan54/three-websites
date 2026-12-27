"use client";

import * as maplibre from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import type { Place } from "@/data/types";
import { ui, type Lang } from "@/lib/i18n";

const STYLE = "https://tiles.openfreemap.org/styles/positron";
const BLANK: maplibre.StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: "bg", type: "background", paint: { "background-color": "#dfe5e6" } }],
};

export default function CityMap({ places, lang, selected, onSelect }: { places: Place[]; lang: Lang; selected: string | null; onSelect: (slug: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<maplibre.Map>();
  const [problem, setProblem] = useState<"mapOffline" | "mapFailed" | null>(null);

  useEffect(() => {
    let instance: maplibre.Map | undefined;
    let cancelled = false;
    (async () => {
      let style = BLANK;
      try {
        const res = await fetch(STYLE);
        if (!res.ok) throw new Error();
        style = await res.json();
      } catch {
        if (!cancelled) setProblem("mapOffline");
      }
      if (cancelled || !box.current) return;
      try {
        maplibre.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        instance = new maplibre.Map({ container: box.current, style, center: [78.7, 10.83], zoom: 11, cooperativeGestures: true });
        instance.addControl(new maplibre.NavigationControl({ showCompass: false }));
        setMap(instance);
      } catch {
        setProblem("mapFailed");
      }
    })();
    return () => {
      cancelled = true;
      instance?.remove();
    };
  }, []);

  const key = places.map((p) => p.slug).join();
  useEffect(() => {
    if (!map) return;
    const visible = key.split(",");
    const shown = places.filter((p) => visible.includes(p.slug));
    const markers = shown.map((p) => {
      const el = document.createElement("button");
      el.className = "pin";
      el.lang = lang;
      el.innerHTML = "<i></i><span></span>";
      el.querySelector("span")!.textContent = p.name[lang];
      el.setAttribute("aria-label", p.name[lang]);
      el.addEventListener("click", () => onSelect(p.slug));
      el.dataset.slug = p.slug;
      return new maplibre.Marker({ element: el, anchor: "center" }).setLngLat([p.lng, p.lat]).addTo(map);
    });
    if (shown.length) {
      const bounds = new maplibre.LngLatBounds();
      shown.forEach((p) => bounds.extend([p.lng, p.lat]));
      map.fitBounds(bounds, { padding: 70, maxZoom: 14, duration: 0 });
    }
    return () => markers.forEach((m) => m.remove());
    // `key` stands in for `places`, which is a new array on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key, lang, onSelect]);

  useEffect(() => {
    box.current
      ?.querySelectorAll<HTMLElement>(".pin")
      .forEach((el) => el.setAttribute("data-selected", String(el.dataset.slug === selected)));
    const place = places.find((p) => p.slug === selected);
    if (map && place) map.easeTo({ center: [place.lng, place.lat], zoom: Math.max(map.getZoom(), 13), offset: [0, -60] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, selected, key]);

  return (
    <>
      {/* MapLibre's CSS sets position: relative on its container, so size it from a wrapper. */}
      <div role="region" aria-label={ui.map[lang]} className="absolute inset-0"><div ref={box} className="h-full" /></div>
      {problem && <p className="absolute left-3 top-3 max-w-[70%] rounded-md bg-white px-3 py-2 text-sm">{ui[problem][lang]}</p>}
    </>
  );
}
