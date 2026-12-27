/**
 * A sikku kolam: one looping line around a grid of dots. At the midpoint between two
 * neighbouring dots the line either crosses or turns back. Those choices come from the
 * seed and are mirrored four ways, so each seed gets its own symmetric pattern.
 */
export function kolamPath(seed: string, size: number): { path: string; dots: [number, number][]; span: number } {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const random = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };

  // Dots sit at (odd, odd); the midpoints between them at (odd, even) and (even, odd).
  const span = 2 * size;
  const chosen = new Map<string, boolean>();
  const crosses = (x: number, y: number) => {
    if (x === 0 || y === 0 || x === span || y === span) return false;
    const key = [Math.min(x, span - x), Math.min(y, span - y)].sort((p, q) => p - q).join();
    if (!chosen.has(key)) chosen.set(key, random() < 0.66);
    return chosen.get(key)!;
  };

  let path = "";
  const dots: [number, number][] = [];
  const n = (v: number) => Number(v.toFixed(2));
  for (let cx = 1; cx < span; cx += 2)
    for (let cy = 1; cy < span; cy += 2) {
      dots.push([cx, cy]);
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        // From the vertical neighbour's midpoint round to the horizontal one.
        const [ax, ay] = crosses(cx, cy + sy) ? [0.5 * sx, -0.5 * sy] : [0.6 * sx, 0];
        const [bx, by] = crosses(cx + sx, cy) ? [-0.5 * sx, 0.5 * sy] : [0, 0.6 * sy];
        path += `M${cx} ${cy + sy}C${n(cx + ax)} ${n(cy + sy + ay)} ${n(cx + sx + bx)} ${n(cy + by)} ${cx + sx} ${cy}`;
      }
    }
  return { path, dots, span };
}
