import { interpolate } from "remotion";
import { fonts } from "../../brand";
import { PAPER_H, PAPER_W, Paper, fullPaper } from "./Paper";
import { HAND_SCREEN } from "./Opening";
import { DOCTOR, NURSE, PersonAt } from "./Person";
import { clamp, colors, lerp, pop, ramp, rampIO, type Moments } from "./layout";

// Original illustration of a Nepali government hospital (symbolic): a ward through a doorway
// with the wife resting in bed (left), a long steel bench, and the 'फार्मेसी' window with its
// counter tray (right). The husband stands at the window holding the same prescription.
// One world (1440 x 1920); a camera frames each beat, with focus moving between the two.
export const WORLD_W = 1440;
const SKIN_H = "#b97f52";
const SKIN_W = "#c48a5e";
const HAIR = "#1d1a20";
const JACKET = "#36465f";
const JACKET_D = "#2b3850";
const SHIRT = "#e2dccb";
const TROUSER = "#2a2e38";
const SHAWL = "#8e2a3a";
const BLANKET = "#b9c7da";
const PAPER_AT = { cx: 1000, cy: 1190, scale: 0.2, rot: -5 }; // the prescription in his hand

const Background: React.FC = () => (
  <svg width={WORLD_W} height={1920} viewBox={`0 0 ${WORLD_W} 1920`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <defs>
      <linearGradient id="bp-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e4ddcc" />
        <stop offset="1" stopColor="#ece6d8" />
      </linearGradient>
      <linearGradient id="bp-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#b3b8c3" />
        <stop offset="1" stopColor="#8f96a5" />
      </linearGradient>
      <linearGradient id="bp-glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="rgba(205,222,240,.42)" />
        <stop offset="0.5" stopColor="rgba(205,222,240,.18)" />
        <stop offset="1" stopColor="rgba(205,222,240,.34)" />
      </linearGradient>
      <linearGradient id="bp-ward" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#eef1f5" />
        <stop offset="1" stopColor="#dfe4ea" />
      </linearGradient>
    </defs>
    {/* wall, dado, floor (extended beyond the world for wide shots) */}
    <rect x={-800} y={-900} width={WORLD_W + 1600} height={1900} fill="url(#bp-wall)" />
    <rect x={-800} y={1000} width={WORLD_W + 1600} height={250} fill="#a9bbb6" />
    <rect x={-800} y={994} width={WORLD_W + 1600} height={10} fill="#8ea59f" />
    <rect x={-800} y={1250} width={WORLD_W + 1600} height={1600} fill="url(#bp-floor)" />
    {[1300, 1380, 1490, 1640, 1840].map((y) => (
      <line key={y} x1={-800} x2={WORLD_W + 800} y1={y} y2={y} stroke="rgba(255,255,255,.18)" strokeWidth={3} />
    ))}
    {Array.from({ length: 15 }, (_, i) => (
      <line key={i} x1={i * 120 - 120} y1={1250} x2={(i * 120 - 120 - 720) * 1.9 + 720} y2={2400} stroke="rgba(255,255,255,.13)" strokeWidth={3} />
    ))}

    {/* ward doorway with the bed */}
    <rect x={70} y={480} width={570} height={770} fill="url(#bp-ward)" />
    <rect x={70} y={1150} width={570} height={100} fill="#cdd3dc" />
    <rect x={250} y={590} width={250} height={210} rx={8} fill="#cfe2f2" stroke="#9aa9bf" strokeWidth={10} />
    <line x1={375} y1={590} x2={375} y2={800} stroke="#9aa9bf" strokeWidth={6} />
    {/* IV stand */}
    <line x1={92} y1={700} x2={92} y2={1226} stroke="#8d97a9" strokeWidth={8} />
    <line x1={70} y1={1226} x2={116} y2={1226} stroke="#8d97a9" strokeWidth={8} />
    <rect x={74} y={712} width={36} height={70} rx={10} fill="rgba(220,236,250,.85)" stroke="#9fb0c6" strokeWidth={3} />
    <path d="M92 782 C 96 880, 210 900, 262 1004" fill="none" stroke="#b8c6d6" strokeWidth={3} />
    {/* bed */}
    <rect x={118} y={900} width={16} height={330} rx={6} fill="#8f99ad" />
    <rect x={560} y={960} width={16} height={270} rx={6} fill="#8f99ad" />
    <rect x={118} y={1046} width={458} height={26} rx={6} fill="#a4aec0" />
    <rect x={130} y={1012} width={440} height={40} rx={14} fill="#f3f4f6" />
    {[150, 545].map((x) => (
      <g key={x}>
        <line x1={x} y1={1072} x2={x} y2={1210} stroke="#8f99ad" strokeWidth={10} />
        <circle cx={x} cy={1218} r={13} fill="#5d6678" />
      </g>
    ))}
    {/* curtain and door frame */}
    <path d="M560 486 C 590 640, 570 860, 600 1246 L 640 1246 L 640 486 Z" fill="#c4d4e8" />
    <path d="M585 520 C 600 700, 592 900, 610 1240" fill="none" stroke="#adc0da" strokeWidth={5} />
    <rect x={62} y={472} width={586} height={782} fill="none" stroke="#7c8aa5" strokeWidth={16} />
    <rect x={285} y={404} width={150} height={58} rx={8} fill="#fffdf8" stroke={colors.ink900} strokeWidth={3} />
    <text x={360} y={444} textAnchor="middle" fontSize={34} fontWeight={700} fill={colors.ink900} style={{ fontFamily: fonts.sans }}>
      वार्ड
    </text>

    {/* pharmacy window */}
    <rect x={900} y={420} width={420} height={100} rx={10} fill="#fffdf8" stroke={colors.ink900} strokeWidth={4} />
    <text x={1110} y={492} textAnchor="middle" fontSize={68} fontWeight={800} fill={colors.red} style={{ fontFamily: fonts.sans }}>
      फार्मेसी
    </text>
    <rect x={840} y={560} width={560} height={520} fill="#263150" />
    {[680, 800, 920].map((y) => (
      <rect key={y} x={856} y={y} width={528} height={10} fill="#3c4a6c" />
    ))}
    <rect x={880} y={640} width={46} height={40} fill="#5a6a8e" />
    <rect x={1290} y={880} width={58} height={40} fill="#596d93" />
    <rect x={840} y={560} width={560} height={420} fill="url(#bp-glass)" />
    <rect x={1010} y={980} width={180} height={100} fill="#1d2640" />
    <path d="M870 590 L 960 590 L 900 700 Z" fill="rgba(255,255,255,.12)" />
    <rect x={840} y={560} width={560} height={520} fill="none" stroke="#4b5a78" strokeWidth={16} />
    <line x1={1010} y1={980} x2={1190} y2={980} stroke="#4b5a78" strokeWidth={8} />
    {/* counter ledge and the empty tray */}
    <rect x={800} y={1080} width={640} height={22} fill="#cfd6e1" />
    <rect x={800} y={1102} width={640} height={148} fill="#99a5b8" />
    <ellipse cx={1100} cy={1083} rx={74} ry={6} fill="rgba(0,0,0,.28)" />
    {/* tray: 128 x 44 seen from a little above, open and empty */}
    <path d="M1044 1036 L 1156 1036 L 1164 1052 L 1036 1052 Z" fill="#aeb7c6" stroke="#9aa4b5" strokeWidth={2} />
    <path d="M1050 1039 L 1150 1039 L 1155 1049 L 1045 1049 Z" fill="#c4cbd7" />
    <rect x={1036} y={1052} width={128} height={28} rx={4} fill="#dfe4ec" stroke="#b3bccb" strokeWidth={2} />
    <line x1={1040} y1={1055} x2={1160} y2={1055} stroke="rgba(255,255,255,.7)" strokeWidth={2} />

    {/* bench and one person waiting */}
    <rect x={585} y={1218} width={380} height={18} rx={6} fill="#8f99ab" />
    <rect x={585} y={1296} width={380} height={20} rx={6} fill="#a3acbc" />
    {[600, 775, 950].map((x) => (
      <line key={x} x1={x} y1={1236} x2={x} y2={1390} stroke="#7d879a" strokeWidth={10} />
    ))}
    <g opacity={0.92}>
      <ellipse cx={668} cy={1150} rx={26} ry={30} fill="#b78457" />
      <path d="M640 1142 C 640 1110, 696 1108, 696 1140 C 690 1128, 650 1126, 640 1142 Z" fill="#c9c5c2" />
      <path d="M626 1176 C 640 1166, 700 1166, 712 1180 L 722 1300 L 618 1300 Z" fill="#6f5d80" />
      <path d="M626 1296 L 700 1296 L 704 1380 L 690 1380 L 680 1318 L 640 1318 L 636 1380 L 622 1380 Z" fill="#4f4a5c" />
    </g>
  </svg>
);

// The wife resting in bed (same face, hair and maroon shawl in every shot); the blanket rises
// and falls with her breathing.
const Wife: React.FC<{ f: number }> = ({ f }) => {
  const sy = 1 + 0.07 * (0.5 - 0.5 * Math.cos((2 * Math.PI * f) / 84));
  return (
    <svg width={WORLD_W} height={1920} viewBox={`0 0 ${WORLD_W} 1920`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {/* the wife, resting: same face, hair and maroon shawl in every shot */}
    <ellipse cx={196} cy={1000} rx={68} ry={24} fill="#fbfbfc" stroke="#e1e4ea" strokeWidth={2} />
    <path d="M150 996 C 150 950, 196 930, 228 948 C 246 958, 250 980, 244 1000 Z" fill={HAIR} />
    <ellipse cx={158} cy={1000} rx={22} ry={16} fill={HAIR} />
    <ellipse cx={216} cy={978} rx={30} ry={35} fill={SKIN_W} />
    <path d="M200 958 C 214 946, 236 950, 246 966 C 232 958, 214 958, 200 966 Z" fill={HAIR} />
    <path d="M222 972 q8 4 14 0" fill="none" stroke="#5a3626" strokeWidth={2.6} strokeLinecap="round" />
    <path d="M244 984 q5 6 -1 10" fill="none" stroke="#9c6a44" strokeWidth={2.4} strokeLinecap="round" />
      <g transform={`translate(0 ${1048 * (1 - sy)}) scale(1 ${sy})`}>
    <path d="M214 1000 C 236 1006, 262 1000, 290 1006 L 300 1030 L 214 1030 Z" fill={SHAWL} />
    <path d="M250 1010 C 320 996, 360 1000, 400 1004 C 440 990, 470 992, 500 1002 C 530 1006, 556 1008, 566 1016 L 566 1048 L 250 1048 Z" fill={BLANKET} />
    {[300, 350, 400, 450, 500].map((x) => (
      <line key={x} x1={x} y1={1004} x2={x - 6} y2={1048} stroke="#a3b4cb" strokeWidth={4} />
    ))}
    <path d="M286 1018 C 300 1012, 336 1014, 352 1020" fill="none" stroke={SKIN_W} strokeWidth={12} strokeLinecap="round" />
    <path d="M276 1018 C 284 1014, 292 1014, 300 1016" fill="none" stroke={SHAWL} strokeWidth={14} strokeLinecap="round" />
      </g>
    </svg>
  );
};

// Life in the ward: a bedside monitor with a moving heart trace, and the IV drip.
export const ECG_PERIOD = 24; // frames per beat (the trace moves 4 px a frame, a beat every 96 px)
export const ECG_BEEP = 9; // the spike enters the screen when f % ECG_PERIOD === ECG_BEEP
const ecgY = (x: number) => {
  const u = ((x % 96) + 96) % 96;
  if (u > 40 && u < 46) return -6 * Math.sin(((u - 40) / 6) * Math.PI);
  if (u >= 50 && u < 54) return 8 * ((u - 50) / 4);
  if (u >= 54 && u < 58) return 8 - 40 * ((u - 54) / 4);
  if (u >= 58 && u < 63) return -32 + 40 * ((u - 58) / 5);
  if (u >= 63 && u < 66) return 8 - 8 * ((u - 63) / 3);
  if (u > 74 && u < 86) return -8 * Math.sin(((u - 74) / 12) * Math.PI);
  return 0;
};
const WardLife: React.FC<{ f: number }> = ({ f }) => {
  const X0 = 402;
  const W = 116;
  const pts = Array.from({ length: 59 }, (_, i) => {
    const x = X0 + 2 + i * 2;
    return `${x},${858 + ecgY(i * 2 + f * 4)}`;
  }).join(" ");
  const drop = (f % 28) / 28;
  return (
    <svg width={WORLD_W} height={1920} viewBox={`0 0 ${WORLD_W} 1920`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {/* monitor on a wall arm */}
      <line x1={460} y1={812} x2={460} y2={790} stroke="#8d97a9" strokeWidth={8} />
      <rect x={X0 - 10} y={808} width={W + 20} height={100} rx={12} fill="#3a4256" />
      <rect x={X0} y={818} width={W} height={80} rx={6} fill="#0c1a17" />
      <polyline points={pts} fill="none" stroke="#45e08a" strokeWidth={3} strokeLinejoin="round" />
      <path d="M0 4 C -8 -6, -16 2, 0 12 C 16 2, 8 -6, 0 4 Z" transform={`translate(${X0 + W - 14} 826) scale(.8)`} fill="#e8364f" opacity={0.6 + 0.4 * Math.max(0, Math.cos((2 * Math.PI * (f - ECG_BEEP)) / ECG_PERIOD))} />
      {/* IV drip chamber with a falling drop */}
      <rect x={85} y={784} width={14} height={32} rx={4} fill="rgba(220,236,250,.9)" stroke="#9fb0c6" strokeWidth={2} />
      <ellipse cx={92} cy={788 + drop * 22} rx={3} ry={4} fill="#8fb4d8" opacity={drop < 0.9 ? 1 : 0} />
    </svg>
  );
};

// The husband (navy jacket, light shirt, dark trousers). Head faces the window; it turns
// toward the bed in the last shot.
const HEAD_CX = 885;
const FaceRight: React.FC = () => (
  <g>
    <rect x={866} y={836} width={40} height={74} rx={14} fill={SKIN_H} />
    <ellipse cx={885} cy={790} rx={54} ry={64} fill={SKIN_H} />
    <ellipse cx={858} cy={800} rx={10} ry={16} fill="#a86f46" />
    <path d="M832 802 C 822 742, 860 714, 900 718 C 934 722, 946 748, 940 770 C 926 754, 900 748, 876 756 C 866 770, 864 790, 852 806 Z" fill={HAIR} />
    <path d="M902 768 Q 914 762 928 764" fill="none" stroke={HAIR} strokeWidth={5} strokeLinecap="round" />
    <ellipse cx={916} cy={784} rx={5} ry={6} fill="#20160f" />
    <path d="M934 786 L 944 810 L 930 814" fill={SKIN_H} stroke="#9c663f" strokeWidth={2.4} strokeLinejoin="round" />
    <path d="M906 826 Q 922 820 936 828 Q 922 832 906 830 Z" fill={HAIR} />
    <path d="M912 842 Q 922 845 930 841" fill="none" stroke="#6a3c2a" strokeWidth={2.6} strokeLinecap="round" />
  </g>
);

const Husband: React.FC<{ turn: number }> = ({ turn }) => (
  <svg width={WORLD_W} height={1920} viewBox={`0 0 ${WORLD_W} 1920`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <ellipse cx={882} cy={1752} rx={140} ry={18} fill="rgba(0,0,0,.18)" />
    {/* legs and shoes */}
    <path d="M820 1290 L 872 1290 L 868 1730 L 824 1730 Z" fill={TROUSER} />
    <path d="M884 1290 L 940 1290 L 936 1730 L 892 1730 Z" fill="#30343f" />
    <path d="M812 1724 L 872 1724 L 876 1752 L 800 1752 Q 798 1734 812 1724 Z" fill="#17181c" />
    <path d="M890 1724 L 950 1724 Q 970 1736 966 1752 L 888 1752 Z" fill="#17181c" />
    {/* far arm, hanging */}
    <path d="M806 912 C 788 1000, 786 1120, 790 1250 L 822 1252 C 826 1130, 830 1010, 836 930 Z" fill={JACKET_D} />
    <ellipse cx={806} cy={1268} rx={17} ry={22} fill={SKIN_H} />
    {/* torso: jacket over a light shirt */}
    <path d="M806 902 C 830 884, 940 884, 962 902 L 954 1306 L 814 1306 Z" fill={JACKET} />
    <path d="M866 892 L 885 968 L 904 892 Z" fill={SHIRT} />
    <path d="M862 892 L 885 1010 L 870 1306 M 908 892 L 885 1010" fill="none" stroke={JACKET_D} strokeWidth={4} />
    <rect x={814} y={1282} width={140} height={14} fill={JACKET_D} />
    {/* head: crossfade from facing the window to facing the bed */}
    <g opacity={1 - turn}>
      <FaceRight />
    </g>
    <g opacity={turn} transform={`translate(${2 * HEAD_CX - 6} 0) scale(-1 1)`}>
      <FaceRight />
    </g>
    {/* near arm toward the hand that holds the prescription */}
    <path d="M934 906 C 972 960, 990 1060, 1000 1130 C 1010 1170, 1030 1200, 1054 1214 L 1070 1186 C 1046 1170, 1030 1140, 1024 1110 C 1014 1040, 996 950, 958 900 Z" fill={JACKET} />
  </svg>
);

// His hand holds the prescription by its right edge: the palm and thumb behind the sheet, four
// fingers curled round the edge, so only their tips (with nails) show on the front, close together.
const FINGERS = [
  { y: 1186, len: 34 },
  { y: 1205, len: 38 },
  { y: 1224, len: 35 },
  { y: 1242, len: 27 },
];
const Hand: React.FC = () => (
  <svg width={WORLD_W} height={1920} viewBox={`0 0 ${WORLD_W} 1920`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <g transform="rotate(-5 1082 1215)">
      {/* the bent fingers beyond the edge (their backs) */}
      <path d="M1078 1174 C 1100 1170, 1114 1184, 1114 1206 L 1112 1240 C 1110 1258, 1096 1266, 1078 1262 Z" fill="#a86f46" />
      <path d="M1080 1196 q 18 2 30 0 M 1080 1215 q 18 2 32 0 M 1080 1234 q 16 2 28 0" fill="none" stroke="#8e5a37" strokeWidth={2.4} strokeLinecap="round" />
      {/* soft shadow on the paper, then the four fingertips on the front */}
      <ellipse cx={1070} cy={1216} rx={16} ry={38} fill="rgba(0,0,0,.07)" />
      {FINGERS.map((g, i) => (
        <g key={i}>
          <rect x={1082 - g.len} y={g.y - 9} width={g.len + 4} height={18} rx={9} fill={SKIN_H} stroke="#9c663f" strokeWidth={2} />
          <ellipse cx={1082 - g.len + 9} cy={g.y} rx={5.5} ry={5} fill="#d8a47c" />
        </g>
      ))}
    </g>
  </svg>
);

type Key = [number, number, number, number, number, number]; // frame, scale, focusX, focusY, bgBlur, fgBlur
const camAt = (f: number, keys: Key[]) => {
  if (f <= keys[0][0]) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, b] = [keys[i], keys[i + 1]];
    if (f <= b[0]) {
      const t = rampIO(f, a[0], b[0]);
      // zoom in log space so wide moves feel even
      const s = Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), t));
      return [f, s, lerp(a[2], b[2], t), lerp(a[3], b[3], t), lerp(a[4], b[4], t), lerp(a[5], b[5], t)] as Key;
    }
  }
  return keys[keys.length - 1];
};

