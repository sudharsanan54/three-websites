import { useId } from "react";
import { STRAPS, type Strap, type Watch } from "@/lib/catalogue";

const METALS = {
  steel: ["#fbfcfd", "#a9b0b7", "#5f666d"],
  gold: ["#fbeec4", "#c9a24e", "#7a5a1f"],
  rose: ["#fbe0d1", "#c98d71", "#7b4a37"],
};
const ROMAN = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
const C = 200; // dial centre x; the dial centre y is 280
const CY = 280;
const R = 122;

const f = (n: number) => Number(n.toFixed(2));
const at = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [f(C + r * Math.cos(a)), f(CY + r * Math.sin(a))] as const;
};
const isLight = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150;
};

export type Hands = { hour: number; minute: number; second: number };
/** 10:08:36, the usual pose for a watch at rest. */
const REST: Hands = { hour: 304, minute: 48, second: 216 };

/** Draws any watch in the catalogue from its data. */
export function WatchFace({
  watch,
  strap = watch.straps[0],
  hands = REST,
  className,
  style,
}: {
  watch: Watch;
  strap?: Strap;
  hands?: Hands;
  className?: string;
  style?: React.CSSProperties;
}) {
  const id = useId();
  const url = (name: string) => `url(#${id}${name})`;
  const [hi, mid, lo] = METALS[watch.metal];
  const ink = isLight(watch.dial) ? "#23211d" : "#f3efe6";
  const applied = isLight(watch.dial) ? lo : hi;
  const leather = STRAPS[strap].color;
  const { complication: comp, markers } = watch;
  const hidden = (h: number) =>
    (comp === "small-seconds" && h === 6) ||
    (comp === "moon" && h >= 5 && h <= 7) ||
    (comp === "chronograph" && (h === 3 || h === 9));

  return (
    <svg
      viewBox="0 0 400 560"
      role="img"
      aria-label={`${watch.name}: ${watch.line}, ${STRAPS[strap].label} strap`}
      className={className}
      style={style}
    >
      <defs>
        <linearGradient id={`${id}metal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={hi} />
          <stop offset=".45" stopColor={mid} />
          <stop offset=".6" stopColor={hi} />
          <stop offset="1" stopColor={lo} />
        </linearGradient>
        <linearGradient id={`${id}lug`} x1="0" x2="1">
          <stop offset="0" stopColor={lo} />
          <stop offset=".5" stopColor={hi} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
        <radialGradient id={`${id}dial`} cx=".5" cy=".42" r=".62">
          <stop offset="0" stopColor="#fff" stopOpacity=".2" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".42" />
        </radialGradient>
        <linearGradient id={`${id}strap`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".45" />
          <stop offset=".25" stopColor="#fff" stopOpacity=".1" />
          <stop offset=".75" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".5" />
        </linearGradient>
        <clipPath id={`${id}moon`}>
          <path d="M160 352a40 40 0 0 1 80 0 20 20 0 0 0-40 0 20 20 0 0 0-40 0Z" transform="translate(0 6)" />
        </clipPath>
      </defs>

      {/* strap */}
      {[`M136 0h128l10 172H126Z`, `M126 388h148l-10 172H136Z`].map((d) => (
        <g key={d}>
          <path d={d} fill={leather} />
          <path d={d} fill={url("strap")} />
        </g>
      ))}
      <g stroke="#fff" strokeOpacity=".32" strokeWidth="1.6" strokeDasharray="7 5" fill="none">
        <path d="M145 0 137 160M255 0l8 160M137 400l8 160M263 400l-8 160" />
      </g>

      {/* lugs, crown, case */}
      {[1, -1].map((sx) =>
        [1, -1].map((sy) => (
          <path
            key={`${sx}${sy}`}
            d="M77-90V-150q1-10 9-9 8 1 11 12L112-84Z"
            transform={`translate(${C} ${CY}) scale(${sx} ${sy})`}
            fill={url("lug")}
          />
        )),
      )}
      <rect x="341" y="268" width="17" height="24" rx="3" fill={url("lug")} stroke={lo} strokeWidth=".6" />
      {comp === "chronograph" &&
        [-32, 32].map((a) => (
          <rect key={a} x="338" y="272" width="22" height="16" rx="3" fill={url("lug")} transform={`rotate(${a} ${C} ${CY})`} />
        ))}
      <circle cx={C} cy={CY} r="145" fill={url("metal")} stroke={lo} strokeWidth=".8" />
      <circle cx={C} cy={CY} r="133" fill="none" stroke={lo} strokeOpacity=".55" strokeWidth="1.5" />
      <circle cx={C} cy={CY} r="127" fill="#0b0b0c" />

      {/* dial */}
      <circle cx={C} cy={CY} r={R} fill={watch.dial} />
      <circle cx={C} cy={CY} r={R} fill={url("dial")} />
      {markers === "sector" && (
        <g fill="none" stroke={ink} strokeOpacity=".7">
          <circle cx={C} cy={CY} r="92" />
          <circle cx={C} cy={CY} r="60" />
          <path d="M200 240v40M200 220v120M108 280h184" />
        </g>
      )}
      {Array.from({ length: 60 }, (_, i) => {
        const [x1, y1] = at(i * 6, 118);
        const [x2, y2] = at(i * 6, i % 5 ? 114 : 111);
        return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={ink} strokeOpacity=".75" strokeWidth={i % 5 ? 0.8 : 1.6} />;
      })}
      {Array.from({ length: 12 }, (_, h) => {
        if (hidden(h)) return null;
        const deg = h * 30;
        if (markers === "roman") {
          const [x, y] = at(deg, 93);
          return (
            <text key={h} x={x} y={y} fill={applied} fontSize="19" textAnchor="middle" dominantBaseline="central" fontFamily="var(--font-display), serif" transform={`rotate(${h > 3 && h < 9 ? deg + 180 : deg} ${x} ${y})`}>
              {ROMAN[h]}
            </text>
          );
        }
        if (markers === "dots") {
          const [x, y] = at(deg, 98);
          return <circle key={h} cx={x} cy={y} r={h % 3 ? 3.4 : 5} fill={applied} />;
        }
        if (markers === "sector" && h % 3) return null;
        const double = h === 0 && markers === "baton";
        return (
          <g key={h} transform={`rotate(${deg} ${C} ${CY})`} fill={applied}>
            {(double ? [-6, 1.5] : [-2.25]).map((dx) => (
              <rect key={dx} x={C + dx} y={CY - 107} width="4.5" height={h % 3 ? 20 : 26} />
            ))}
          </g>
        );
      })}
      <text x={C} y={comp === "chronograph" ? 226 : 230} fill={ink} fontSize="11" letterSpacing="3.4" textAnchor="middle" fontFamily="var(--font-display), serif">
        VELORA
      </text>

      {comp === "small-seconds" && <Register x={C} y={338} r={27} ink={ink} angle={hands.second} ticks={12} />}
      {comp === "chronograph" && (
        <>
          <Register x={150} y={CY} r={29} ink={ink} angle={hands.second} ticks={12} shade />
          <Register x={250} y={CY} r={29} ink={ink} angle={0} ticks={6} shade />
        </>
      )}
      {comp === "moon" && (
        <g>
          <g clipPath={url("moon")}>
            <rect x="150" y="310" width="100" height="60" fill="#0b1230" />
            <circle cx="206" cy="341" r="15" fill={applied} />
            {[[172, 345], [181, 334], [229, 341], [186, 348]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="1.3" fill={applied} />
            ))}
          </g>
          <path d="M160 358a40 40 0 0 1 80 0 20 20 0 0 0-40 0 20 20 0 0 0-40 0Z" fill="none" stroke={applied} />
        </g>
      )}
      {comp === "gmt" && (
        <g>
          {Array.from({ length: 12 }, (_, i) => {
            const [x, y] = at(i * 30, 72);
            return (
              <text key={i} x={x} y={y} fill={ink} fontSize="9" textAnchor="middle" dominantBaseline="central">
                {i * 2 || 24}
              </text>
            );
          })}
          <g transform={`rotate(118 ${C} ${CY})`}>
            <path d={`M${C} ${CY}V212`} stroke="#d8572a" strokeWidth="2.2" />
            <path d="M200 200l7 13h-14Z" fill="#d8572a" />
          </g>
        </g>
      )}

      {/* hands */}
      <g fill={applied} stroke="#000" strokeOpacity=".35" strokeWidth=".6">
        <path d="M196 292 195.500 226 200 214l4.500 12L204 292Z" transform={`rotate(${f(hands.hour)} ${C} ${CY})`} />
        <path d="M197 296 196.800 186 200 172l3.200 14L203 296Z" transform={`rotate(${f(hands.minute)} ${C} ${CY})`} />
      </g>
      {(comp === "chronograph" || comp === "gmt") && (
        <path d="M200 312V170" stroke={comp === "gmt" ? ink : "#a8321c"} strokeWidth="1.6" transform={`rotate(${comp === "gmt" ? hands.second : 0} ${C} ${CY})`} />
      )}
      <circle cx={C} cy={CY} r="5.5" fill={applied} />
      <circle cx={C} cy={CY} r="1.8" fill="#222" />
      <path d="M103 232A110 110 0 0 1 236 176 150 150 0 0 0 103 232Z" fill="#fff" opacity=".09" />
    </svg>
  );
}

function Register({ x, y, r, ink, angle, ticks, shade }: { x: number; y: number; r: number; ink: string; angle: number; ticks: number; shade?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#000" fillOpacity={shade ? 0.12 : 0.16} stroke={ink} strokeOpacity=".5" strokeWidth=".8" />
      <g stroke={ink} strokeWidth="1">
        {Array.from({ length: ticks }, (_, i) => (
          <path key={i} d={`M${x} ${y - r + 2}v5`} transform={`rotate(${(i * 360) / ticks} ${x} ${y})`} />
        ))}
        <path d={`M${x} ${y + 6}V${y - r + 6}`} strokeWidth="1.8" transform={`rotate(${angle} ${x} ${y})`} />
      </g>
      <circle cx={x} cy={y} r="2.2" fill={ink} />
    </g>
  );
}
