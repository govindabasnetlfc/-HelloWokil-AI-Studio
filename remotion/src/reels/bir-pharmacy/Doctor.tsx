import { fonts } from "../../brand";
import { LINE_X, LINE_Y, lineLen } from "./Paper";
import { colors, lerp, pop, ramp, rampIO, rampOut, type Moments } from "./layout";

// v3: the doctor and Bir Hospital on screen (original illustrations, symbolic).
//  - "डाक्टरको पर्चामा…": a doctor at his desk in a Bir Hospital OPD room writes the prescription;
//    on "पर्चामा" the camera pushes into the paper, his pen writes the ten lines, and on "दसवटा"
//    the hand lifts off.
//  - "वीर अस्पतालको फार्मेसीमा पाइयो दुईटा": a whip to the hospital pharmacy window; the
//    pharmacist puts two boxes on the counter (the two ticks); on "आठवटा" eight empty slots.

type Kind = "doctor" | "pharmacist";
const SKIN = { doctor: "#a8744c", pharmacist: "#c48a5e" };
const SKIN_D = { doctor: "#946540", pharmacist: "#b07a50" };
const HAIR = "#211c1e";
export const COAT = "#eef1f6";
export const COAT_D = "#c9d1dd";

// A front-facing bust. Local units: origin at the base of the neck, head above, chest below.
export const Bust: React.FC<{ kind: Kind; eyesDown?: boolean; blink?: boolean }> = ({ kind, eyesDown, blink }) => {
  const skin = SKIN[kind];
  const skinD = SKIN_D[kind];
  const doc = kind === "doctor";
  const eyes = eyesDown || blink;
  return (
    <g>
      {/* coat and shirt */}
      <path d="M-178 270 L -172 74 C -170 32, -142 8, -98 0 L -40 -8 L 0 64 L 40 -8 L 98 0 C 142 8, 170 32, 172 74 L 178 270 Z" fill={COAT} stroke={COAT_D} strokeWidth={4} />
      <path d="M-40 -8 L 0 64 L 40 -8 Z" fill={doc ? "#9cc3e6" : "#6fb59a"} />
      {doc ? <path d="M-9 4 L 9 4 L 13 66 L 0 82 L -13 66 Z" fill={colors.ink800} /> : null}
      <path d="M-40 -8 L -4 100 M 40 -8 L 4 100" fill="none" stroke={COAT_D} strokeWidth={6} strokeLinecap="round" />
      <path d="M-56 -4 L -30 70 L -64 40 Z M 56 -4 L 30 70 L 64 40 Z" fill="#ffffff" opacity={0.7} />
      {/* chest pocket with a pen; ID badge */}
      <rect x={70} y={96} width={70} height={8} rx={3} fill={COAT_D} />
      <rect x={96} y={70} width={8} height={34} rx={3} fill={colors.ink800} />
      <rect x={-140} y={86} width={66} height={42} rx={6} fill="#ffffff" stroke={COAT_D} strokeWidth={3} />
      <path d="M-111 94 h8 v8 h8 v8 h-8 v8 h-8 v-8 h-8 v-8 h8 z" fill={colors.red} />
      {/* neck and head */}
      <rect x={-27} y={-46} width={54} height={56} rx={14} fill={skin} />
      <ellipse cx={-61} cy={-98} rx={12} ry={19} fill={skinD} />
      <ellipse cx={61} cy={-98} rx={12} ry={19} fill={skinD} />
      <ellipse cx={0} cy={-102} rx={62} ry={74} fill={skin} />
      {doc ? (
        <path d="M-66 -106 C -72 -170, -24 -192, 8 -188 C 52 -186, 74 -160, 66 -108 C 58 -140, 30 -152, 0 -148 C -30 -152, -58 -140, -66 -106 Z" fill={HAIR} />
      ) : (
        <g>
          <circle cx={0} cy={-182} r={26} fill={HAIR} />
          <path d="M-68 -96 C -76 -172, -24 -186, 0 -184 C 26 -186, 76 -172, 68 -96 C 62 -132, 34 -152, 0 -150 C -34 -152, -62 -132, -68 -96 Z" fill={HAIR} />
        </g>
      )}
      {/* brows, eyes (down while writing), nose, mouth */}
      <path d="M-40 -124 q 14 -8 28 -2 M 12 -126 q 14 -6 28 2" fill="none" stroke={HAIR} strokeWidth={6} strokeLinecap="round" />
      {eyes ? (
        <path d="M-38 -104 q 12 7 24 0 M 14 -104 q 12 7 24 0" fill="none" stroke="#24160f" strokeWidth={4.5} strokeLinecap="round" />
      ) : (
        <g fill="#24160f">
          <ellipse cx={-26} cy={-104} rx={6} ry={7.5} />
          <ellipse cx={26} cy={-104} rx={6} ry={7.5} />
        </g>
      )}
      {doc ? (
        <g fill="none" stroke="#2a2e38" strokeWidth={4}>
          <rect x={-46} y={-120} width={40} height={30} rx={10} />
          <rect x={6} y={-120} width={40} height={30} rx={10} />
          <path d="M-6 -108 q 6 -5 12 0" />
        </g>
      ) : null}
      <path d="M0 -92 L -7 -68 L 5 -66" fill="none" stroke={skinD} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
      {doc ? <path d="M-24 -56 q 24 -10 48 0 q -24 7 -48 0 Z" fill={HAIR} /> : null}
      <path d="M-14 -44 q 14 7 28 0" fill="none" stroke="#6a3c2a" strokeWidth={4} strokeLinecap="round" />
      {/* stethoscope round the neck */}
      {doc ? (
        <g fill="none" stroke="#5c6474" strokeWidth={9} strokeLinecap="round">
          <path d="M-36 -10 C -66 36, -62 120, -42 170" />
          <path d="M36 -10 C 66 36, 60 104, 46 146" />
          <circle cx={-42} cy={186} r={18} fill="#c9ced8" strokeWidth={6} />
        </g>
      ) : null}
    </g>
  );
};