const HAND_S = HAND_SCREEN.scale / PAPER_AT.scale; // 2.6: world paper matches the screen paper
// scene 2 (hospital): from the prescription in his hand out to the wide view, then to the bed,
// which moves into the top half when the screen splits (he runs in the bottom half)
const keysS2 = (m: Moments): Key[] => [
  [m.toHand + 14, HAND_S, PAPER_AT.cx, PAPER_AT.cy, 6, 0],
  [m.wideFrom, HAND_S * 0.95, PAPER_AT.cx - 10, PAPER_AT.cy - 20, 6, 0],
  [m.wideAt, 0.8, 740, 1060, 0, 0],
  [m.bedFrom, 0.86, 700, 1050, 0, 0],
  [m.bedAt, 1.5, 345, 1005, 0, 0],
  [m.splitAt, 1.54, 345, 1005, 0, 0],
  [m.splitAt + 16, 1.3, 330, 1120, 0, 0],
  [m.appIn + 14, 1.34, 330, 1118, 0, 0],
];
// scene 5: packets cut to the empty tray, then the counter, then the final shot
const keysS5 = (m: Moments): Key[] => [
  [m.cutAt, 3.4, 1100, 1058, 0, 4],
  [m.pullFrom, 3.2, 1100, 1058, 0, 4],
  [m.pullFrom + 30, 1.62, 1070, 830, 0, 1],
  [m.finalAt, 1.52, 1060, 840, 0, 0],
  // final: from the prescription in his hand, up to his face, then the bed comes into frame
  [m.finalAt + 18, HAND_S * 0.96, PAPER_AT.cx, PAPER_AT.cy, 5, 0],
  [m.riseAt, HAND_S * 0.96, PAPER_AT.cx, PAPER_AT.cy - 8, 5, 0],
  [m.turnAt - 4, 2.1, 905, 860, 6, 0],
  [m.revealFrom, 2.05, 900, 866, 6, 0],
  // wide enough for the bed and him, his head below the wish flow at the top (Wish.tsx)
  [m.revealAt, 0.92, 600, 1228, 1.5, 0],
  [m.end, 0.92, 590, 1230, 1.5, 0],
];

