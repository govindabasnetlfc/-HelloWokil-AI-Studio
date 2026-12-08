import { fonts } from "../../brand";
import { PersonAt } from "./Person";
import { colors, lerp, pop, ramp, rampIO, rampOut, type Moments } from "./layout";

// 0. Kantipur's headline (re-typed card: ekantipur.com cannot be opened from here), read aloud
//    from 0.13 s. Each word gets a yellow marker as it is spoken. Under the card, a symbolic Bir
//    Hospital front: on "वीरको" its sign lights up, on "फार्मेसी" the camera goes to the pharmacy
//    window, on "अत्यावश्यक औषधि" empty slots appear, on "टाँका लगाउने धागोसमेत" a suture needle
//    and thread are drawn in an empty slot, and on "छैन" a red stamp lands.
const CARD = { x: 60, y: 236, w: 960, h: 652 };
const HL = { x: 116, top: 450, size: 66, lh: 92 };
// the card's four lines, each word with the index of the spoken word
const LINES: [string, number][][] = [
  [["सरकारलाई", 0], ["गिज्याइरहेको", 1]],
  [["वीरको", 2], ["फार्मेसी,", 3], ["अत्यावश्यक", 4]],
  [["औषधि", 5], ["मात्र", 6], ["होइन", 7]],
  [["टाँका", 8], ["लगाउने", 9], ["धागोसमेत", 10], ["छैन", 11]],
];
const PANEL = { x: 60, y: 930, w: 960, h: 560 };

export const headOutT = (f: number, m: Moments) => rampIO(f, m.headOut[0], m.headOut[1]);

const Card: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const W = m.head;
  return (
    <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 26, backgroundColor: colors.ivory, boxShadow: "0 50px 110px -40px rgba(0,0,0,.75)" }}>
      <div style={{ position: "absolute", left: HL.x - CARD.x, top: 40, display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ fontSize: 50, fontWeight: 800, color: colors.ink }}>कान्तिपुर</span>
        <span style={{ fontSize: 40, fontWeight: 600, color: colors.text }}>२१ मंसिर २०८३</span>
      </div>
      <div style={{ position: "absolute", left: HL.x - CARD.x, top: 112, fontSize: 38, fontWeight: 600, color: colors.text }}>अर्जुन पौडेल</div>
      <div style={{ position: "absolute", left: HL.x - CARD.x, top: 180, width: 130, height: 6, borderRadius: 3, backgroundColor: colors.ink700 }} />
      {LINES.map((line, li) => (
        <div key={li} style={{ position: "absolute", left: HL.x - CARD.x, top: HL.top - CARD.y + li * HL.lh, display: "flex", whiteSpace: "nowrap", fontSize: HL.size, fontWeight: 800, letterSpacing: -0.5 }}>
          {line.map(([text, wi], k) => {
            const w = W[wi];
            const sweep = rampOut(f, w.start - 1, Math.max(w.start + 4, w.end));
            const now = ramp(f, w.start - 2, w.start + 1) * (1 - ramp(f, w.end, w.end + 6));
            const last = wi === W.length - 1;
            const stamp = last ? pop(f, w.start, 9) : 0;
            return (
              <span
                key={k}
                style={{
                  display: "inline-block",
                  marginRight: k < line.length - 1 ? "0.26em" : 0,
                  padding: "0 4px",
                  color: last && stamp > 0 ? colors.red : colors.ink,
                  backgroundImage: `linear-gradient(${colors.marker}, ${colors.marker})`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "0 86%",
                  backgroundSize: `${sweep * 100}% 36%`,
                  translate: `0px ${-4 * now}px`,
                  scale: String(last && stamp > 0 ? lerp(1.5, 1, Math.min(1, stamp)) : 1 + 0.03 * now),
                  transformOrigin: "50% 70%",
                }}
              >
                {text}
              </span>
            );
          })}
        </div>
      ))}
      <div style={{ position: "absolute", left: HL.x - CARD.x, top: 604, fontSize: 30, fontWeight: 600, color: colors.text }}>शीर्षक जस्ताको तस्तै · स्रोत: ekantipur.com</div>
    </div>
  );
};

// the mini camera inside the panel: [frame, scale, focusX, focusY]
type K = [number, number, number, number];
const camAt = (f: number, keys: K[]) => {
  if (f <= keys[0][0]) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, b] = [keys[i], keys[i + 1]];
    if (f <= b[0]) {
      const t = rampIO(f, a[0], b[0]);
      return [f, Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), t)), lerp(a[2], b[2], t), lerp(a[3], b[3], t)] as K;
    }
  }
  return keys[keys.length - 1];
};

