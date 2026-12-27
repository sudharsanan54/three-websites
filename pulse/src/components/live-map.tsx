"use client";

import * as maplibre from "maplibre-gl";
import { useEffect, useRef, useState } from "react";

type Pin = { id: string; label: string; me: boolean; lat: number; lng: number };

const STYLE = "https://tiles.openfreemap.org/styles/positron";
const BLANK: maplibre.StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: "bg", type: "background", paint: { "background-color": "#d3e2e6" } }],
};

export default function LiveMap({ pins }: { pins: Pin[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<maplibre.Map>();
  const [note, setNote] = useState("");
  const markers = useRef(new Map<string, maplibre.Marker>());
  const start = useRef(pins[0]);

  useEffect(() => {
    let instance: maplibre.Map | undefined;
    let cancelled = false;
    const placed = markers.current;
    (async () => {
      let style = BLANK;
      try {
        const res = await fetch(STYLE);
        if (!res.ok) throw new Error();
        style = await res.json();
      } catch {
        if (!cancelled) setNote("Street map unavailable. Positions are still correct relative to each other.");
      }
      if (cancelled || !box.current) return;
      try {
        maplibre.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        instance = new maplibre.Map({
          container: box.current,
          style,
          center: [start.current.lng, start.current.lat],
          zoom: 14,
          attributionControl: { compact: true },
        });
        instance.addControl(new maplibre.NavigationControl({ showCompass: false }));
        setMap(instance);
      } catch {
        setNote("This browser can't draw the map. Positions are listed below.");
      }
    })();
    return () => {
      cancelled = true;
      placed.clear();
      instance?.remove();
    };
  }, []);

  const ids = pins.map((p) => p.id).sort().join();
  useEffect(() => {
    if (!map) return;
    for (const p of pins) {
      let marker = markers.current.get(p.id);
      if (!marker) {
        const el = document.createElement("div");
        el.className = "pin";
        el.dataset.me = String(p.me);
        marker = new maplibre.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(map);
        markers.current.set(p.id, marker);
      }
      marker.getElement().textContent = p.label;
      marker.setLngLat([p.lng, p.lat]);
    }
    for (const [id, marker] of markers.current) {
      if (!pins.some((p) => p.id === id)) {
        marker.remove();
        markers.current.delete(id);
      }
    }
  }, [map, pins]);

  // Reframe only when someone starts or stops, so it doesn't fight the user's panning.
  const latest = useRef(pins);
  useEffect(() => {
    latest.current = pins;
  });
  useEffect(() => {
    if (!map || !ids) return;
    const bounds = new maplibre.LngLatBounds();
    latest.current.forEach((p) => bounds.extend([p.lng, p.lat]));
    map.fitBounds(bounds, { padding: { top: 80, left: 80, right: 80, bottom: Math.min(300, map.getContainer().clientHeight / 2) }, maxZoom: 15, duration: 0 });
  }, [map, ids]);

  return (
    <>
      {/* MapLibre's CSS sets position: relative on its container, so size it from a wrapper. */}
      <div role="region" aria-label="Map of shared locations" className="absolute inset-0">
        <div ref={box} className="h-full" />
      </div>
      {note && <p className="absolute left-3 right-14 top-3 rounded-xl bg-panel p-3 text-sm">{note}</p>}
    </>
  );
}
