"use client";

import * as maplibre from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import type { Place } from "@/data/types";
import { ui, type Lang } from "@/lib/i18n";
import { ART } from "./art";

const STYLE = "https://tiles.openfreemap.org/styles/positron";
const BLANK: maplibre.StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: "bg", type: "background", paint: { "background-color": "#f4f0ff" } }],
};

/** The plain street style, with the rivers, parks and ground coloured in. */
function paint(style: maplibre.StyleSpecification) {
  for (const l of style.layers) {
    if (l.type === "background") l.paint = { "background-color": "#f4f0ff" };
    if (l.type !== "fill") continue;
    if (l.id.includes("water")) l.paint = { ...l.paint, "fill-color": "#5fd4e8" };
    if (/park|wood|grass/.test(l.id)) l.paint = { ...l.paint, "fill-color": "#bfe88f" };
  }
  return style;
}

type Props = {
  places: Place[];
  lang: Lang;
  selected?: string | null;
  onSelect: (slug: string) => void;
  /** Number the pins in the order given, instead of marking the selected one. */
  numbered?: boolean;
  /** Move to the selected place. Off where the neighbours should stay in view. */
  follow?: boolean;
};

export default function CityMap({ places, lang, selected = null, onSelect, numbered, follow = true }: Props) {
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
        style = paint(await res.json());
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
    const shown = places;
    const markers = shown.map((p, i) => {
      const el = document.createElement("button");
      el.className = "pin";
      el.lang = lang;
      el.innerHTML = "<i><b></b></i><span></span>";
      el.style.setProperty("--pin", ART[p.slug].bg);
      el.style.setProperty("--on", ART[p.slug].on);
      if (numbered) el.querySelector("b")!.textContent = String(i + 1);
      el.querySelector("span")!.textContent = p.name[lang];
      el.setAttribute("aria-label", p.name[lang]);
      el.addEventListener("click", () => onSelect(p.slug));
      el.dataset.slug = p.slug;
      return new maplibre.Marker({ element: el, anchor: "center" }).setLngLat([p.lng, p.lat]).addTo(map);
    });
    if (shown.length) {
      const bounds = new maplibre.LngLatBounds();
      shown.forEach((p) => bounds.extend([p.lng, p.lat]));
      map.fitBounds(bounds, { padding: map.getContainer().clientWidth < 600 ? 34 : 70, maxZoom: 14, duration: 0 });
    }
    return () => markers.forEach((m) => m.remove());
    // `key` stands in for `places`, which is a new array on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key, lang, onSelect, numbered]);

  useEffect(() => {
    box.current
      ?.querySelectorAll<HTMLElement>(".pin")
      .forEach((el) => el.setAttribute("data-selected", String(el.dataset.slug === selected)));
    const place = places.find((p) => p.slug === selected);
    if (map && place && follow) map.easeTo({ center: [place.lng, place.lat], zoom: Math.max(map.getZoom(), 13), offset: [0, -60] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, selected, key, follow]);

  return (
    <>
      {/* MapLibre's CSS sets position: relative on its container, so size it from a wrapper. */}
      <div role="region" aria-label={ui.map[lang]} className={`absolute inset-0 ${follow ? "" : "quiet"}`}><div ref={box} className="h-full" /></div>
      {problem && <p className="absolute left-3 top-3 max-w-[70%] rounded-md bg-white px-3 py-2 text-sm">{ui[problem][lang]}</p>}
    </>
  );
}