// ---------------------------------------------------------------- the doctor's desk (c01)
// World units of the push: at the end (s = 1) world = screen, the paper exactly where it is drawn
// full size (PAPER_POS). Before "पर्चामा" the camera is wide (s 0.62): the doctor behind the desk.
export const PAPER_WORLD = { x: 150, y: 236 }; // top-left of the paper in world units
const FROM = { s: 0.62, fy: 108 };
export const deskCam = (f: number, m: Moments) => {
  const t = rampIO(f, m.deskPush[0], m.deskPush[1]);
  const drift = ramp(f, m.docIn, m.deskPush[0]);
  const s = Math.exp(lerp(Math.log(FROM.s * (0.96 + 0.04 * drift)), 0, t));
  const fy = lerp(FROM.fy, 756, t);
  return { s, fy };
};
// world -> screen
export const deskXf = (f: number, m: Moments) => {
  const { s, fy } = deskCam(f, m);
  return `translate(540 756) scale(${s}) translate(-540 ${-fy})`;
};

// The ten lines: each written in turn, a quick lift back to the start of the next.
const plan = (m: Moments) => {
  const [a, b] = m.linesIn;
  const d = (b - a) / 10;
  return { a, d };
};
export const lineProgress = (f: number, m: Moments, i: number) => {
  const { a, d } = plan(m);
  return ramp(f, a + i * d, a + i * d + 0.76 * d);
};
// pen tip in paper units (and whether it is lifted)
export const penTip = (f: number, m: Moments) => {
  const { a, d } = plan(m);
  const start = (i: number) => ({ x: LINE_X - 4, y: LINE_Y(i) - 4 });
  const end = (i: number) => ({ x: LINE_X + lineLen(i), y: LINE_Y(i) - 4 });
  if (f < a) return { ...start(0), lift: 1 };
  const k = Math.min(9, Math.floor((f - a) / d));
  const u = (f - a - k * d) / d;
  if (f >= a + 10 * d) return { ...end(9), lift: 0 };
  if (u <= 0.76) {
    const p = u / 0.76;
    return { x: LINE_X + p * lineLen(k), y: LINE_Y(k) - 4 + Math.sin(f * 2.1 + k) * 3, lift: 0 };
  }
  if (k === 9) return { ...end(9), lift: 0 };
  const t = (u - 0.76) / 0.24;
  const e = end(k);
  const s = start(k + 1);
  return { x: lerp(e.x, s.x, t), y: lerp(e.y, s.y, t) - Math.sin(t * Math.PI) * 18, lift: 1 };
};

