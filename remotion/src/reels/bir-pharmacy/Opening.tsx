import { AbsoluteFill, interpolate } from "remotion";
import { fonts } from "../../brand";
import { BLANK, LINE_X, LINE_Y, PAPER_H, PAPER_W, Paper, lineLen, type PaperState } from "./Paper";
import { clamp, colors, lerp, pop, ramp, rampIO, rampOut, type Moments } from "./layout";

// 0. Kantipur's headline (re-typed editorial card: ekantipur.com cannot be opened from here),
//    readable from frame 0, one yellow stroke under "टाँका लगाउने धागोसमेत छैन"; no voice.
//    With a paper swipe the stroke flies down and becomes line 1 of the prescription.
// 1. The prescription: ten lines, "१०"; two ticks on "दुईटा" ("२"); the other eight stay;
//    on "पर्चामा त्यो चाहिँ लेखिएको थिएन" the camera settles on the empty space and holds still.
const CARD = { x: 60, y: 262, w: 960 };
const HL = { x: 116, top: 520, size: 70, lh: 100 };
const LINES = ["सरकारलाई गिज्याइरहेको", "वीरको फार्मेसी, अत्यावश्यक", "औषधि मात्र होइन", "टाँका लगाउने धागोसमेत छैन"];
export const UNDER = { x: HL.x - 6, y: HL.top + 3 * HL.lh + 88, w: 762 }; // under line 4 (measured on a still)
export const PAPER_POS = { x: (1080 - PAPER_W) / 2, y: 236 };

// A slow push on the card while it is read (about the card's centre), so the first second is not a still.
const headScale = (f: number, m: Moments) => 1 + 0.03 * rampOut(f, 0, m.morph[0]);
const HEAD_O = { x: 540, y: 662 };

export const Headline: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f > m.morph[1] + 2) return null;
  const out = rampIO(f, m.morph[0], m.morph[1] - 4);
  const draw = rampOut(f, m.lineDraw[0], m.lineDraw[1]);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        fontFamily: fonts.sans,
        opacity: 1 - out,
        translate: `0px ${-90 * out}px`,
        scale: headScale(f, m),
        transformOrigin: `${HEAD_O.x}px ${HEAD_O.y}px`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: CARD.x,
          top: CARD.y,
          width: CARD.w,
          height: 800,
          borderRadius: 26,
          backgroundColor: colors.ivory,
          boxShadow: "0 50px 110px -40px rgba(0,0,0,.75)",
        }}
      />
      {/* outlet, date, author */}
      <div style={{ position: "absolute", left: HL.x, top: CARD.y + 52, display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ fontSize: 50, fontWeight: 800, color: colors.ink }}>कान्तिपुर</span>
        <span style={{ fontSize: 40, fontWeight: 600, color: colors.text }}>२१ मंसिर २०८३</span>
      </div>
      <div style={{ position: "absolute", left: HL.x, top: CARD.y + 130, fontSize: 38, fontWeight: 600, color: colors.text }}>अर्जुन पौडेल</div>
      <div style={{ position: "absolute", left: HL.x, top: CARD.y + 204, width: 130, height: 6, borderRadius: 3, backgroundColor: colors.ink700 }} />
      {LINES.map((l, i) => (
        <div key={i} style={{ position: "absolute", left: HL.x, top: HL.top + i * HL.lh, fontSize: HL.size, fontWeight: 800, color: colors.ink, whiteSpace: "nowrap", letterSpacing: -0.5 }}>
          {l}
        </div>
      ))}
      {/* the one yellow stroke, drawn once */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path
          d={`M${UNDER.x} ${UNDER.y} q${UNDER.w * 0.5} 7 ${UNDER.w} -3`}
          fill="none"
          stroke={colors.marker}
          strokeWidth={16}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
          opacity={f >= m.morph[0] ? 0 : 1}
        />
      </svg>
      <div style={{ position: "absolute", left: HL.x, top: CARD.y + 724, fontSize: 32, fontWeight: 600, color: colors.text }}>
        शीर्षक जस्ताको तस्तै · स्रोत: ekantipur.com
      </div>
    </div>
  );
};

