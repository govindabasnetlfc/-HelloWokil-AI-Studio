import { interpolate } from "remotion";
import { fonts } from "../../brand";
import { clamp, colors, lerp, ramp, rampIO, rampOut, type Moments } from "./layout";

// "माथिका ब्याटर नचल्दा…" → the batting order board; "कोच फेरिए, ब्याटर उही" → the same board in
// one dressing-room frame while the coach behind it changes; then focus moves to the bench,
// where a new batter tightens his gloves and waits. Generic people: no faces of real players,
// no names, no shirt numbers.

const ROOM_W = 1640;
const PAN = 600; // camera move to the bench
const NE = ["१", "२", "३", "४", "५", "६", "७"];

const Helmet: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -26 8 C -26 -22 26 -22 26 8 Z" fill={colors.navy700} />
    <rect x={-26} y={6} width={52} height={6} rx={3} fill={colors.red} />
    {[-14, -4, 6, 16].map((gx) => (
      <line key={gx} x1={gx - 4} x2={gx - 4} y1={12} y2={26} stroke="#c9d3e6" strokeWidth={2.4} />
    ))}
    <line x1={-22} x2={18} y1={20} y2={20} stroke="#c9d3e6" strokeWidth={2.4} />
  </g>
);

// The board: rows 1–7, helmet and a blank name line on each (no names).
const Board: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const restore = ramp(f, m.roomAt, m.roomAt + 10); // back to plain rows in the room
  const topDim = ramp(f, m.topFailAt, m.topFailAt + 8) * (1 - restore);
  const lowerGlow = ramp(f, m.lowerAt, m.lowerAt + 8) * (1 - restore);
  const q = (k: number) => rampOut(f, m.whoAt + k * 3, m.whoAt + k * 3 + 8) * (1 - restore);
  const sweep = interpolate(f, [m.sameAt - 2, m.sameAt + 20], [-1, 8], clamp);
  const lift = interpolate(f, [m.againAt, m.againAt + 6, m.pickAt + 2, m.pickAt + 6], [0, 1, 1, 0], clamp);
  const tick = rampOut(f, m.pickAt + 4, m.pickAt + 12);
  return (
    <svg width={540} height={860} viewBox="0 0 540 860" style={{ overflow: "visible" }}>
      <rect x={0} y={0} width={540} height={860} rx={22} fill="#c9c0ad" />
      <rect x={12} y={12} width={516} height={836} rx={16} fill={colors.ivory} />
      <text x={270} y={92} textAnchor="middle" fontFamily={fonts.sans} fontWeight={800} fontSize={46} fill={colors.ink}>
        ब्याटिङ अर्डर
      </text>
      <line x1={50} x2={490} y1={124} y2={124} stroke="#d7cfbd" strokeWidth={3} />
      {NE.map((n, k) => {
        const y = 150 + k * 98;
        const dim = k < 4 ? topDim : 0;
        const glow = k >= 4 ? lowerGlow : 0;
        const sw = Math.max(0, 1 - Math.abs(sweep - k) / 1.2);
        const up = k === 2 ? lift : 0;
        return (
          <g key={k} transform={`translate(${-up * 10} ${-up * 8}) scale(${1 + up * 0.04})`} style={{ transformOrigin: `270px ${y + 40}px` }} opacity={1 - dim * 0.62}>
            <rect x={30} y={y} width={480} height={82} rx={14} fill={glow > 0 ? `rgba(233,185,73,${0.18 * glow})` : sw > 0 ? `rgba(233,185,73,${0.3 * sw})` : "#efe9dc"} stroke={up > 0 ? colors.ink : "none"} strokeWidth={up * 3} />
            <circle cx={78} cy={y + 41} r={26} fill={colors.navy800} />
            <text x={78} y={y + 53} textAnchor="middle" fontFamily={fonts.sans} fontWeight={800} fontSize={32} fill="#fff">
              {n}
            </text>
            <Helmet x={146} y={y + 36} s={0.95} />
            {q(k - 4) > 0 && k >= 4 ? (
              <text x={300} y={y + 62} textAnchor="middle" fontFamily={fonts.sans} fontWeight={800} fontSize={58 * (0.6 + 0.4 * q(k - 4))} fill={colors.red} opacity={q(k - 4)}>
                ?
              </text>
            ) : (
              <>
                <rect x={196} y={y + 28} width={230} height={14} rx={7} fill="#cfc6b3" />
                <rect x={196} y={y + 52} width={150} height={10} rx={5} fill="#dfd8c8" />
              </>
            )}
            {dim > 0 ? <path d={`M 460 ${y + 26} l 0 30 m -12 -12 l 12 12 l 12 -12`} stroke={colors.red} strokeWidth={5} fill="none" strokeLinecap="round" opacity={dim} /> : null}
            {k === 2 && tick > 0 ? (
              <path d={`M 444 ${y + 42} l 14 14 l 28 -30`} stroke={colors.red} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${tick} 1`} />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

const Coach: React.FC<{ variant: "a" | "b" }> = ({ variant }) => {
  const a = variant === "a";
  const shirt = a ? "#e8e1d2" : "#b52230";
  const cap = a ? colors.red : colors.navy700;
  return (
    <g>
      {/* legs */}
      <rect x={-52} y={330} width={44} height={300} rx={16} fill="#232a3a" />
      <rect x={8} y={330} width={44} height={300} rx={16} fill="#232a3a" />
      {/* body */}
      <path d={a ? "M -96 120 C -96 70 96 70 96 120 L 84 350 L -84 350 Z" : "M -110 130 C -110 70 110 70 110 130 L 96 350 L -96 350 Z"} fill={shirt} />
      {/* arms and clipboard / tablet */}
      <rect x={-130} y={120} width={40} height={200} rx={18} fill={shirt} />
      <rect x={a ? 90 : 100} y={120} width={40} height={180} rx={18} fill={shirt} />
      <rect x={a ? -70 : -60} y={190} width={a ? 90 : 110} height={a ? 120 : 80} rx={8} fill={a ? "#c9b48a" : "#1b1e26"} transform="rotate(-8)" />
      {/* head */}
      <rect x={-22} y={40} width={44} height={50} fill="#9c6a45" />
      <circle cx={0} cy={0} r={62} fill="#a8734c" />
      {a ? null : <path d="M -50 20 C -40 66 40 66 50 20 C 40 44 -40 44 -50 20 Z" fill="#2b211a" />}
      {a ? null : (
        <g stroke="#111" strokeWidth={4} fill="none">
          <circle cx={-22} cy={-4} r={14} />
          <circle cx={22} cy={-4} r={14} />
          <line x1={-8} x2={8} y1={-4} y2={-4} />
        </g>
      )}
      {/* cap */}
      <path d="M -64 -14 C -64 -76 64 -76 64 -14 Z" fill={cap} />
      <path d="M -64 -16 L -110 -6 C -100 2 -70 0 -60 -4 Z" fill={cap} />
    </g>
  );
};

const BenchBatter: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const strap = Math.sin(f / 4.5) * 6 * (f < m.chanceAt ? 1 : 0.4);
  const up = rampIO(f, m.chanceAt - 4, m.chanceAt + 10); // looks up toward the board
  const headRot = lerp(14, -10, up);
  return (
    <g>
      {/* bench */}
      <rect x={900} y={1290} width={700} height={34} rx={8} fill="#7a5532" />
      <rect x={930} y={1322} width={24} height={150} fill="#5c3f25" />
      <rect x={1550} y={1322} width={24} height={150} fill="#5c3f25" />
      {/* bat leaning on the bench, helmet on it */}
      <g transform="rotate(10 1500 1300)">
        <rect x={1488} y={980} width={34} height={320} rx={12} fill="#d9b77c" stroke="#8a6a3a" strokeWidth={3} />
        <rect x={1497} y={900} width={16} height={90} rx={6} fill="#20252f" />
      </g>
      <Helmet x={1370} y={1262} s={1.6} />
      {/* legs with pads */}
      <path d="M 1196 1268 C 1150 1250 1060 1246 1010 1258 L 1012 1316 C 1070 1312 1150 1316 1200 1322 Z" fill="#eef0f3" />
      <rect x={968} y={1270} width={92} height={230} rx={30} fill="#f7f7f4" stroke="#cfd4dc" strokeWidth={4} />
      {[990, 1014, 1038].map((x) => (
        <line key={x} x1={x} x2={x} y1={1290} y2={1480} stroke="#d6dae2" strokeWidth={4} />
      ))}
      <rect x={950} y={1488} width={120} height={40} rx={16} fill="#f2f2f2" />
      {/* torso */}
      <path d="M 1120 1000 C 1170 980 1240 990 1250 1040 L 1236 1290 L 1110 1290 Z" fill="#1d4fa8" />
      <path d="M 1236 1050 L 1226 1290 L 1206 1290 L 1216 1050 Z" fill={colors.red} />
      {/* arms to the gloves on his lap */}
      <path d="M 1150 1030 C 1110 1090 1090 1150 1080 1200 L 1110 1210 C 1124 1160 1150 1100 1180 1050 Z" fill="#1d4fa8" />
      <path d="M 1086 1196 C 1070 1210 1050 1220 1030 1222 L 1032 1196 C 1050 1194 1064 1188 1080 1180 Z" fill="#a8734c" />
      <g transform={`translate(${strap * 0.4} 0)`}>
        <rect x={986} y={1170} width={70} height={64} rx={18} fill="#f4f6f8" stroke="#b9c3d6" strokeWidth={4} />
        <rect x={1046 + strap} y={1186} width={30} height={26} rx={6} fill={colors.navy700} />
      </g>
      <rect x={1032} y={1150} width={64} height={60} rx={18} fill="#f4f6f8" stroke="#b9c3d6" strokeWidth={4} transform={`rotate(${-12 + strap} 1064 1180)`} />
      {/* head (3/4, facing left) */}
      <g transform={`rotate(${headRot} 1180 990)`}>
        <rect x={1158} y={950} width={44} height={60} fill="#91603e" />
        <path d="M 1110 900 C 1110 840 1160 820 1196 824 C 1240 830 1262 870 1256 920 C 1250 980 1210 1000 1170 996 C 1136 992 1110 960 1110 930 Z" fill="#a8734c" />
        <path d="M 1110 902 C 1104 920 1100 930 1104 938 L 1116 936 Z" fill="#a8734c" />
        <ellipse cx={1236} cy={910} rx={14} ry={22} fill="#91603e" />
        <path d="M 1112 880 C 1112 830 1160 812 1200 816 C 1246 822 1266 860 1258 900 C 1246 878 1226 866 1200 862 C 1170 858 1140 862 1112 880 Z" fill="#14100d" />
        <ellipse cx={1140} cy={904} rx={7} ry={6} fill="#1a110c" />
        <path d="M 1126 888 L 1154 884" stroke="#14100d" strokeWidth={6} strokeLinecap="round" />
        <path d="M 1128 948 L 1148 946" stroke="#6d3826" strokeWidth={5} strokeLinecap="round" />
      </g>
    </g>
  );
};

export const DressingRoom: React.FC<{ f: number; m: Moments; endAt: number }> = ({ f, m, endAt }) => {
  const show = ramp(f, m.orderAt, m.orderAt + 8) * (1 - ramp(f, endAt - 4, endAt + 4));
  if (show <= 0) return null;
  const roomIn = rampIO(f, m.roomAt - 2, m.roomAt + 12);
  const pan = rampIO(f, m.benchAt - 2, m.benchAt + 22);
  // board: centred for the batting order, then into the room's foreground
  const bx = lerp(270, 70, roomIn);
  const by = lerp(470 + (1 - ramp(f, m.orderAt, m.orderAt + 10)) * 60, 560, roomIn);
  const swap = rampIO(f, m.coachSwapAt - 2, m.coachSwapAt + 10);
  const camX = -PAN * pan;
  const boardBlur = 7 * pan;
  const backBlur = lerp(2.5, 0, pan); // coach and bench behind are soft until the focus moves
  const q = rampOut(f, m.chanceAt - 2, m.chanceAt + 14);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: show }}>
      <div style={{ position: "absolute", inset: 0, opacity: roomIn }}>
        <svg width={ROOM_W} height={1920} viewBox={`0 0 ${ROOM_W} 1920`} style={{ position: "absolute", left: camX, top: 0 }}>
          <defs>
            <linearGradient id="wall" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#0a1530" />
              <stop offset="1" stopColor="#13264c" />
            </linearGradient>
          </defs>
          <rect width={ROOM_W} height={1430} fill="url(#wall)" />
          <rect y={1430} width={ROOM_W} height={490} fill="#21180f" />
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={i} x1={0} x2={ROOM_W} y1={1460 + i * 52} y2={1460 + i * 52} stroke="#2c2015" strokeWidth={3} />
          ))}
          <rect x={0} y={150} width={ROOM_W} height={18} fill="#e9b949" opacity={0.12} />
          {/* lockers */}
          {Array.from({ length: 10 }).map((_, i) => (
            <g key={i} transform={`translate(${30 + i * 160} 420)`}>
              <rect width={150} height={1010} rx={6} fill="#172b57" />
              {[30, 46, 62].map((y) => (
                <rect key={y} x={40} y={y} width={70} height={6} rx={3} fill="#0d1a38" />
              ))}
              <rect x={118} y={480} width={10} height={70} rx={5} fill="#3b5592" />
            </g>
          ))}
          {/* shirts hanging on hooks (no numbers) */}
          {[1010, 1330].map((x, i) => (
            <path key={x} d={`M ${x} 560 l 50 -20 l 30 20 l 50 -20 l 50 20 l -20 60 l -16 -8 l 0 170 l -128 0 l 0 -170 l -16 8 Z`} fill={i ? colors.red : "#1d4fa8"} opacity={0.85} />
          ))}
          {/* coach behind, out of focus until the change */}
          <g style={{ filter: `blur(${backBlur + 5 * pan}px) brightness(0.8)` }}>
            <g transform={`translate(${780 + swap * 260} 800)`} opacity={1 - swap}>
              <Coach variant="a" />
            </g>
            <g transform={`translate(${780 - (1 - swap) * 260} 800)`} opacity={swap}>
              <Coach variant="b" />
            </g>
          </g>
          <g style={{ filter: `blur(${backBlur * 1.2}px)` }}>
            <BenchBatter f={f} m={m} />
          </g>
        </svg>
      </div>
      {/* the board in front */}
      <div style={{ position: "absolute", left: bx + camX * 1.15, top: by, filter: boardBlur > 0.2 ? `blur(${boardBlur}px)` : undefined, boxShadow: "0 50px 90px -30px rgba(0,0,0,.7)", borderRadius: 22 }}>
        <Board f={f} m={m} />
      </div>
      {/* the question, calm */}
      {q > 0 ? (
        <div
          style={{
            position: "absolute",
            top: 290,
            left: 70,
            right: 70,
            textAlign: "center",
            fontFamily: fonts.sans,
            fontWeight: 800,
            fontSize: 80,
            lineHeight: 1.3,
            color: colors.offWhite,
            opacity: q,
            translate: `0px ${(1 - q) * 16}px`,
            textShadow: "0 6px 24px rgba(0,0,0,.6)",
          }}
        >
          <span style={{ color: colors.gold }}>मौका</span> पाउन
          <br />के गर्नुपर्छ?
        </div>
      ) : null}
    </div>
  );
};