const WOOD = ["#c99a66", "#a97a4c"];
export const DeskBack: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const sign = pop(f, m.docIn + 4, 12);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="dd-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe7ef" />
          <stop offset="1" stopColor="#eaf0f5" />
        </linearGradient>
        <linearGradient id="dd-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={WOOD[0]} />
          <stop offset="1" stopColor={WOOD[1]} />
        </linearGradient>
      </defs>
      <g transform={deskXf(f, m)}>
        <rect x={-800} y={-2000} width={2700} height={2200} fill="url(#dd-wall)" />
        {/* window with a curtain, right */}
        <rect x={1000} y={-1000} width={520} height={700} rx={10} fill="#cfe3f3" stroke="#9fb0c6" strokeWidth={18} />
        <line x1={1260} y1={-1000} x2={1260} y2={-300} stroke="#9fb0c6" strokeWidth={10} />
        <path d="M1440 -1010 C 1470 -800, 1440 -560, 1480 -290 L 1560 -290 L 1560 -1010 Z" fill="#c4d4e8" />
        {/* poster, left: a heart and lines */}
        <rect x={-420} y={-560} width={300} height={400} rx={12} fill="#fffdf8" stroke="#c3cbd8" strokeWidth={6} />
        <path d="M-270 -400 C -300 -460, -380 -430, -360 -370 C -345 -325, -290 -300, -270 -270 C -250 -300, -195 -325, -180 -370 C -160 -430, -240 -460, -270 -400 Z" fill={colors.redHi} opacity={0.85} />
        {[-230, -200].map((y) => (
          <rect key={y} x={-380} y={y} width={220} height={12} rx={6} fill="#c9d3e6" />
        ))}
        {/* the room sign: Bir Hospital OPD (symbolic) */}
        <g transform={`translate(10 -830) scale(${0.8 * Math.min(1.06, sign)})`}>
          <rect x={-330} y={-96} width={660} height={192} rx={16} fill="#fffdf8" stroke={colors.ink900} strokeWidth={8} />
          <rect x={-300} y={-62} width={64} height={64} rx={8} fill={colors.red} />
          <path d="M-276 -54 h16 v16 h16 v16 h-16 v16 h-16 v-16 h-16 v-16 h16 z" fill="#fff" />
          <text x={-216} y={-6} fontSize={78} fontWeight={800} fill={colors.ink900} style={{ fontFamily: fonts.sans }}>
            वीर अस्पताल
          </text>
          <text x={-300} y={70} fontSize={50} fontWeight={700} fill={colors.red} style={{ fontFamily: fonts.sans }}>
            ओपीडी · डाक्टर कक्ष
          </text>
        </g>
        {/* the doctor behind the desk, eyes down on the prescription */}
        <g transform="translate(540 -250) scale(2)">
          <Bust kind="doctor" eyesDown />
        </g>
        {/* his other arm goes down behind the desk */}
        <path d="M210 -40 C 180 40, 170 120, 168 220" fill="none" stroke={COAT_D} strokeWidth={128} strokeLinecap="round" />
        <path d="M210 -40 C 180 40, 170 120, 168 220" fill="none" stroke={COAT} strokeWidth={118} strokeLinecap="round" />
        {/* the desk, a file stack and a cup */}
        <rect x={-800} y={130} width={2700} height={2400} fill="url(#dd-desk)" />
        <rect x={-800} y={118} width={2700} height={26} fill="#ddb07c" />
        <g transform="translate(1180 330) rotate(4)">
          {[0, 1, 2].map((i) => (
            <rect key={i} x={0} y={-i * 26} width={330} height={250} rx={10} fill={["#7d9bc4", "#e6d6b8", "#9fbf9c"][i]} stroke="rgba(0,0,0,.15)" strokeWidth={4} />
          ))}
        </g>
        <g transform="translate(-120 560)">
          <ellipse cx={0} cy={150} rx={110} ry={26} fill="rgba(0,0,0,.18)" />
          <path d="M-90 -40 L 90 -40 L 76 150 L -76 150 Z" fill="#fffdf8" stroke="#c3cbd8" strokeWidth={6} />
          <path d="M90 0 C 150 0, 150 90, 84 90" fill="none" stroke="#c3cbd8" strokeWidth={14} />
          <rect x={-90} y={20} width={180} height={30} fill={colors.red} opacity={0.8} />
        </g>
      </g>
    </svg>
  );
};

