const COLOURS = ["#0c4a5c", "#8a2f6b", "#1e6b3c", "#5b3fa8", "#a8400f", "#1f55b0"];

/** A person's initial, always in the same colour for the same person. */
export function Avatar({ id, name, online }: { id: string; name: string; online?: boolean }) {
  const colour = COLOURS[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % COLOURS.length];
  return (
    <span aria-hidden className="relative grid size-9 shrink-0 place-items-center rounded-full font-bold text-white ring-2 ring-panel" style={{ background: colour }}>
      {[...name][0]?.toUpperCase()}
      {online && <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-[#2fbf5b] ring-2 ring-panel" />}
    </span>
  );
}
