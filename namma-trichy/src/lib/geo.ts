type Point = { lat: number; lng: number };

/** Great-circle distance in kilometres. */
export function distanceKm(a: Point, b: Point): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Keeps the first stop, then always goes to the closest one left. */
export function nearestOrder<T extends Point>(stops: T[]): T[] {
  const left = stops.slice(1);
  const route = stops.slice(0, 1);
  while (left.length) {
    const here = route[route.length - 1];
    const next = left.reduce((best, s) => (distanceKm(here, s) < distanceKm(here, best) ? s : best));
    left.splice(left.indexOf(next), 1);
    route.push(next);
  }
  return route;
}

export const formatKm = (km: number, lang: "en" | "ta") =>
  `${km < 10 ? km.toFixed(1) : Math.round(km)} ${lang === "ta" ? "கி.மீ." : "km"}`;

export function directionsUrl(stops: Point[]): string {
  const at = (p: Point) => `${p.lat},${p.lng}`;
  const q = new URLSearchParams({ api: "1", destination: at(stops[stops.length - 1]) });
  if (stops.length > 1) q.set("origin", at(stops[0]));
  if (stops.length > 2) q.set("waypoints", stops.slice(1, -1).map(at).join("|"));
  return `https://www.google.com/maps/dir/?${q}`;
}
