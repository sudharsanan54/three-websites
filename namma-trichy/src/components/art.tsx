import type { CSSProperties, ReactNode } from "react";

/* Every drawing on the site. They are illustrations, not measured views. Moving parts carry a
   class from globals.css, which stops them for reduced motion and the pause button. */

const PAINT = ["#ff4f87", "#ffd02e", "#12bfae", "#ff8126", "#86cf3d", "#6a72ff"];
const NIGHT = "#1c1650";
const GOLD = "#ffc21a";
const at = (i: number) => ({ "--i": i }) as CSSProperties;

/** A painted temple tower. x is its centre and y its foot. */
export function Gopuram({ x, y, w, h, tiers, from = 0 }: { x: number; y: number; w: number; h: number; tiers: number; from?: number }) {
  const gate = h * 0.16;
  const step = (h * 0.7) / tiers;
  const width = (i: number) => w * (0.92 - (0.5 * i) / tiers);
  const top = y - gate - step * tiers;
  const cap = width(tiers) * 1.08;
  const capH = h * 0.14;
  return (
    <g>
      <g className="rise" style={at(0)}>
        <path d={`M${x - w / 2} ${y}V${y - gate}H${x + w / 2}V${y}Z`} fill="#f3dfc0" />
        <path d={`M${x - w / 2} ${y - gate * 0.45}h${w}`} stroke="#d9b98a" strokeWidth={gate * 0.09} />
        <path d={`M${x - w * 0.11} ${y}v${-gate * 0.78}h${w * 0.22}v${gate * 0.78}Z`} fill={NIGHT} />
      </g>
      {Array.from({ length: tiers }, (_, i) => {
        const a = width(i);
        const b = width(i + 1) * 1.03;
        const foot = y - gate - step * i;
        const colour = PAINT[(i + from) % PAINT.length];
        const other = PAINT[(i + from + 2) % PAINT.length];
        const niches = Math.max(1, 3 - Math.floor((i * 3) / tiers));
        const n = a * 0.085;
        return (
          <g key={i} className="rise" style={at(i + 1)}>
            <path d={`M${x - a / 2} ${foot}L${x - b / 2} ${foot - step}H${x + b / 2}L${x + a / 2} ${foot}Z`} fill={colour} />
            <rect x={x - a * 0.52} y={foot - step * 0.16} width={a * 1.04} height={step * 0.2} rx={step * 0.08} fill="#fff3d6" />
            <path d={`M${x - n} ${foot - step * 0.16}v${-step * 0.45}a${n} ${n * 0.8} 0 0 1 ${n * 2} 0v${step * 0.45}Z`} fill={NIGHT} />
            {Array.from({ length: niches }, (_, k) =>
              [-1, 1].map((side) => {
                const cx = x + side * a * (0.17 + k * 0.115);
                return (
                  <path key={`${k}${side}`} d={`M${cx - n * 0.45} ${foot - step * 0.16}v${-step * 0.36}a${n * 0.45} ${n * 0.5} 0 0 1 ${n * 0.9} 0v${step * 0.36}Z`} fill={k % 2 ? "#fff" : other} />
                );
              }),
            )}
          </g>
        );
      })}
      <g className="rise" style={at(tiers + 1)}>
        <path d={`M${x - cap / 2} ${top}q${-cap * 0.1} ${-capH} ${cap * 0.18} ${-capH}h${cap * 0.64}q${cap * 0.28} 0 ${cap * 0.18} ${capH}Z`} fill={PAINT[(tiers + from) % PAINT.length]} />
        <path d={`M${x - cap * 0.13} ${top}v${-capH * 0.4}a${cap * 0.13} ${cap * 0.14} 0 0 1 ${cap * 0.26} 0v${capH * 0.4}Z`} fill="#fff3d6" />
        {[-2, -1, 0, 1, 2].map((k) => (
          <path key={k} d={`M${x + k * cap * 0.15 - cap * 0.035} ${top - capH}q${-cap * 0.02} ${-capH * 0.32} ${cap * 0.035} ${-capH * 0.62}q${cap * 0.055} ${capH * 0.3} ${cap * 0.035} ${capH * 0.62}Z`} fill={GOLD} />
        ))}
      </g>
    </g>
  );
}

