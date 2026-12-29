import { describe, expect, it } from "vitest";
import { directionsUrl, distanceKm, nearestOrder } from "@/lib/geo";
import { ui } from "@/lib/i18n";
import { ART, BANDS } from "../components/art";
import { PLACES } from "./places";
import { SOURCES } from "./sources";
import { TIMELINE } from "./timeline";

const TAMIL = /[\u0B80-\u0BFF]/;
const place = (slug: string) => PLACES.find((p) => p.slug === slug)!;

/** Every { en, ta } pair anywhere in the data. */
function texts(value: unknown): { en: string; ta: string }[] {
  if (typeof value !== "object" || value === null) return [];
  if ("en" in value && "ta" in value) return [value as { en: string; ta: string }];
  return Object.values(value).flatMap(texts);
}

describe("content", () => {
  it("has English and Tamil for every string", () => {
    const years = /^[\d–]+$/;
    for (const t of texts([PLACES, TIMELINE, ui])) {
      expect(t.en).toBeTruthy();
      expect(TAMIL.test(t.en), t.en).toBe(false);
      expect(TAMIL.test(t.ta) || years.test(t.ta), t.ta).toBe(true);
    }
  });
  it("cites a source for every claim, and uses every source", () => {
    const used = new Set([...PLACES.flatMap((p) => [p.positionSource, ...p.claims.map((c) => c.source)]), ...TIMELINE.map((e) => e.source)]);
    expect([...used].sort()).toEqual(Object.keys(SOURCES).sort());
    expect(PLACES.every((p) => p.claims.length >= 2)).toBe(true);
  });
  it("has unique slugs and valid links from the timeline", () => {
    const slugs = PLACES.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const e of TIMELINE) for (const s of e.places ?? []) expect(slugs).toContain(s);
  });
  it("puts every place within 20 km of the Rockfort", () => {
    for (const p of PLACES) expect(distanceKm(place("rockfort"), p), p.slug).toBeLessThan(20);
  });
});

describe("my day", () => {
  it("matches the published distance to Kallanai (14 to 15 km by road)", () => {
    const km = distanceKm(place("rockfort"), place("kallanai"));
    expect(km).toBeGreaterThan(12);
    expect(km).toBeLessThan(15);
  });
  it("keeps the first stop and then goes to the nearest", () => {
    const route = nearestOrder(["srirangam", "kallanai", "rockfort", "thiruvanaikaval"].map(place));
    expect(route.map((p) => p.slug)).toEqual(["srirangam", "thiruvanaikaval", "rockfort", "kallanai"]);
  });
  it("builds directions with stops in order", () => {
    const url = new URL(directionsUrl([{ lat: 1, lng: 2 }, { lat: 3, lng: 4 }, { lat: 5, lng: 6 }]));
    expect(Object.fromEntries(url.searchParams)).toEqual({ api: "1", origin: "1,2", waypoints: "3,4", destination: "5,6" });
  });
});

it("draws every place, in colours its text can be read on", () => {
  const light = (hex: string) => {
    const [r, g, b] = (hex.length === 4 ? hex.replace(/\w/g, "$&$&") : hex)
      .match(/\w\w/g)!
      .map((v) => parseInt(v, 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  for (const { slug } of PLACES) expect(ART[slug], slug).toBeDefined();
  for (const [bg, on] of [...BANDS, ...Object.values(ART).map((a) => [a.bg, a.on])])
    expect(contrast(bg, on), bg).toBeGreaterThanOrEqual(4.5);
});
