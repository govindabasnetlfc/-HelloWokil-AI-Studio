import { fonts } from "../../brand";
import { DOCTOR, PersonAt } from "./Person";
import { colors, ramp, rampIO, type Moments } from "./layout";

// "अर्को हातमा पर्चा लिएर दौडिरहन्छ": the bottom half of a split screen (the wife stays in bed
// above). The husband runs with the prescription past the ward (a doctor at the door), the hospital
// pharmacy and the Bir Hospital gate, out to the medicine shops on the street. Symbolic; no real place or shop names.
export const PANEL_H = 960;
const GROUND_Y = 858; // soles, in panel px
const RUNNER_X = 330;
const STRIDE = 560; // px of scenery per full running cycle, so the steps match the speed

const speed = (f: number, m: Moments) => 30 + 14 * ramp(f, m.runFast, m.runFast + 10);
export const scrollAt = (f: number, m: Moments) => {
  let s = 0;
  for (let k = m.splitAt; k < f; k++) s += speed(k, m);
  return s;
};
export const runPhase = (f: number, m: Moments) => scrollAt(f, m) / STRIDE;

const WALL = "#e4ddcc";
const DADO = "#a9bbb6";
const SKY = "#dfe8f1";

const Sign: React.FC<{ x: number; y: number; w: number; text: string; color?: string; size?: number }> = ({ x, y, w, text, color = colors.ink900, size = 46 }) => (
  <g>
    <rect x={x} y={y} width={w} height={size + 30} rx={8} fill="#fffdf8" stroke={colors.ink900} strokeWidth={3} />
    <text x={x + w / 2} y={y + size + 6} textAnchor="middle" fontSize={size} fontWeight={800} fill={color} style={{ fontFamily: fonts.sans }}>
      {text}
    </text>
  </g>
);

const Shop: React.FC<{ x: number; n: number }> = ({ x, n }) => (
  <g>
    <rect x={x} y={170} width={430} height={530} fill="#d9d2c4" />
    <rect x={x + 20} y={190} width={390} height={86} rx={6} fill="#fff" stroke="#2f9e5b" strokeWidth={4} />
    <path d="M-9 -27 h18 v18 h18 v18 h-18 v18 h-18 v-18 h-18 v-18 h18 z" transform={`translate(${x + 70} ${233}) scale(1.05)`} fill="#2f9e5b" />
    <text x={x + 250} y={250} textAnchor="middle" fontSize={44} fontWeight={800} fill="#1f6e41" style={{ fontFamily: fonts.sans }}>
      औषधि पसल
    </text>
    {Array.from({ length: 8 }, (_, i) => (
      <path key={i} d={`M${x + 10 + i * 51.25} 290 h51.25 l-6 44 h-51.25 z`} fill={i % 2 ? "#fff" : n % 2 ? colors.red : "#2f7fbf"} />
    ))}
    <rect x={x + 30} y={340} width={370} height={360} fill="#4b5874" />
    {[420, 500, 580].map((y) => (
      <rect key={y} x={x + 40} y={y} width={350} height={8} fill="#7a86a3" />
    ))}
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={x + 52 + (i % 6) * 56} y={(i < 6 ? 384 : 464) + (i % 3) * 2} width={38} height={34} rx={3} fill={["#e8e3d6", "#cfd9e6", "#e6d3c9"][i % 3]} />
    ))}
    <rect x={x + 30} y={620} width={370} height={80} fill="#8d97ab" />
  </g>
);