export function Palm({ x, y, h, lean = 1 }: { x: number; y: number; h: number; lean?: number }) {
  const tx = x + lean * h * 0.16;
  const ty = y - h;
  return (
    <g>
      <path d={`M${x} ${y}Q${x + lean * h * 0.02} ${y - h * 0.6} ${tx} ${ty}`} fill="none" stroke="#7b4a2e" strokeWidth={h * 0.05} strokeLinecap="round" />
      <g className="sway" style={{ transformOrigin: `${tx}px ${ty}px` }}>
        {[-165, -205, -140, -30, 10, -60, -95].map((angle, k) => (
          <path key={angle} d={`M0 0Q${h * 0.2} ${-h * 0.13} ${h * 0.42} ${h * 0.07}Q${h * 0.2} ${h * 0.02} 0 0Z`} transform={`translate(${tx} ${ty}) rotate(${angle})${Math.abs(angle) > 90 ? " scale(1 -1)" : ""}`} fill={k % 2 ? "#1f9d55" : "#0f7a48"} />
        ))}
        <circle cx={tx - h * 0.03} cy={ty + h * 0.03} r={h * 0.028} fill="#ff8126" />
        <circle cx={tx + h * 0.03} cy={ty + h * 0.035} r={h * 0.028} fill="#ff8126" />
      </g>
    </g>
  );
}

/** The Rockfort. x is the middle of the rock and y its foot. */
export function Rock({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-190 0C-186-70-160-86-142-130C-126-176-84-196-52-214L58-222C92-204 118-182 128-140C146-108 178-70 190 0Z" fill="#a8476a" />
      <path d="M-190 0C-186-70-160-86-142-130C-126-176-84-196-52-214L-20-216C-60-150-40-80-86 0Z" fill="#c75c78" />
      <path d="M58-222C92-204 118-182 128-140C146-108 178-70 190 0H104C122-70 84-140 58-222Z" fill="#7e3158" />
      <path d="M-104 0L-64-44L-96-78L-34-112L-66-140L-8-172L-24-214" fill="none" stroke="#ffe3b3" strokeWidth="9" strokeLinejoin="round" strokeDasharray="7 4" />
      <g>
        <path d="M-72-128h78v-34h-78Z" fill="#fff" />
        <path d="M-66-128v-34M-54-128v-34M-42-128v-34M-30-128v-34M-18-128v-34M-6-128v-34" stroke="#e63329" strokeWidth="6" />
        <path d="M-80-160h94l-12-12h-70Z" fill={GOLD} />
      </g>
      <path d="M-58-214h122v-36h-122Z" fill="#fff" />
      <path d="M-52-214v-36M-40-214v-36M-28-214v-36M36-214v-36M48-214v-36M60-214v-36" stroke="#e63329" strokeWidth="6" />
      <path d="M-14-214v-26h34v26Z" fill={NIGHT} />
      <path d="M-66-248h138l-14-14H-52Z" fill={GOLD} />
      <Gopuram x={3} y={-262} w={66} h={62} tiers={3} />
      <path d="M3-322v-34" stroke={NIGHT} strokeWidth="3" />
      <path className="flag" style={{ transformOrigin: "3px -346px" }} d="M4-356q16-7 30 0q-8 6 0 16q-15-7-30 0Z" fill="#ff8126" />
    </g>
  );
}

/** Faces left. x, y is the ground under its front feet. */
function Elephant({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M112-62q14 10 8 30" fill="none" stroke="#5d6190" strokeWidth="4" strokeLinecap="round" />
      <path d="M6 0v-40h20v40ZM78 0v-40h20v40Z" fill="#676ba0" />
      <path d="M24 0v-44h22v44ZM94 0v-44h20v44Z" fill="#8387bd" />
      <rect x="4" y="-90" width="112" height="60" rx="30" fill="#8387bd" />
      <path d="M46-92h44v44q-22 14-44 0Z" fill="#ff4f87" />
      <path d="M46-52q22 14 44 0" fill="none" stroke={GOLD} strokeWidth="6" strokeDasharray="3 5" strokeLinecap="round" />
      <g className="nod" style={{ transformOrigin: "20px -70px" }}>
        <path d="M-6-66C-26-50-44-62-42-92" fill="none" stroke="#8387bd" strokeWidth="13" strokeLinecap="round" />
        <circle cx="8" cy="-76" r="26" fill="#8387bd" />
        <path d="M-8-96q10-12 24-6l-8 30Z" fill={GOLD} />
        <ellipse cx="26" cy="-74" rx="15" ry="22" fill="#676ba0" />
        <circle cx="0" cy="-74" r="3.4" fill={NIGHT} />
        <path d="M-6-56q-8 10-18 8" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} className="spray" style={at(i)} cx={-42} cy={-100} r="4.5" fill="#d7fbff" />
        ))}
      </g>
    </g>
  );
}