// The writing hand and its sleeve, over the paper (same camera).
export const PenHand: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const tip = penTip(f, m);
  const away = rampIO(f, m.tenAt - 2, m.tenAt + 10);
  const T = {
    x: lerp(PAPER_WORLD.x + tip.x, 1020, away),
    y: lerp(PAPER_WORLD.y + tip.y - tip.lift * 8, 140, away),
  };
  const sh = { x: 860, y: -150 };
  const W = { x: T.x + 150, y: T.y - 36 }; // wrist: up and right of the hand, toward the shoulder
  const o = 1 - ramp(f, m.tenAt + 4, m.tenAt + 12);
  if (o <= 0) return null;
  const sleeve = `M${sh.x} ${sh.y} C ${sh.x + 60} ${sh.y + 220}, ${W.x + 40} ${W.y - 200}, ${W.x} ${W.y}`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o }}>
      <g transform={deskXf(f, m)}>
        <ellipse cx={T.x + 90} cy={T.y + 62} rx={90} ry={26} fill="rgba(0,0,0,.1)" />
        {/* sleeve from the shoulder (off screen after the push) to the wrist */}
        <path d={sleeve} fill="none" stroke={COAT_D} strokeWidth={124} strokeLinecap="round" />
        <path d={sleeve} fill="none" stroke={COAT} strokeWidth={114} strokeLinecap="round" />
        <g transform={`translate(${T.x} ${T.y})`}>
          {/* thumb under the pen, then the pen (tip on the line), the back of the hand, the index finger on top */}
          <path d="M54 14 L 14 -4" stroke={SKIN_D.doctor} strokeWidth={24} strokeLinecap="round" />
          <path d="M54 12 L 16 -5" stroke={SKIN.doctor} strokeWidth={20} strokeLinecap="round" />
          <path d="M0 0 L 10 -14 L 74 -112 L 90 -102 L 26 -2 Z" fill={colors.ink800} />
          <path d="M0 0 L 10 -14 L 18 -8 Z" fill="#c9ced8" />
          <rect x={70} y={-128} width={22} height={34} rx={6} transform="rotate(33 81 -111)" fill={colors.red} />
          <ellipse cx={86} cy={10} rx={60} ry={42} fill={SKIN.doctor} stroke={SKIN_D.doctor} strokeWidth={3} transform="rotate(-24 86 10)" />
          <ellipse cx={52} cy={24} rx={20} ry={14} fill={SKIN.doctor} stroke={SKIN_D.doctor} strokeWidth={3} transform="rotate(-10 52 24)" />
          <path d="M80 -30 L 28 -22" stroke={SKIN_D.doctor} strokeWidth={24} strokeLinecap="round" />
          <path d="M80 -30 L 28 -22" stroke={SKIN.doctor} strokeWidth={20} strokeLinecap="round" />
          <ellipse cx={30} cy={-23} rx={7} ry={6} fill="#d8a47c" />
          <path d="M104 -16 q 14 16 10 34 M 92 30 q 22 4 40 -6" fill="none" stroke={SKIN_D.doctor} strokeWidth={4} strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- Bir Hospital pharmacy (c02)
