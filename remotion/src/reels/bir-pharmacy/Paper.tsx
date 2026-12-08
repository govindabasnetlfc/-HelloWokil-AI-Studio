import { fonts } from "../../brand";
import { colors, ne } from "./layout";

// The one prescription that runs through the whole reel (native 780 x 1040 px).
// Ten pen lines are unreadable scribbles: no medicine names, doses or patient details.
export const PAPER_W = 780;
export const PAPER_H = 1040;
export const LINE_Y = (i: number) => 214 + i * 62; // baseline of line i (0-9)
export const LINE_X = 112;
export const TICKS = [2, 6]; // the two lines the pharmacy had
export const BLANK = { x: 60, y: 852, w: 660, h: 104 }; // the empty space under line 10

// deterministic pseudo-random
const rnd = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};

// Cursive-like scribble: loops of a prolate trochoid, split into "words".
const scribble = (seed: number, length: number) => {
  const r = rnd(seed * 97 + 13);
  let d = "";
  let x = 0;
  while (x < length - 30) {
    const wordLen = Math.min(length - x, 46 + r() * 90);
    const a = 2.6 + r() * 0.8;
    const b0 = 5 + r() * 3;
    let first = true;
    for (let t = 0; a * t < wordLen; t += 0.32) {
      const b = b0 + Math.sin(t * 0.7 + seed) * 2.2 + (Math.sin(t * 2.3) > 0.85 ? 7 : 0);
      const px = x + a * t - b * 0.55 * Math.sin(t);
      const py = -b * Math.cos(t) * 0.9 - (Math.sin(t * 0.5 + seed) * 1.5);
      d += `${first ? "M" : "L"}${px.toFixed(1)} ${py.toFixed(1)} `;
      first = false;
    }
    x += wordLen + 16 + r() * 10;
  }
  return d;
};

const LINES = Array.from({ length: 10 }, (_, i) => {
  const r = rnd(i + 3);
  const len = 330 + r() * 230;
  return { len, d: scribble(i + 1, len), dose: 70 + r() * 50 };
});
export const lineLen = (i: number) => LINES[i].len;

export type PaperState = {
  lines: number[]; // 0..1 per line (drawn)
  ticks: [number, number]; // 0..1 per tick
  line1Marker?: number; // yellow marker under line 1 (from the headline underline)
  numRed?: number; // 0..1: the eight unticked numbers turn red
  blank?: number; // 0..1: dashed outline of the empty space
};

export const Paper: React.FC<{ s: PaperState; shadow?: boolean }> = ({ s, shadow = true }) => (
  <div
    style={{
      position: "relative",
      width: PAPER_W,
      height: PAPER_H,
      backgroundColor: colors.ivory,
      borderRadius: 14,
      boxShadow: shadow ? "0 40px 90px -30px rgba(0,0,0,.65), 0 2px 0 rgba(255,255,255,.6) inset" : undefined,
      overflow: "hidden",
      fontFamily: fonts.sans,
    }}
  >
    {/* faint paper grain and ruled lines */}
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(240,232,214,.0), rgba(240,232,214,.55))" }} />
    {/* header: Rx and empty fields only */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 150, backgroundColor: "#eef1f7", borderBottom: `3px solid ${colors.ink700}` }} />
    <div style={{ position: "absolute", left: 40, top: 16, fontFamily: '"Noto Serif Devanagari", serif', fontStyle: "italic", fontWeight: 700, fontSize: 64, color: colors.ink700 }}>
      Rx
    </div>
    {[
      ["नाम", 150, 26, 300],
      ["उमेर", 150, 88, 100],
      ["मिति", 380, 88, 120],
    ].map(([label, x, y, w]) => (
      <div key={label as string} style={{ position: "absolute", left: x as number, top: y as number, display: "flex", alignItems: "flex-end", gap: 10 }}>
        <span style={{ fontSize: 28, color: colors.text, fontWeight: 600 }}>{label}:</span>
        <span style={{ width: w as number, borderBottom: "2px dotted #9aa3b8", height: 30 }} />
      </div>
    ))}
    {Array.from({ length: 10 }, (_, i) => (
      <div key={i} style={{ position: "absolute", left: 40, right: 40, top: LINE_Y(i) + 14, borderBottom: "1.5px solid #e3e7f0" }} />
    ))}
    <svg width={PAPER_W} height={PAPER_H} style={{ position: "absolute", inset: 0 }}>
      {/* yellow marker under line 1: the headline's underline, landed */}
      {s.line1Marker ? (
        <rect x={LINE_X - 10} y={LINE_Y(0) - 4} width={LINES[0].len + 20} height={18} rx={9} fill={colors.marker} opacity={0.55 * s.line1Marker} />
      ) : null}
      {LINES.map((l, i) => {
        const p = s.lines[i] ?? 0;
        if (p <= 0) return null;
        const red = !TICKS.includes(i) ? (s.numRed ?? 0) : 0;
        return (
          <g key={i}>
            <text x={44} y={LINE_Y(i) + 8} fontSize={30} fontWeight={700} fill={red > 0.5 ? colors.red : colors.pen} opacity={Math.min(1, p * 3)} style={{ fontFamily: fonts.sans }}>
              {ne(i + 1)}.
            </text>
            <path
              d={l.d}
              transform={`translate(${LINE_X} ${LINE_Y(i)})`}
              fill="none"
              stroke={colors.pen}
              strokeWidth={3.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - p}
            />
          </g>
        );
      })}
      {TICKS.map((li, k) => {
        const p = s.ticks[k];
        if (p <= 0) return null;
        const x = LINE_X + LINES[li].len + 34;
        const y = LINE_Y(li) - 6;
        return (
          <path
            key={li}
            d={`M${x} ${y} l14 16 l30 -38`}
            fill="none"
            stroke={colors.ink900}
            strokeWidth={8}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - p}
          />
        );
      })}
      {s.blank ? (
        <rect
          x={BLANK.x}
          y={BLANK.y}
          width={BLANK.w}
          height={BLANK.h}
          rx={16}
          fill="none"
          stroke={colors.red}
          strokeWidth={3}
          strokeDasharray="14 12"
          opacity={0.75 * s.blank}
        />
      ) : null}
    </svg>
    {/* doctor's signature line at the bottom (empty) */}
    <div style={{ position: "absolute", right: 46, bottom: 34, display: "flex", alignItems: "flex-end", gap: 10 }}>
      <span style={{ fontSize: 26, color: colors.text, fontWeight: 600 }}>हस्ताक्षर:</span>
      <span style={{ width: 200, borderBottom: "2px dotted #9aa3b8", height: 28 }} />
    </div>
  </div>
);

export const fullPaper: PaperState = { lines: Array(10).fill(1), ticks: [1, 1], line1Marker: 1 };