// window of the pharmacy (panel world units) and its empty slots
const PW = { x: 600, y: 352, w: 250, h: 118 };
const SLOT = [
  { x: 628, y: 372, w: 40, h: 30, kind: "box" },
  { x: 680, y: 366, w: 24, h: 36, kind: "bottle" },
  { x: 716, y: 372, w: 40, h: 30, kind: "box" },
  { x: 628, y: 420, w: 40, h: 30, kind: "box" },
];
const SUT = { x: 712, y: 412, w: 118, h: 48 };

const Facade: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const W = m.head;
  const signGlow = pop(f, W[2].start, 10);
  const signLit = ramp(f, W[2].start - 2, W[2].start + 4);
  const pharmLit = ramp(f, W[3].start - 2, W[3].start + 6);
  const sut = rampOut(f, W[8].start, W[10].end);
  const cross = rampOut(f, W[11].start + 2, W[11].start + 8);
  return (
    <svg width={960} height={1000} viewBox="0 0 960 1000" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="hd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bcd3e8" />
          <stop offset="1" stopColor="#e7eff6" />
        </linearGradient>
      </defs>
      <rect x={-600} y={-400} width={2200} height={880} fill="url(#hd-sky)" />
      {/* hills and a far block */}
      <path d="M-600 300 C -300 220, 0 260, 200 230 C 420 200, 700 250, 1600 220 L 1600 480 L -600 480 Z" fill="#c6d3c4" />
      {/* the hospital block */}
      <rect x={90} y={150} width={780} height={330} fill="#eee7d8" stroke="#cfc6b4" strokeWidth={4} />
      <rect x={70} y={136} width={820} height={22} fill="#d9cfbb" />
      {Array.from({ length: 2 }, (_, r) =>
        Array.from({ length: 8 }, (_, c) => (
          <rect key={`${r}-${c}`} x={118 + c * 92} y={196 + r * 66} width={52} height={40} rx={4} fill="#9fb8d0" stroke="#c2b8a4" strokeWidth={3} />
        )),
      )}
      {/* the sign band: वीर अस्पताल */}
      <g transform={`translate(480 108) scale(${1 + 0.06 * Math.max(0, signGlow - 0.6)})`}>
        <rect x={-300} y={-46} width={600} height={92} rx={12} fill={colors.ink900} />
        <rect x={-300} y={-46} width={600} height={92} rx={12} fill="none" stroke={colors.marker} strokeWidth={6} opacity={signLit} />
        <rect x={-282} y={-30} width={60} height={60} rx={8} fill={colors.red} />
        <path d="M-260 -22 h16 v14 h14 v16 h-14 v14 h-16 v-14 h-14 v-16 h14 z" fill="#fff" />
        <text x={22} y={20} textAnchor="middle" fontSize={58} fontWeight={800} fill="#fff" style={{ fontFamily: fonts.sans }}>
          वीर अस्पताल
        </text>
      </g>
      {/* entrance */}
      <rect x={380} y={330} width={180} height={150} fill="#cfd8e2" stroke="#9aa6bb" strokeWidth={5} />
      <line x1={470} y1={330} x2={470} y2={480} stroke="#9aa6bb" strokeWidth={4} />
      <rect x={360} y={316} width={220} height={18} fill="#d9cfbb" />
      {/* pharmacy window, ground floor right */}
      <rect x={PW.x - 6} y={PW.y - 44} width={PW.w + 12} height={38} rx={6} fill="#fffdf8" stroke={colors.ink900} strokeWidth={3} />
      <rect x={PW.x - 6} y={PW.y - 44} width={PW.w + 12} height={38} rx={6} fill="none" stroke={colors.marker} strokeWidth={5} opacity={pharmLit} />
      <text x={PW.x + PW.w / 2} y={PW.y - 14} textAnchor="middle" fontSize={30} fontWeight={800} fill={colors.red} style={{ fontFamily: fonts.sans }}>
        फार्मेसी
      </text>
      <rect x={PW.x} y={PW.y} width={PW.w} height={PW.h} fill="#263150" stroke="#4b5a78" strokeWidth={6} />
      {[406, 454].map((y) => (
        <rect key={y} x={PW.x + 6} y={y} width={PW.w - 12} height={4} fill="#3c4a6c" />
      ))}
      {/* empty slots on "अत्यावश्यक औषधि" */}
      {SLOT.map((s, i) => {
        const p = pop(f, W[4].start + i * 6, 12);
        if (p <= 0) return null;
        return (
          <g key={i} transform={`translate(${s.x + s.w / 2} ${s.y + s.h / 2}) scale(${Math.min(1.1, p)})`}>
            {s.kind === "box" ? (
              <rect x={-s.w / 2} y={-s.h / 2} width={s.w} height={s.h} rx={3} fill="rgba(232,54,79,.16)" stroke={colors.redHi} strokeWidth={2} strokeDasharray="5 3" />
            ) : (
              <path d={`M-7 ${-s.h / 2} h14 v6 l5 6 v${s.h - 12} h-24 v${-(s.h - 12)} l5 -6 z`} fill="rgba(232,54,79,.16)" stroke={colors.redHi} strokeWidth={2} strokeDasharray="5 3" />
            )}
            <path d="M-5 -5 l10 10 M 5 -5 l -10 10" stroke={colors.redHi} strokeWidth={2.6} strokeLinecap="round" />
          </g>
        );
      })}
      {/* suture: a curved needle and its thread, drawn on "टाँका लगाउने धागोसमेत", in an empty slot */}
      {sut > 0 ? (
        <g>
          <rect x={SUT.x} y={SUT.y} width={SUT.w} height={SUT.h} rx={5} fill="rgba(255,255,255,.08)" stroke={colors.redHi} strokeWidth={2} strokeDasharray="5 3" opacity={Math.min(1, sut * 4)} />
          <path
            d={`M${SUT.x + 18} ${SUT.y + 30} A 18 18 0 0 1 ${SUT.x + 52} ${SUT.y + 30}`}
            fill="none"
            stroke="#e6ebf2"
            strokeWidth={3.4}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - Math.min(1, sut * 2)}
          />
          <path
            d={`M${SUT.x + 18} ${SUT.y + 30} C ${SUT.x + 30} ${SUT.y + 44}, ${SUT.x + 50} ${SUT.y + 14}, ${SUT.x + 70} ${SUT.y + 30} S ${SUT.x + 96} ${SUT.y + 18}, ${SUT.x + 108} ${SUT.y + 28}`}
            fill="none"
            stroke="#8fd0ff"
            strokeWidth={2.4}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - ramp(sut, 0.35, 1)}
          />
          <g opacity={cross} transform={`translate(${SUT.x + SUT.w / 2} ${SUT.y + SUT.h / 2})`}>
            <path d="M-22 -16 l44 32 M 22 -16 l -44 32" stroke={colors.redHi} strokeWidth={4} strokeLinecap="round" />
          </g>
        </g>
      ) : null}
      {/* pavement and a short queue at the pharmacy */}
      <rect x={-600} y={480} width={2200} height={600} fill="#c9c2b2" />
      <rect x={-600} y={478} width={2200} height={6} fill="#a9a191" />
      {[500, 530, 562].map((x, i) => (
        <PersonAt key={x} x={x} y={500} size={66} phase={0.05 + 0.02 * Math.sin((f + i * 20) / 18)} run={0} holding={i === 2} />
      ))}
    </svg>
  );
};