/** An engine and two coaches, facing right. x, y is the rail under the last coach. */
export function Train({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const wheel = (cx: number, r: number) => (
    <g key={cx} className="spin" style={{ transformOrigin: `${cx}px ${-r}px` }}>
      <circle cx={cx} cy={-r} r={r} fill={NIGHT} />
      <circle cx={cx} cy={-r} r={r * 0.62} fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="5 4" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 128].map((c) => (
        <g key={c}>
          <rect x={c} y="-62" width="118" height="50" rx="6" fill={c ? "#12bfae" : "#ff4f87"} />
          <rect x={c - 3} y="-68" width="124" height="10" rx="5" fill="#fff3d6" />
          {[0, 1, 2, 3].map((k) => <rect key={k} x={c + 12 + k * 25} y="-50" width="17" height="17" rx="3" fill="#fff3a8" />)}
          <path d={`M${c + 118} -16h10`} stroke={NIGHT} strokeWidth="5" />
          {[24, 94].map((k) => wheel(c + k, 9))}
        </g>
      ))}
      <g transform="translate(256 0)">
        {[0, 1, 2, 3].map((i) => <circle key={i} className="puff" style={at(i)} cx="104" cy="-92" r="11" fill="#fff" />)}
        <rect x="0" y="-70" width="42" height="54" rx="4" fill="#e63329" />
        <rect x="-5" y="-78" width="52" height="10" rx="4" fill={NIGHT} />
        <rect x="10" y="-60" width="22" height="18" rx="3" fill="#fff3a8" />
        <rect x="40" y="-54" width="80" height="36" rx="16" fill="#1a8f4d" />
        <path d="M60-54v36M84-54v36" stroke={GOLD} strokeWidth="5" />
        <path d="M96-52v-24h-5v-9h26v9h-5v24Z" fill={NIGHT} />
        <path d="M66-54a9 9 0 0 1 18 0Z" fill={GOLD} />
        <circle cx="120" cy="-36" r="6" fill="#fff3a8" />
        <path d="M112-18h22l10 14h-32Z" fill="#e63329" />
        {wheel(22, 15)}
        {wheel(58, 15)}
        {wheel(94, 11)}
      </g>
    </g>
  );
}

/** An auto-rickshaw, facing right. x, y is the road under its back wheel. */
export function Auto({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-18-14V-48H92q14 4 18 34Z" fill="#ffc21a" />
      <path d="M-20-46Q-18-84 4-86H70Q88-84 94-46H82L72-74H-4V-46Z" fill={NIGHT} />
      <path d="M-4-74H34V-46H-4ZM42-74H71L80-46H42Z" fill="#d7fbff" />
      <circle cx="56" cy="-58" r="9" fill="#7a4326" />
      <path d="M44-46q12-10 24 0Z" fill="#ff4f87" />
      <path d="M-18-30H106" stroke="#1a8f4d" strokeWidth="8" />
      <circle cx="104" cy="-34" r="5" fill="#fff" />
      {[4, 88].map((cx) => (
        <g key={cx} className="spin" style={{ transformOrigin: `${cx}px -12px` }}>
          <circle cx={cx} cy="-12" r="13" fill={NIGHT} />
          <circle cx={cx} cy="-12" r="7" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="5 4" />
        </g>
      ))}
    </g>
  );
}

/** Water that drifts sideways. The pattern repeats every 200 units, which is how far it moves. */
export function Wave({ y, depth, fill, seconds, width = 400, amp = 9 }: { y: number; depth: number; fill: string; seconds: number; width?: number; amp?: number }) {
  const crests = Array.from({ length: Math.ceil(width / 200) + 1 }, () => `q50 ${-amp * 2} 100 0t100 0`).join("");
  return <path className="wave" style={{ animationDuration: `${seconds}s` }} d={`M-200 ${y}${crests}V${y + depth}H-200Z`} fill={fill} />;
}