const Strip: React.FC = () => (
  <g>
    {/* inside the hospital: wall, dado, floor */}
    <rect x={-200} y={0} width={2100} height={560} fill={WALL} />
    <rect x={-200} y={560} width={2100} height={140} fill={DADO} />
    <rect x={-200} y={552} width={2100} height={10} fill="#8ea59f" />
    {/* ward door */}
    <rect x={140} y={230} width={250} height={470} fill="#dfe4ea" stroke="#7c8aa5" strokeWidth={12} />
    <rect x={200} y={300} width={130} height={110} rx={6} fill="#cfe2f2" stroke="#9aa9bf" strokeWidth={6} />
    <Sign x={180} y={130} w={170} text="वार्ड" size={40} />
    {/* a doctor at the ward door, looking at a chart */}
    <PersonAt x={470} y={GROUND_Y - 6} size={500} phase={0.02} run={0} flip holding look={DOCTOR} />
    {/* bench */}
    <rect x={520} y={620} width={300} height={16} rx={6} fill="#8f99ab" />
    {[540, 800].map((x) => (
      <line key={x} x1={x} x2={x} y1={636} y2={720} stroke="#7d879a" strokeWidth={9} />
    ))}
    {/* the hospital pharmacy window */}
    <rect x={900} y={250} width={480} height={380} fill="#263150" />
    {[350, 450, 540].map((y) => (
      <rect key={y} x={912} y={y} width={456} height={8} fill="#3c4a6c" />
    ))}
    <rect x={900} y={250} width={480} height={380} fill="none" stroke="#4b5a78" strokeWidth={14} />
    <rect x={870} y={630} width={540} height={18} fill="#cfd6e1" />
    <rect x={870} y={648} width={540} height={52} fill="#99a5b8" />
    <Sign x={960} y={140} w={360} text="फार्मेसी" color={colors.red} size={54} />
    {/* exit sign */}
    <rect x={1560} y={120} width={250} height={84} rx={8} fill="#2f9e5b" />
    <text x={1685} y={178} textAnchor="middle" fontSize={44} fontWeight={800} fill="#fff" style={{ fontFamily: fonts.sans }}>
      बाहिर →
    </text>
    {/* main gate, then the street */}
    <rect x={1900} y={0} width={2600} height={700} fill={SKY} />
    <rect x={1900} y={430} width={2600} height={270} fill="#cfc7b6" />
    <rect x={1880} y={60} width={90} height={640} fill="#8b8f9b" />
    <rect x={2150} y={60} width={90} height={640} fill="#8b8f9b" />
    <rect x={1860} y={40} width={400} height={70} rx={6} fill={colors.ink900} />
    <rect x={1878} y={52} width={46} height={46} rx={6} fill={colors.red} />
    <path d="M1895 58 h12 v12 h12 v12 h-12 v12 h-12 v-12 h-12 v-12 h12 z" fill="#fff" />
    <text x={2084} y={92} textAnchor="middle" fontSize={46} fontWeight={800} fill="#fff" style={{ fontFamily: fonts.sans }}>
      वीर अस्पताल
    </text>
    {Array.from({ length: 9 }, (_, i) => (
      <line key={i} x1={1980 + i * 20} x2={1980 + i * 20} y1={120} y2={700} stroke="#6f7480" strokeWidth={5} />
    ))}
    <Shop x={2420} n={1} />
    <Shop x={2900} n={2} />
    <Shop x={3380} n={3} />
    <Shop x={3860} n={4} />
    <Shop x={4340} n={5} />
    {/* floor: corridor tiles inside, footpath outside */}
    <rect x={-200} y={700} width={2120} height={260} fill="#a7adba" />
    <rect x={1920} y={700} width={3000} height={260} fill="#bdb6a8" />
    <rect x={1920} y={700} width={3000} height={10} fill="#9b9384" />
    {Array.from({ length: 34 }, (_, i) => (
      <line key={i} x1={-200 + i * 150} x2={-200 + i * 150 - 60} y1={700} y2={960} stroke="rgba(255,255,255,.22)" strokeWidth={3} />
    ))}
    <line x1={-200} x2={4920} y1={800} y2={800} stroke="rgba(255,255,255,.18)" strokeWidth={3} />
  </g>
);

export const RunPanel: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.splitAt || f > m.appIn + 14) return null;
  const slide = rampIO(f, m.splitAt, m.splitAt + 16);
  const top = 1920 - PANEL_H * slide;
  const sx = scrollAt(f, m);
  const ph = runPhase(f, m);
  const fast = ramp(f, m.runFast, m.runFast + 10);
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, height: PANEL_H, overflow: "hidden", boxShadow: "0 -18px 40px rgba(8,14,30,.45)" }}>
      <svg width={1080} height={PANEL_H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${-sx + 60} 0)`}>
          <Strip />
        </g>
        {/* speed lines behind him */}
        {[0, 1, 2].map((i) => (
          <line
            key={i}
            x1={RUNNER_X - 250 - i * 30 - 40 * fast}
            x2={RUNNER_X - 110 - i * 20}
            y1={520 + i * 70}
            y2={520 + i * 70}
            stroke="#fff"
            strokeWidth={6}
            strokeLinecap="round"
            opacity={(0.35 + 0.35 * fast) * (0.6 + 0.4 * Math.sin(f * 0.9 + i * 2))}
          />
        ))}
        <PersonAt x={RUNNER_X} y={GROUND_Y} size={560} phase={ph} run={1} />
      </svg>
      {/* the seam between the two halves */}
      <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 8, backgroundColor: colors.ivory }} />
    </div>
  );
};