export const PHARM_PAPER = { cx: 540, cy: 500, scale: 0.5, rot: -2 };
const WIN = { x: 140, y: 930, w: 800, h: 370 };
const COUNTER = 1300;
const SLOTS = [
  [190, 968], [252, 968], [314, 968], [376, 968],
  [650, 968], [712, 968], [774, 968], [836, 968],
];
const BOXES = [
  { x: 456, c: ["#4f7fb8", "#3d6697"] },
  { x: 624, c: ["#c8813e", "#a96a2f"] },
];
export const Pharmacy: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const signP = pop(f, m.pharmFrom + 8, 11);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="ph-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e4ddcc" />
          <stop offset="1" stopColor="#ece6d8" />
        </linearGradient>
        <linearGradient id="ph-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="rgba(205,222,240,.38)" />
          <stop offset="0.5" stopColor="rgba(205,222,240,.12)" />
          <stop offset="1" stopColor="rgba(205,222,240,.3)" />
        </linearGradient>
        <clipPath id="ph-win">
          <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} />
        </clipPath>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#ph-wall)" />
      <rect x={0} y={1440} width={1080} height={480} fill="#a7adba" />
      <rect x={0} y={1432} width={1080} height={10} fill="#8ea59f" />
      {/* the sign: वीर अस्पताल · फार्मेसी */}
      <g transform={`translate(540 846) scale(${Math.min(1.05, signP)})`}>
        <rect x={-300} y={-64} width={600} height={128} rx={12} fill="#fffdf8" stroke={colors.ink900} strokeWidth={4} />
        <text x={0} y={-14} textAnchor="middle" fontSize={40} fontWeight={800} fill={colors.ink900} style={{ fontFamily: fonts.sans }}>
          वीर अस्पताल
        </text>
        <text x={0} y={46} textAnchor="middle" fontSize={58} fontWeight={800} fill={colors.red} style={{ fontFamily: fonts.sans }}>
          फार्मेसी
        </text>
      </g>
      {/* window: shelves, the pharmacist behind the glass */}
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="#263150" />
      <g clipPath="url(#ph-win)">
        {[1010, 1090, 1170].map((y) => (
          <rect key={y} x={WIN.x + 12} y={y} width={WIN.w - 24} height={10} fill="#3c4a6c" />
        ))}
        <rect x={210} y={1050} width={46} height={40} fill="#5a6a8e" />
        <rect x={810} y={1130} width={58} height={40} fill="#596d93" />
        <g transform="translate(540 1172) scale(.86)">
          <Bust kind="pharmacist" blink={(f + 7) % 70 < 3} />
        </g>
        {/* on "आठवटा": eight empty slots */}
        {SLOTS.map(([x, y], i) => {
          const p = pop(f, m.eightAt + i * 2, 12);
          if (p <= 0) return null;
          return (
            <g key={i} transform={`translate(${x} ${y + 21}) scale(${Math.min(1.08, p)})`} opacity={1 - ramp(f, m.errIn, m.errIn + 8)}>
              <rect x={-25} y={-21} width={50} height={40} rx={5} fill="rgba(232,54,79,.14)" stroke={colors.redHi} strokeWidth={3} strokeDasharray="7 5" />
              <path d="M-8 -8 l16 16 M 8 -8 l -16 16" stroke={colors.redHi} strokeWidth={4} strokeLinecap="round" />
            </g>
          );
        })}
      </g>
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="url(#ph-glass)" />
      <path d={`M${WIN.x + 30} ${WIN.y + 24} L ${WIN.x + 150} ${WIN.y + 24} L ${WIN.x + 70} ${WIN.y + 160} Z`} fill="rgba(255,255,255,.12)" />
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="none" stroke="#4b5a78" strokeWidth={16} />
      {/* counter */}
      <rect x={90} y={COUNTER} width={900} height={24} fill="#cfd6e1" />
      <rect x={90} y={COUNTER + 24} width={900} height={118} fill="#99a5b8" />
      <rect x={380} y={COUNTER - 34} width={320} height={34} fill="#1d2640" />
      {/* on "पाइयो दुईटा": two boxes slide out onto the counter, each with a tick */}
      {BOXES.map((b, i) => {
        const at = m.twoAt + i * 6;
        const p = rampOut(f, at - 4, at + 4);
        if (p <= 0) return null;
        const tick = pop(f, at + 3, 10);
        return (
          <g key={i}>
            <g transform={`translate(${b.x} ${lerp(COUNTER - 6, COUNTER - 30, p)}) scale(${lerp(0.6, 1, p)})`}>
              <rect x={-58} y={-28} width={116} height={56} rx={8} fill={b.c[0]} />
              <rect x={-58} y={-28} width={116} height={14} rx={6} fill={b.c[1]} />
              <rect x={-44} y={-6} width={52} height={22} rx={4} fill="rgba(255,255,255,.9)" />
            </g>
            {tick > 0 ? (
              <g transform={`translate(${b.x} ${COUNTER - 98}) scale(${Math.min(1.08, tick)})`}>
                <circle r={26} fill="#2f9e5b" stroke="#fff" strokeWidth={4} />
                <path d="M-11 1 l7 8 l15 -17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};