/** A dam: a row of openings with falling water. */
function Dam({ y, gates, stone, gap, children }: { y: number; gates: number; stone: string; gap: string; children?: ReactNode }) {
  const w = 400 / gates;
  return (
    <g>
      <path d={`M0 ${y}h400v78H0Z`} fill={stone} />
      <path d={`M0 ${y}h400`} stroke="#fff3d6" strokeWidth="12" />
      {Array.from({ length: gates }, (_, i) => (
        <g key={i}>
          <path d={`M${i * w + w * 0.2} ${y + 80}v-42a${w * 0.3} ${w * 0.3} 0 0 1 ${w * 0.6} 0v42Z`} fill={gap} />
          {[0.36, 0.5, 0.64].map((k) => (
            <path key={k} className="fall" d={`M${i * w + w * k} ${y + 38}v44`} stroke="#fff" strokeWidth={w * 0.07} strokeDasharray="10 9" strokeLinecap="round" opacity=".85" />
          ))}
        </g>
      ))}
      {children}
    </g>
  );
}

const Ground = ({ fill }: { fill: string }) => <path d="M0 290Q200 262 400 290V320H0Z" fill={fill} />;

function Church() {
  const spire = (x: number, w: number, base: number, tip: number) => (
    <g>
      <path d={`M${x - w / 2} 296V${base}h${w}V296Z`} fill="#fff" />
      <path d={`M${x} 296V${base}h${w / 2}V296Z`} fill="#dcd4ff" />
      <path d={`M${x - w * 0.6} ${base}L${x} ${tip}L${x + w * 0.6} ${base}Z`} fill="#ff4f87" />
      <path d={`M${x} ${tip}L${x + w * 0.6} ${base}H${x}Z`} fill="#d92b6a" />
      <path d={`M${x} ${tip + 4}v-22m-7 8h14`} stroke={GOLD} strokeWidth="4" />
      <path d={`M${x - w * 0.18} ${base + 46}v-22q${w * 0.18} -18 ${w * 0.36} 0v22Z`} fill="#6a72ff" />
    </g>
  );
  return (
    <>
      <Ground fill="#4e2494" />
      <path d="M118 296V190L200 128L282 190V296Z" fill="#fff" />
      <path d="M200 128L282 190V296H200Z" fill="#ebe6ff" />
      {spire(118, 34, 178, 104)}
      {spire(282, 34, 178, 104)}
      {spire(200, 58, 126, 34)}
      <g className="spin slow" style={{ transformOrigin: "200px 204px" }}>
        <circle cx="200" cy="204" r="22" fill={NIGHT} />
        {PAINT.map((c, i) => <circle key={c} transform={`rotate(${i * 60} 200 204)`} cx="213" cy="204" r="6" fill={c} />)}
      </g>
      <path d="M182 296v-34q18-24 36 0v34Z" fill={NIGHT} />
      {[150, 250].map((x) => <path key={x} d={`M${x - 8} 284v-40q8-14 16 0v40Z`} fill={x < 200 ? "#12bfae" : "#ff8126"} />)}
    </>
  );
}

function Hall() {
  return (
    <>
      <Ground fill="#8f1c10" />
      <path d="M56 296V188h288v108Z" fill="#fff3d6" />
      <path d="M44 190h312l-16-18H60Z" fill="#12bfae" />
      <path d="M112 172a88 84 0 0 1 176 0Z" fill={GOLD} />
      <path d="M200 88v84M152 102q-18 30-20 70M248 102q18 30 20 70" fill="none" stroke="#e88a00" strokeWidth="5" />
      <path d="M194 90q-8-14 6-32q14 18 6 32Z" fill="#ff4f87" />
      {[64, 336].map((x) => (
        <g key={x}>
          <path d={`M${x - 14} 172v-22h28v22Z`} fill="#fff" />
          <path d={`M${x - 20} 150a20 20 0 0 1 40 0Z`} fill="#ff4f87" />
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <path d={`M${70 + i * 54} 296v-56a22 24 0 0 1 44 0v56Z`} fill={PAINT[(i + 2) % 6]} />
          <path d={`M${77 + i * 54} 296v-52a15 17 0 0 1 30 0v52Z`} fill={NIGHT} />
        </g>
      ))}
      <path d="M192 296v-26q-7-8 0-16a8 8 0 1 1 16 0q7 8 0 16v26Z" fill="#c9b8a0" />
    </>
  );
}

function Ants() {
  return (
    <>
      <path d="M0 320V268Q70 262 110 208Q140 176 200 176Q262 176 292 212Q330 262 400 268V320Z" fill="#7ba52b" />
      <path d="M110 208Q140 176 200 176Q262 176 292 212L250 320H150Z" fill="#94c23a" />
      <Gopuram x={200} y={182} w={110} h={138} tiers={4} from={5} />
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i} className="march" style={at(i)}>
          <g fill={NIGHT} stroke={NIGHT} strokeWidth="2.4" strokeLinecap="round">
            <ellipse cx="-11" cy="0" rx="7" ry="5" />
            <circle r="4" />
            <circle cx="9" cy="-1" r="4.6" />
            <path d="M-4 3l-6 8M0 4v8M4 3l6 8M11-4l5-7" fill="none" />
          </g>
        </g>
      ))}
    </>
  );
}

