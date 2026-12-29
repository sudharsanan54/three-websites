import { Gopuram, Palm, Rock, Train, Wave } from "./art";

const POINTS = Array.from({ length: 12 }, (_, i) => i * 30);

/** The city from the river: Srirangam's tower, the Rockfort, the Kaveri, and a train crossing. */
export function Scene() {
  return (
    <svg aria-hidden viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[32rem] w-full overflow-visible md:h-full">
      <g className="sun">
        <g className="spin rays" style={{ transformOrigin: "1240px 300px" }}>
          {POINTS.map((a) => <path key={a} d="M1240 300l-185-1700h370Z" transform={`rotate(${a} 1240 300)`} fill="var(--ray)" />)}
        </g>
        <circle cx="1240" cy="300" r="92" fill="var(--disc)" />
      </g>
      <g className="stars" fill="#fff">
        {[[90, 90], [240, 200], [430, 70], [610, 150], [760, 60], [980, 130], [1080, 50], [1420, 90], [1520, 210], [1360, 180], [330, 330], [560, 300]].map(([x, y], i) => (
          <circle key={x} className="glow" style={{ animationDelay: `${-i * 0.7}s` }} cx={x} cy={y} r={i % 3 ? 3 : 5} />
        ))}
      </g>
      {[[1030, 430, 0.7, 95], [1290, 190, 0.9, 80], [1330, 470, 1.1, 60]].map(([x, y, s, d]) => (
        <g key={x} className="cloud" style={{ animationDuration: `${d}s`, animationDelay: `${-x / 25}s` }}>
          <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0a26 26 0 0 1 14-48a44 44 0 0 1 82-14a34 34 0 0 1 54 20a22 22 0 0 1 4 42Z" fill="var(--cloud)" />
        </g>
      ))}
      <path d="M-20 700C160 560 300 600 460 640S760 540 940 600S1320 520 1640 620V740H-20Z" fill="var(--far)" />
      <path d="M-20 720C240 640 420 690 640 676S1180 640 1640 690V780H-20Z" fill="var(--near)" />
      <Gopuram x={250} y={716} w={120} h={210} tiers={6} from={3} />
      <Rock x={975} y={712} s={1.12} />
      <Gopuram x={705} y={716} w={200} h={372} tiers={9} />
      <Gopuram x={1390} y={716} w={110} h={180} tiers={5} from={2} />
      <Palm x={560} y={722} h={190} />
      <Palm x={500} y={726} h={140} lean={-1} />
      <Palm x={1205} y={722} h={210} lean={-1} />
      <Palm x={1270} y={726} h={150} />
      <Palm x={90} y={726} h={180} lean={-1} />
      <Palm x={1530} y={724} h={200} lean={-1} />
      <Wave y={736} depth={180} fill="var(--river3)" seconds={16} width={1800} amp={5} />
      <g className="cross"><Train x={0} y={764} s={0.9} /></g>
      <path d="M-10 764h1620v26H-10Z" fill="#fff3d6" />
      <path d="M-10 776h1620" stroke="#e63329" strokeWidth="6" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 160 - 24} 788h48l8 120h-64Z`} fill="#e9cfa2" />)}
      <Wave y={826} depth={140} fill="var(--river2)" seconds={10} width={1800} amp={8} />
      <g className="bob" style={{ transformOrigin: "860px 850px" }}>
        <path d="M790 838q70 54 140 0l-12-10h-116Z" fill="#7b4a2e" />
        <path d="M800 834h120" stroke="#ffc21a" strokeWidth="8" strokeDasharray="10 8" />
        <path d="M850 832v-34q10-10 20 0v34Z" fill="#ff4f87" />
        <circle cx="860" cy="784" r="11" fill="#7a4326" />
        <path d="M872 806l44 50" stroke="#ffc21a" strokeWidth="6" strokeLinecap="round" />
      </g>
      <Wave y={864} depth={120} fill="var(--river1)" seconds={7} width={1800} amp={9} />
    </svg>
  );
}
