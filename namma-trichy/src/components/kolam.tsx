import { kolamPath } from "@/lib/kolam";

export function Kolam({ seed, size = 5, className }: { seed: string; size?: number; className?: string }) {
  const { path, dots, span } = kolamPath(seed, size);
  return (
    <svg viewBox={`-.3 -.3 ${span + 0.6} ${span + 0.6}`} aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth=".15" strokeLinecap="round">
      <path d={path} />
      {dots.map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r=".13" fill="currentColor" stroke="none" />
      ))}
    </svg>
  );
}