const POND = "#5fd4e8";

/** Each place's colour, the text colour that reads on it, and its drawing (400 by 320). */
export const ART: Record<string, { bg: string; on: "#fff" | "#1c1650"; draw: ReactNode }> = {
  rockfort: {
    bg: "#ff8a1f", on: "#1c1650",
    draw: <><Ground fill="#e06a00" /><Rock x={200} y={298} s={0.76} /><Palm x={42} y={300} h={96} /><Palm x={352} y={302} h={80} lean={-1} /></>,
  },
  srirangam: {
    bg: "#d81b64", on: "#fff",
    draw: <><Ground fill="#a50f49" /><Gopuram x={78} y={296} w={78} h={124} tiers={5} from={2} /><Gopuram x={322} y={296} w={78} h={124} tiers={5} from={4} /><Gopuram x={200} y={300} w={166} h={266} tiers={9} from={1} /></>,
  },
  thiruvanaikaval: {
    bg: "#00797a", on: "#fff",
    draw: <><Ground fill="#005a5c" /><Gopuram x={272} y={284} w={140} h={222} tiers={7} from={3} /><Palm x={376} y={292} h={120} lean={-1} /><Elephant x={84} y={294} s={1.1} /><Wave y={302} depth={30} fill={POND} seconds={7} amp={4} /></>,
  },
  kallanai: {
    bg: "#1f55d6", on: "#fff",
    draw: <><circle cx="308" cy="86" r="40" fill={GOLD} /><path d="M0 184Q90 130 190 172T400 160V220H0Z" fill="#1a8f4d" /><Wave y={192} depth={40} fill={POND} seconds={11} amp={3} /><Dam y={206} gates={6} stone="#c79a6b" gap="#123a9e" /><Wave y={284} depth={60} fill={POND} seconds={6} amp={6} /><Wave y={302} depth={40} fill="#2fb4d6" seconds={4.5} amp={5} /></>,
  },
  mukkombu: {
    bg: "#98308c", on: "#fff",
    draw: <><path d="M0 206Q200 150 400 206V240H0Z" fill="#86cf3d" /><Palm x={62} y={204} h={124} /><Palm x={128} y={196} h={92} lean={-1} /><Palm x={334} y={204} h={132} lean={-1} /><Dam y={214} gates={9} stone="#fff3d6" gap="#0a5c70">{Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 44.4 + 7} y="222" width="30" height="24" rx="2" fill="#e63329" />)}</Dam><Wave y={288} depth={50} fill={POND} seconds={5} amp={6} /><Wave y={304} depth={40} fill="#2fb4d6" seconds={3.8} amp={5} /></>,
  },
  "lourdes-church": { bg: "#6d35c9", on: "#fff", draw: <Church /> },
  "government-museum": { bg: "#c62a18", on: "#fff", draw: <Hall /> },
  erumbeeswarar: { bg: "#ffc21a", on: "#1c1650", draw: <Ants /> },
  "railway-heritage-centre": {
    bg: "#35bfe0", on: "#1c1650",
    draw: <><Ground fill="#1a8f4d" /><path d="M0 306h400" stroke="#7b4a2e" strokeWidth="14" strokeDasharray="12 10" /><path d="M0 297h400" stroke={NIGHT} strokeWidth="5" /><g className="chug"><Train x={-226} y={295} s={1.42} /></g><path d="M52 292V132M36 132h32" stroke={NIGHT} strokeWidth="6" /><circle className="glow" cx="52" cy="112" r="17" fill="#fff3a8" /><path d="M34 96h36l-18-16Z" fill="#e63329" /></>,
  },
};

/** Timeline bands: each colour and the text colour that reads on it. */
export const BANDS = [
  ["#d81b64", "#fff"], ["#ffc21a", "#1c1650"], ["#00797a", "#fff"], ["#ff8a1f", "#1c1650"], ["#6d35c9", "#fff"], ["#8fd44a", "#1c1650"],
] as const;

export const artStyle = (slug: string) => ({ background: ART[slug].bg, color: ART[slug].on });

export function Art({ slug, className }: { slug: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 400 320" className={`block overflow-hidden ${className ?? ""}`}>
      {ART[slug].draw}
    </svg>
  );
}