// The stroke on its way from the headline to line 1 of the prescription.
export const FlyingStroke: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.morph[0] || f >= m.morph[1]) return null;
  const t = rampIO(f, m.morph[0], m.morph[1]);
  const rise = 1 - rampOut(f, m.morph[0], m.morph[1]);
  const to = { x: PAPER_POS.x + LINE_X - 10, y: PAPER_POS.y + LINE_Y(0) + 5 + 420 * rise * 0, w: lineLen(0) + 20 };
  // start exactly where the stroke sat on the (slightly pushed-in) headline card
  const s0 = headScale(m.morph[0], m);
  const from = { x: HEAD_O.x + (UNDER.x - HEAD_O.x) * s0, y: HEAD_O.y + (UNDER.y - HEAD_O.y) * s0, w: UNDER.w * s0 };
  const x = lerp(from.x, to.x, t);
  const y = lerp(from.y, PAPER_POS.y + paperRise(f, m) + LINE_Y(0) + 5, t);
  const w = lerp(from.w, to.w, t);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y - lerp(8, 9, t),
        width: w,
        height: lerp(16, 18, t),
        borderRadius: 9,
        backgroundColor: colors.marker,
        opacity: lerp(1, 0.55, ramp(f, m.morph[1] - 6, m.morph[1])),
        rotate: `${Math.sin(t * Math.PI) * -4}deg`,
      }}
    />
  );
};

const paperRise = (f: number, m: Moments) => 560 * (1 - rampOut(f, m.morph[0] + 2, m.morph[1] + 2));

export const paperState = (f: number, m: Moments): PaperState => {
  const lines = Array.from({ length: 10 }, (_, i) => {
    if (i === 0) return rampOut(f, m.morph[1] - 6, m.morph[1] + 8);
    const a = lerp(m.linesIn[0], m.linesIn[1] - 6, (i - 1) / 8);
    return rampOut(f, a, a + 9);
  });
  return {
    lines,
    ticks: [rampOut(f, m.twoAt, m.twoAt + 7), rampOut(f, m.twoAt + 6, m.twoAt + 13)],
    line1Marker: f >= m.morph[1] ? 1 : 0,
    numRed: ramp(f, m.eightAt, m.eightAt + 6) * (1 - ramp(f, m.blankAt, m.blankAt + 8)),
    blank: ramp(f, m.blankAt + 8, m.blankAt + 20) * (1 - ramp(f, m.toHand, m.toHand + 8)),
  };
};

// paper transform on screen: to the top-left corner while the wallet and the shops play out,
// back for "पर्चामा त्यो चाहिँ…" and into the empty space, then shrink into the husband's hand
export const HAND_SCREEN = { cx: 540, cy: 860, scale: 0.52, rot: -5 };
export const PRESC_SMALL = { cx: 250, cy: 470, scale: 0.34, rot: -3 };
const paperXf = (f: number, m: Moments) => {
  const push = rampOut(f, m.blankAt, m.blankAt + 18);
  const sc = lerp(1, 1.15, push);
  const cy0 = PAPER_POS.y + PAPER_H / 2;
  const blankOff = BLANK.y + BLANK.h / 2 - PAPER_H / 2; // from the paper's centre
  const cyPush = lerp(cy0, 1000 - blankOff * 1.15, push);
  const small = rampIO(f, m.errIn, m.errIn + 14) * (1 - rampIO(f, m.blankAt - 6, m.blankAt + 8));
  const h = rampIO(f, m.toHand, m.toHand + 14);
  return {
    cx: lerp(lerp(540, PRESC_SMALL.cx, small), 540, h),
    cy: lerp(lerp(cyPush, PRESC_SMALL.cy, small), HAND_SCREEN.cy, h),
    scale: lerp(lerp(sc, PRESC_SMALL.scale, small), HAND_SCREEN.scale, h),
    rot: lerp(lerp(0, PRESC_SMALL.rot, small), HAND_SCREEN.rot, h),
  };
};

