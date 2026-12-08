import { AbsoluteFill } from "remotion";
import { fonts } from "../../brand";
import { DeskBack, PHARM_PAPER, PenHand, Pharmacy, deskCam, lineProgress } from "./Doctor";
import { BLANK, PAPER_H, PAPER_W, Paper, type PaperState } from "./Paper";
import { colors, lerp, pop, ramp, rampIO, rampOut, type Moments } from "./layout";

// 1. The prescription (one sheet through the whole reel): the doctor writes ten lines (Doctor.tsx),
//    "१०"; on "वीर अस्पतालको फार्मेसीमा…" it goes up while the pharmacy window comes in, two ticks on
//    "दुईटा" ("२"); the other eight turn red; on "पर्चामा त्यो चाहिँ लेखिएको थिएन" the camera settles
//    on the empty space and holds still.
export const PAPER_POS = { x: (1080 - PAPER_W) / 2, y: 236 };

export const paperState = (f: number, m: Moments): PaperState => {
  const lines = Array.from({ length: 10 }, (_, i) => lineProgress(f, m, i));
  return {
    lines,
    ticks: [ramp(f, m.twoAt + 2, m.twoAt + 8), ramp(f, m.twoAt + 8, m.twoAt + 14)],
    numRed: ramp(f, m.eightAt, m.eightAt + 6) * (1 - ramp(f, m.blankAt, m.blankAt + 8)),
    blank: ramp(f, m.blankAt + 8, m.blankAt + 20) * (1 - ramp(f, m.toHand, m.toHand + 8)),
  };
};

// paper transform on screen: on the doctor's desk (pushed in on "पर्चामा"), up above the pharmacy
// window, to the top-left corner while the wallet and the shops play out, back for "पर्चामा त्यो
// चाहिँ…" and into the empty space, then shrink into the husband's hand
export const HAND_SCREEN = { cx: 540, cy: 860, scale: 0.52, rot: -5 };
export const PRESC_SMALL = { cx: 250, cy: 470, scale: 0.34, rot: -3 };
type Xf = { cx: number; cy: number; scale: number; rot: number };
const mixXf = (a: Xf, b: Xf, t: number): Xf => ({ cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t), scale: lerp(a.scale, b.scale, t), rot: lerp(a.rot, b.rot, t) });
const paperXf = (f: number, m: Moments): Xf => {
  const { s, fy } = deskCam(f, m);
  const cy0 = PAPER_POS.y + PAPER_H / 2;
  const desk: Xf = { cx: 540, cy: (cy0 - fy) * s + 756, scale: s, rot: 0 };
  const pushT = rampOut(f, m.blankAt, m.blankAt + 18);
  const blankOff = BLANK.y + BLANK.h / 2 - PAPER_H / 2; // from the paper's centre
  const push: Xf = { cx: 540, cy: lerp(cy0, 1000 - blankOff * 1.15, pushT), scale: lerp(1, 1.15, pushT), rot: 0 };
  let x = mixXf(desk, PHARM_PAPER, rampIO(f, m.pharmFrom, m.pharmFrom + 14));
  x = mixXf(x, PRESC_SMALL, rampIO(f, m.errIn, m.errIn + 14));
  x = mixXf(x, push, rampIO(f, m.blankAt - 6, m.blankAt + 8));
  return mixXf(x, HAND_SCREEN, rampIO(f, m.toHand, m.toHand + 14));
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
  if (f < m.docIn || f > m.toHand + 16) return null;
  const xf = paperXf(f, m);
  const bgOut = ramp(f, m.toHand + 4, m.toHand + 14);
  const s = paperState(f, m);
  const showBadges = f < m.toHand;
  // the doctor's room slides out left as the pharmacy comes in from the right (a whip)
  const whip = rampIO(f, m.pharmFrom, m.pharmFrom + 12);
  const inDesk = f < m.pharmFrom + 14;
  const inPharm = f >= m.pharmFrom - 1 && f < m.errIn + 12;
  return (
    <AbsoluteFill style={{ opacity: ramp(f, m.docIn, m.docIn + 7) }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(70% 45% at 50% 40%, ${colors.ink700} 0%, ${colors.ink900} 60%, ${colors.ink950} 100%)`,
          opacity: (1 - bgOut) * ramp(f, m.errIn, m.errIn + 8),
        }}
      />
      {inDesk ? (
        <AbsoluteFill style={{ translate: `${-1080 * whip}px 0px` }}>
          <DeskBack f={f} m={m} />
        </AbsoluteFill>
      ) : null}
      {inPharm ? (
        <AbsoluteFill style={{ translate: `${1080 * (1 - whip)}px 0px`, opacity: 1 - ramp(f, m.errIn, m.errIn + 10) }}>
          <Pharmacy f={f} m={m} />
        </AbsoluteFill>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: xf.cx - PAPER_W / 2,
          top: xf.cy - PAPER_H / 2,
          width: PAPER_W,
          height: PAPER_H,
          scale: String(xf.scale),
          rotate: `${xf.rot}deg`,
          opacity: f > m.toHand + 14 ? 0 : 1,
        }}
      >
        <Paper s={s} />
      </div>
      {f < m.pharmFrom ? <PenHand f={f} m={m} /> : null}
      {showBadges ? (
        <div style={{ opacity: 1 - ramp(f, m.errIn, m.errIn + 8) }}>
          <Badge n="१०" label="औषधि" red={false} f={f} at={m.tenAt} dock={{ x: 828, y: 288 }} />
          <Badge n="२" label="पाइयो" red f={f} at={m.twoAt} dock={{ x: 828, y: 356 }} />
        </div>
      ) : null}
      {/* source: a small pill at the top left over the doctor and the pharmacy, then under the paper */}
      {f < m.errIn ? (
        <div
          style={{
            position: "absolute",
            left: 56,
            top: 150,
            padding: "6px 20px 10px",
            borderRadius: 24,
            backgroundColor: "rgba(11,20,40,.78)",
            color: "#fff",
            fontFamily: fonts.sans,
            fontSize: 28,
            fontWeight: 600,
            opacity: ramp(f, m.tenAt, m.tenAt + 8) * (1 - ramp(f, m.errIn - 6, m.errIn)),
          }}
        >
          स्रोत: The Kathmandu Post, ७ डिसेम्बर २०२६
        </div>
      ) : (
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
            opacity: ramp(f, m.blankAt + 6, m.blankAt + 14) * (1 - ramp(f, m.toHand, m.toHand + 6)),
          }}
        >
          स्रोत: The Kathmandu Post, ७ डिसेम्बर २०२६
        </div>
      )}
    </AbsoluteFill>
  );
};