export const HeadlineScene: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f > m.headOut[1] + 2) return null;
  const W = m.head;
  const out = headOutT(f, m);
  const [, s, fx, fy] = camAt(f, [
    [0, 1, 480, 300],
    [W[3].start - 4, 1.04, 480, 296],
    [W[3].start + 14, 2.6, 726, 400],
    [W[7].end, 2.74, 728, 404],
    [W[8].start + 6, 3.4, 770, 430],
    [m.headOut[1], 3.5, 770, 432],
  ]);
  const stamp = pop(f, W[11].start, 9);
  const shake = stamp > 0 ? Math.sin((f - W[11].start) * 2.4) * 6 * (1 - ramp(f, W[11].start, W[11].start + 9)) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: fonts.sans }}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - out, translate: `0px ${-150 * out}px`, scale: String(1 + 0.02 * rampOut(f, 0, m.headOut[0])) }}>
        <Card f={f} m={m} />
      </div>
      <div
        style={{
          position: "absolute",
          left: PANEL.x,
          top: PANEL.y,
          width: PANEL.w,
          height: PANEL.h,
          borderRadius: 26,
          overflow: "hidden",
          boxShadow: "0 40px 90px -36px rgba(0,0,0,.75)",
          opacity: 1 - out,
          scale: String(1 + 0.25 * out),
          translate: `${shake}px 0px`,
        }}
      >
        <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 1000, transformOrigin: "0 0", transform: `translate(${480 - fx * s}px, ${280 - fy * s}px) scale(${s})` }}>
          <Facade f={f} m={m} />
        </div>
        <div style={{ position: "absolute", left: 22, top: 20, padding: "4px 16px 8px", borderRadius: 20, backgroundColor: "rgba(11,20,40,.72)", color: "#fff", fontSize: 26, fontWeight: 700 }}>सांकेतिक दृश्य</div>
        {stamp > 0 ? (
          <div
            style={{
              position: "absolute",
              left: 480,
              top: 300,
              translate: "-50% -50%",
              rotate: "-8deg",
              scale: String(lerp(1.8, 1, Math.min(1, stamp))),
              padding: "0px 46px 14px",
              border: `10px solid ${colors.redHi}`,
              borderRadius: 22,
              color: colors.redHi,
              backgroundColor: "rgba(255,253,248,.9)",
              fontSize: 120,
              fontWeight: 800,
              lineHeight: 1.25,
              opacity: Math.min(1, stamp * 2),
            }}
          >
            छैन
          </div>
        ) : null}
      </div>
    </div>
  );
};