export const World: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const inS2 = f >= m.toHand + 6 && f < m.appIn + 14;
  const inS5 = f >= m.cutAt && f < m.ctaAt + 8;
  if (!inS2 && !inS5) return null;
  const k = inS2 ? camAt(f, keysS2(m)) : camAt(f, keysS5(m));
  const [, s, fx, fy, bgBlur, fgBlur] = k;
  const opacity = inS2 ? ramp(f, m.toHand + 6, m.toHand + 14) : 1;
  const turn = rampIO(f, m.turnAt, m.turnAt + 8);
  const fgShow = inS5 ? ramp(f, m.pullFrom + 4, m.pullFrom + 22) : 1;
  const wifeLight = inS2 ? ramp(f, m.bedFrom, m.bedAt) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity, backgroundColor: "#e4ddcc" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: WORLD_W,
          height: 1920,
          transformOrigin: "0 0",
          transform: `translate(${540 - fx * s}px, ${860 - fy * s}px) scale(${s})`,
        }}
      >
        <div style={{ position: "absolute", inset: 0, filter: bgBlur > 0.2 ? `blur(${bgBlur / s}px)` : undefined }}>
          <Background />
          <Wife f={f} />
          <WardLife f={f} />
          {/* the doctor at the foot of her bed, reading her chart (hospital scenes before the app) */}
          {inS2 ? (
            <svg width={WORLD_W} height={1920} viewBox={`0 0 ${WORLD_W} 1920`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
              <PersonAt x={604} y={1246} size={560} phase={0.02 * Math.sin(f / 20)} run={0} flip holding look={DOCTOR} />
            </svg>
          ) : null}
          {/* a nurse walks along the corridor while the camera is wide */}
          {inS2 && f >= m.wideFrom - 10 && f < m.bedAt ? (
            <svg width={WORLD_W} height={1920} viewBox={`0 0 ${WORLD_W} 1920`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
              <PersonAt x={lerp(-260, 1020, (f - (m.wideFrom - 10)) / (m.bedAt - (m.wideFrom - 10)))} y={1520} size={640} phase={(f - m.wideFrom) / 44} run={0} holding={false} look={NURSE} />
            </svg>
          ) : null}
          {/* a soft light on the bed when the story turns to the wife */}
          <div style={{ position: "absolute", left: 40, top: 760, width: 640, height: 420, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,248,225,.55), rgba(255,248,225,0))", opacity: wifeLight }} />
        </div>
        <div style={{ position: "absolute", inset: 0, opacity: fgShow, filter: fgBlur > 0.2 ? `blur(${fgBlur / s}px) brightness(${1 - fgBlur * 0.02})` : undefined }}>
          <Husband turn={turn} />
          <div
            style={{
              position: "absolute",
              left: PAPER_AT.cx - PAPER_W / 2,
              top: PAPER_AT.cy - PAPER_H / 2,
              width: PAPER_W,
              height: PAPER_H,
              scale: String(PAPER_AT.scale),
              rotate: `${PAPER_AT.rot}deg`,
            }}
          >
            <Paper s={fullPaper} shadow={false} />
          </div>
          <Hand />
        </div>
      </div>
      {/* gentle vignette */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(80% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(8,14,30,.38) 100%)" }} />
      <Symbolic f={f} />
    </div>
  );
};

const Symbolic: React.FC<{ f: number }> = () => (
  <div
    style={{
      position: "absolute",
      left: 56,
      top: 150,
      padding: "6px 20px 10px",
      borderRadius: 24,
      backgroundColor: "rgba(11,20,40,.72)",
      color: "#fff",
      fontFamily: fonts.sans,
      fontSize: 30,
      fontWeight: 700,
    }}
  >
    सांकेतिक दृश्य
  </div>
);

// "आजै": the third emphasis, over the prescription in his hand
export const Today: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.todayAt - 1 || f > m.todayAt + 34) return null;
  const p = pop(f, m.todayAt - 1, 10);
  const o = 1 - ramp(f, m.todayAt + 24, m.todayAt + 34);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1010,
        textAlign: "center",
        fontFamily: fonts.sans,
        fontSize: 170,
        fontWeight: 800,
        color: colors.red,
        WebkitTextStroke: "7px #fff",
        paintOrder: "stroke fill",
        textShadow: "0 24px 60px rgba(0,0,0,.4)",
        scale: String(interpolate(p, [0, 1], [0.5, 1], clamp)),
        opacity: o,
      }}
    >
      आजै
    </div>
  );
};