const Badge: React.FC<{ n: string; label: string; red: boolean; f: number; at: number; dock: { x: number; y: number } }> = ({ n, label, red, f, at, dock }) => {
  if (f < at) return null;
  const p = pop(f, at, 9);
  const go = rampIO(f, at + 16, at + 28);
  const big = { x: 540, y: 700 };
  const x = lerp(big.x, dock.x, go);
  const y = lerp(big.y, dock.y, go);
  const numSize = lerp(250, 56, go);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: "-50% -50%",
        scale: String(lerp(0.4, 1, Math.min(1, p)) * (go < 1 ? 1 : 1)),
        display: "flex",
        alignItems: "center",
        gap: lerp(0, 12, go),
        padding: `${lerp(0, 6, go)}px ${lerp(0, 22, go)}px ${lerp(0, 10, go)}px`,
        borderRadius: 40,
        backgroundColor: red ? `rgba(200,33,58,${go})` : `rgba(255,255,255,${go})`,
        border: red ? "none" : `${3 * go}px solid ${colors.red}`,
        fontFamily: fonts.sans,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          fontSize: numSize,
          fontWeight: 800,
          lineHeight: 1.1,
          color: red && go > 0.5 ? "#fff" : colors.red,
          WebkitTextStroke: go < 0.5 ? "6px #fff" : undefined,
          paintOrder: "stroke fill",
          textShadow: go < 0.5 ? "0 20px 50px rgba(0,0,0,.45)" : undefined,
        }}
      >
        {n}
      </span>
      <span style={{ fontSize: 30, fontWeight: 700, color: red ? "#fff" : colors.red, opacity: go, display: go > 0.05 ? "inline" : "none" }}>{label}</span>
    </div>
  );
};

export const PrescriptionScene: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.morph[0] || f > m.toHand + 16) return null;
  const xf = paperXf(f, m);
  const bgOut = ramp(f, m.toHand + 4, m.toHand + 14);
  const s = paperState(f, m);
  const showBadges = f < m.toHand;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(70% 45% at 50% 40%, ${colors.ink700} 0%, ${colors.ink900} 60%, ${colors.ink950} 100%)`,
          opacity: (1 - bgOut) * ramp(f, m.morph[0], m.morph[0] + 6),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: xf.cx - PAPER_W / 2,
          top: xf.cy - PAPER_H / 2 + paperRise(f, m),
          width: PAPER_W,
          height: PAPER_H,
          scale: String(xf.scale),
          rotate: `${xf.rot}deg`,
          opacity: interpolate(f, [m.morph[0] + 2, m.morph[0] + 10], [0, 1], clamp) * (f > m.toHand + 14 ? 0 : 1),
        }}
      >
        <Paper s={s} />
      </div>
      {showBadges ? (
        <div style={{ opacity: 1 - ramp(f, m.errIn, m.errIn + 8) }}>
          <Badge n="१०" label="औषधि" red={false} f={f} at={m.tenAt} dock={{ x: 828, y: 288 }} />
          <Badge n="२" label="पाइयो" red f={f} at={m.twoAt} dock={{ x: 828, y: 356 }} />
        </div>
      ) : null}
      {/* source */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1300,
          textAlign: "center",
          fontFamily: fonts.sans,
          fontSize: 30,
          fontWeight: 600,
          color: "#c9d3e6",
          opacity: ramp(f, m.morph[1] - 2, m.morph[1] + 8) * (1 - ramp(f, m.errIn, m.errIn + 6) * (1 - ramp(f, m.blankAt + 6, m.blankAt + 14))) * (1 - ramp(f, m.toHand, m.toHand + 6)),
        }}
      >
        स्रोत: The Kathmandu Post, ७ डिसेम्बर २०२६
      </div>
    </AbsoluteFill>
  );
};
