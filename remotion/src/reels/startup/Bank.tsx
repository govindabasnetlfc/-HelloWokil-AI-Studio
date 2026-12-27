import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import { lerpCam, view, type Cam } from "../internet-4g/Sets";
import { spr } from "../internet-4g/moves";
import { BankBack, Counter, Dash, Glasses, Grip, OrderSlip, ProductBox, Proposal } from "./BankSet";
import { Banker, EX, HAND, HX, STAND, blinkAt, exprAt, speak, toLocal, type Expr, type Pose } from "./Folk";
import { Founder } from "./Founder";
import { L, Pane, Zap } from "./kit";
import { Bubble, Bulb } from "./Props";
import { at, endOf, scenes } from "./timing";

// Scene 02 and the bank part of scene 11: the same counter, the same framing, twice.
// Illustrated and marked "काल्पनिक उदाहरण"; the sign says only "BANK".

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
type Pt = [number, number];
const mixPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

export const bankCues = () => {
  const s = scenes();
  return { a: s.bank, give: at("बैंक जानुस्") - 1, take: at("पहिलो प्रश्न") - 4, lay: at("आउँछ") - 2, ask: at("धितो के छ"), data: s.data, no: at("धितो छैन"), p: [at("Business को Data"), at("Sales कति"), at("Valuation कति")], end: s.investor };
};
export const againCues = () => {
  const s = scenes(), hit = at("मेरो काम");
  return { a: s.again, walkIn: s.again + 32, turn: at("भोलि कसैले"), ask: at("धितो के छ", 2), askEnd: endOf("धितो के छ", 2), box: hit - 19, slips: [hit - 17, hit - 13, hit - 9], dash: hit - 14, hit, kaam: at("काम", 1 + kaamBefore(hit)), end: s.ask };
};
// "काम" is said several times in the reel: how many come before `hit`
const kaamBefore = (hit: number) => { let n = 0; for (let i = 1; i < 12; i++) { try { if (at("काम", i) < hit) n = i; else break; } catch { break; } } return n; };

// ---------- where they stand ----------
const FX = 262, FY = 1658, FK = 1.95, BX = 822, BY = 1648, BK = 1.92;
const grip = { ...HAND.relaxed, curl: [0.16, 0.18, 0.24, 0.28] as [number, number, number, number] };

// One arm in screen px: where the hand is, how the elbow bends, where the fingers point.
type Arm = { p: Pt; bend: number; abs: number; short?: Pt; open?: number; curl?: number; lag?: number };
const mixArm = (a: Arm, b: Arm, t: number): Arm => ({ p: mixPt(a.p, b.p, t), bend: lerp(a.bend, b.bend, t), abs: lerp(a.abs, b.abs, t), short: mixPt(a.short ?? [0.8, 0.86], b.short ?? [0.8, 0.86], t), open: t < 0.5 ? a.open : b.open, curl: t < 0.5 ? a.curl : b.curl, lag: t < 0.5 ? a.lag : b.lag });
const toPose = (base: Partial<Pose>, R: Arm, Lf: Arm, x: number, y: number, k: number): Pose => {
  const sp = base.spine ?? 0, r = toLocal(R.p[0], R.p[1], x, y, 0, k, sp), l = toLocal(Lf.p[0], Lf.p[1], x, y, 0, k, sp);
  return {
    ...STAND, ...base,
    ikR: [r[0], r[1], R.bend], foreR: R.short ?? [0.8, 0.86], handAbsR: R.abs, xR: R.open ? { k: "open", splay: R.open, curl: R.curl ?? 0.2, lag: R.lag, thumb: -1 } : undefined, handR: grip,
    ikL: [l[0], l[1], Lf.bend], foreL: Lf.short ?? [0.8, 0.86], handAbsL: Lf.abs, xL: Lf.open ? { k: "open", splay: Lf.open, curl: Lf.curl ?? 0.2, lag: Lf.lag } : undefined, handL: { ...grip, side: -1 },
  };
};

// ---------- the shared picture ----------
const Two: React.FC<{ id: string; cam: Cam; day?: number; turn?: number; fPose: Pose; fE: Expr; fx?: number; fy?: number; bPose: Pose; bE: Expr; onCounter?: React.ReactNode; laid?: React.ReactNode; held?: React.ReactNode; front?: React.ReactNode; below?: boolean; shake?: Pt; warm?: number; children?: React.ReactNode }> = ({ id, cam, day = 0, turn, fPose, fE, fx = FX, fy = FY, bPose, bE, onCounter, laid, held, front, below = false, shake = [0, 0], warm = 0, children }) => {
  const f = useCurrentFrame();
  const who = (only: "body" | "arms") => (
    <>
      <g transform={`translate(${BX} ${BY}) scale(${BK})`}><Banker id={`${id}-b`} only={only} pose={bPose} e={bE} f={f + 11} hideLegs light={-1} rim="#cfe2ff" lap={<Glasses yaw={bPose.yaw} headYaw={bPose.headYaw} head={bPose.head} nod={bPose.nod ?? 0} f={f + 11} />} /></g>
    </>
  );
  const him = (only: "body" | "arms") => <g transform={`translate(${fx} ${fy}) scale(${FK})`}><Founder id={`${id}-f`} only={only} pose={fPose} e={fE} f={f} hideLegs light={1} rim={warm > 0.4 ? "#ffe2a0" : "#d5e6ff"} glow={0.05 + warm * 0.2} glowColor="#ffd98c" hairLag={Math.sin(f / 10) * 1.2} /></g>;
  return (
    <AbsoluteFill style={{ background: L.night, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${shake[0]}px, ${shake[1]}px) scale(1.02)` }}>
        <svg width={1080} height={1920}>
          <BankBack f={f} cam={cam} id={`${id}-k`} day={day} turn={turn} />
          <g transform={view(cam)}>
            {who("body")}
            {him("body")}
            {below && <>{him("arms")}{held}</>}
            <Counter id={`${id}-c`} f={f} />
            {onCounter}
            {laid}
            {who("arms")}
            {!below && him("arms")}
            {!below && held}
            {front}
          </g>
          <radialGradient id={`${id}-vg`} cx={0.5} cy={0.5} r={0.78}><stop offset="0.6" stopColor="#040a1c" stopOpacity={0} /><stop offset="1" stopColor="#040a1c" stopOpacity={0.7} /></radialGradient>
          <rect x={-40} y={-40} width={1160} height={2000} fill={`url(#${id}-vg)`} />
        </svg>
      </AbsoluteFill>
      {children}
      <div style={{ position: "absolute", left: 44, top: 128, padding: "8px 24px 10px", borderRadius: 16, background: "rgba(6,14,34,.78)", border: "1.5px solid rgba(169,205,255,.45)", color: "#fff", fontFamily: F.dev, fontWeight: 700, fontSize: 38, lineHeight: 1.25 }}>काल्पनिक उदाहरण</div>
    </AbsoluteFill>
  );
};

// ---------- glass questions ----------
const Icon: React.FC<{ k: number }> = ({ k }) => (
  <svg width={104} height={104} viewBox="-52 -52 104 104"><g fill="none" stroke="#a9cdff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
    {k === 0 && <><path d="M -36 -36 V 36 H 38" /><path d="M -18 22 V 4 M 4 22 V -14 M 26 22 V -28" strokeWidth={11} strokeDasharray="1 14" /></>}
    {k === 1 && <><path d="M -28 -38 H 28 V 38 L 14 28 L 0 38 L -14 28 L -28 38 Z" /><path d="M -13 -18 H 13 M -13 0 H 5" /></>}
    {k === 2 && <><path d="M -36 -30 H 4 L 38 4 L 6 36 L -36 -6 Z" /><circle cx={-18} cy={-13} r={6} /></>}
  </g></svg>
);
const Ask: React.FC<{ k: number; title: string; at: number; last: number }> = ({ k, title, at: a, last }) => {
  const f = useCurrentFrame(), p = spr(f, a - 4, 19, 210);
  if (p <= 0.001) return null;
  const n = f - last, jolt = last > a && n >= 0 ? Math.sin(n * 1.3) * 7 * Math.exp(-n / 4) : 0; // the row jumps when the next one lands
  return (
    <div style={{ position: "absolute", left: 46, top: 262 + k * 198 + jolt, width: 988, height: 180, perspective: 1400 }}>
      <Pane edge="rgba(190,216,255,.6)" style={{ inset: 0, borderRadius: 36, background: "linear-gradient(120deg, rgba(20,46,98,.66), rgba(9,22,50,.6))", transform: `translate(${(1 - p) * 420}px, ${(1 - p) * 640}px) rotateY(${(1 - p) * -58}deg) rotate(${(1 - p) * 10}deg) scale(${0.35 + 0.65 * p})`, opacity: Math.min(1, p * 2), display: "flex", alignItems: "center", padding: "0 30px 0 32px", gap: 28, boxSizing: "border-box" }}>
        <Icon k={k} />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 68, lineHeight: 1, color: "#fff", letterSpacing: -1, whiteSpace: "nowrap" }}>{title}</div>
          <div style={{ marginTop: 20, width: [500, 380, 440][k], height: 24, borderRadius: 12, border: "3px dashed rgba(169,205,255,.55)" }} />
        </div>
        <div style={{ width: 140, height: 140, borderRadius: 30, background: "rgba(255,212,71,.14)", border: "3px solid rgba(255,212,71,.75)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 118, lineHeight: 1, color: L.yellow, transform: `scale(${1 + 0.05 * Math.sin((f - a) / 5)}) rotate(${4 * Math.sin((f - a) / 7)}deg)` }}>?</div>
      </Pane>
    </div>
  );
};

// ---------- scene 02 ----------
export const Bank: React.FC = () => {
  const f = useCurrentFrame(), c = bankCues();
  const enter = ramp(f, c.a - 8, c.a + 16, ease.out);
  const give = ramp(f, c.give, c.give + 14, ease.inOut), take = ramp(f, c.take, c.take + 10, ease.inOut), lay = ramp(f, c.lay, c.lay + 10, ease.inOut);
  const lean = spr(f, c.ask - 7, 17, 110) - 0.55 * spr(f, c.data + 4, 18, 90);
  const doubt = ramp(f, c.ask + 6, c.ask + 18, ease.inOut), lost = ramp(f, c.p[1] - 2, c.p[1] + 12, ease.inOut);
  // camera: close on him and his idea, wide for the hand-over, in on the question, back to make room for the panels
  let cam: Cam = lerpCam({ x: 470, y: 1030, z: 1.1 }, { x: 540, y: 1000, z: 1.03 }, ramp(f, c.a - 6, c.give + 8, ease.inOut));
  cam = lerpCam(cam, { x: 600, y: 1030, z: 1.1 }, ramp(f, c.ask - 14, c.ask + 6, ease.inOut));
  cam = lerpCam(cam, { x: 540, y: 1000, z: 1.02 }, ramp(f, c.data - 2, c.data + 22, ease.inOut));
  cam = lerpCam(cam, { x: 520, y: 1020, z: 1.07 }, ramp(f, c.p[0] + 6, c.end + 8, (t) => t));
  // the proposal: his chest → across → the banker → flat on the counter
  const hold: Pt = [330, 1262 + Math.sin(f / 7) * 3], across: Pt = [532, 1236], got: Pt = [566, 1254], flat: Pt = [540, 1396];
  const pp = mixPt(mixPt(mixPt(hold, across, give), got, take), flat, lay);
  const pr = lerp(lerp(-5, 4, give), lerp(-3, 6, lay), take), sq = lerp(1, 0.32, lay);
  const fx = FX - 46 * (1 - enter), spine = 2.5 + 5 * give * (1 - take) - 5 * doubt + 1.2 * Math.sin(f / 19);
  // his arms
  const g1 = Math.sin(f / 5.2) * 6;
  const holdR: Arm = { p: [pp[0] - 104, pp[1] + 58], bend: 1, abs: -88, short: [0.7, 0.78] }, holdL: Arm = { p: [pp[0] - 40, pp[1] - 46], bend: 0.8, abs: -60, short: [0.42, 0.46] };
  const giveR: Arm = { p: [pp[0] - 106, pp[1] + 74], bend: 1, abs: -88, short: [0.88, 0.92] }, giveL: Arm = { p: [pp[0] - 80, pp[1] + 58], bend: 0.5, abs: -92, short: [0.44, 0.52] };
  const restR: Arm = { p: [252, 1392], bend: 1, abs: -78, short: [0.72, 0.8] }, askL: Arm = { p: [474, 1214 + g1 * 0.7], bend: 1, abs: -158, short: [0.72, 0.86], open: 0.9, curl: 0.2, lag: g1 };
  const askR: Arm = { p: [112, 1236 + g1 * 0.8], bend: -1, abs: 138, short: [0.72, 0.84], open: 0.95, curl: 0.2, lag: -g1 };
  const free = ramp(f, c.take + 5, c.take + 17, ease.inOut), palm = spr(f, c.no - 2, 14, 120), both = spr(f, c.p[2] - 3, 14, 120);
  const R = mixArm(mixArm(mixArm(holdR, giveR, give), restR, free), askR, both);
  const Lf = mixArm(mixArm(mixArm(holdL, giveL, give), { p: [352, 1398], bend: -1, abs: 78, short: [0.7, 0.78] }, free), askL, palm);
  const fPose = toPose({ yaw: 0.4 - 0.12 * lost, spine, head: -2 + 2 * Math.sin(f / 15) + 7 * doubt - 13 * lost, headYaw: 0.46 - 0.1 * lost + 0.04 * Math.sin(f / 9), nod: -4 + 3 * Math.sin(f / 8) * (1 - doubt), shoulderUp: 7 * both + 3 * palm }, R, Lf, fx, FY, FK);
  const fe0 = exprAt(f, [[0, { ...HX.happy, mo: 1.2, gx: 0.6 }], [c.lay, { ...HX.happy, mo: 0.4, gx: 0.6 }, 5], [c.ask + 7, { ...HX.puzzled, gx: 0.65 }, 7], [c.no + 6, { ...HX.worry, gx: 0.6 }, 7], [c.p[0] + 3, { ...HX.puzzled, gx: 0.35, gy: -0.75 }, 5], [c.p[1] + 3, { ...HX.whatthe, gx: 0.3, gy: -0.7 }, 5], [c.p[2] + 3, { ...HX.worry, gx: 0.25, gy: -0.6, mo: 2.4, mr: 0.35, lid: 1.28 }, 5]]);
  const pitch = f < c.give + 8 && f > c.a + 4 ? 0.35 + 0.35 * Math.sin(f * 1.2) : 0;
  const fE = { ...speak(fe0, pitch), lid: fe0.lid * blinkAt(f, 6, c.a) };
  // the banker
  const say = f >= c.ask && f < c.ask + 21 ? 0.5 + 0.5 * Math.sin((f - c.ask) * 1.15) : f >= c.no && f < c.end && c.p.some((p) => f >= p - 4 && f < p + 26) ? 0.4 + 0.4 * Math.sin(f * 1.1) : 0;
  const tap = c.p.reduce((s, p) => s + Math.max(0, spr(f, p - 9, 13, 170) - spr(f, p + 9, 16, 130)), 0);
  const read = ramp(f, c.take + 6, c.take + 14, ease.inOut) * (1 - ramp(f, c.ask - 10, c.ask - 3, ease.inOut));
  const bR0: Arm = { p: [776, 1394], bend: 1, abs: -78, short: [0.7, 0.8] }, bReach: Arm = { p: [pp[0] + 104, pp[1] + 48], bend: -1, abs: 92, short: [0.5, 0.64] }, bLay: Arm = { p: [pp[0] + 106, lerp(pp[1] + 48, 1384, lay)], bend: -1, abs: 88, short: [0.58, 0.74] };
  const bPoint: Arm = { p: [952, 1240 - 14 * tap], bend: 1, abs: -150, short: [0.7, 0.84], open: 0.75, curl: 0.22, lag: 6 * Math.sin(f / 4) };
  const reach = ramp(f, c.take - 10, c.take + 1, ease.inOut);
  const bR = mixArm(mixArm(mixArm(bR0, bReach, reach), bLay, lay), bR0, ramp(f, c.ask - 2, c.ask + 10, ease.inOut));
  const bL = mixArm({ p: [884, 1400], bend: -1, abs: 78, short: [0.7, 0.8] }, bPoint, Math.min(1, tap));
  const bPose = toPose({ yaw: -0.38, spine: -2 - 8.5 * lean, head: 2 + 3 * lean + 1.5 * Math.sin(f / 17), headYaw: -0.44, nod: 3 + 10 * read + 4 * lean + say * 2 }, bR, bL, BX, BY, BK);
  const be0 = exprAt(f, [[0, { ...EX.neutral, gx: -0.6, tired: 0.2 }], [c.take + 4, { ...EX.neutral, gx: -0.5, gy: 0.85, tired: 0.2 }, 5], [c.ask - 7, { ...EX.unimpressed, gx: -0.7, tired: 0.25 }, 6], [c.data + 4, { ...HX.flat, gx: -0.65 }, 8]]);
  const bE = { ...speak(be0, say * 0.8), lid: be0.lid * blinkAt(f, 15, c.a) };
  // the idea he brings in goes out on the question
  const j = f - c.ask - 2, on = j < 0 ? 1 : [0.9, 0.4, 0.8, 0.25, 0.6, 0.1][j] ?? 0;
  const bulbOut = ramp(f, c.ask + 8, c.ask + 18, ease.in);
  const b0 = mixPt([286, 786], [548, 990], give);
  const bulb = f < c.ask + 19 ? <g transform={`translate(${b0[0] + 8 * Math.sin(f / 13)} ${b0[1] + 8 * Math.sin(f / 10) + 60 * bulbOut + (1 - enter) * 60})`} opacity={1 - bulbOut}><Bulb id="bk-i" on={on} size={lerp(116, 100, give)} f={f} /></g> : null;
  const paper = <g transform={`translate(${pp[0]} ${pp[1]}) rotate(${pr}) skewX(${lay * -16}) scale(${1 + lay * 0.12} ${sq})`}><Proposal id="bk-p" w={184} glow={on * 0.8} /></g>;
  const flatNow = f >= c.lay + 4, own = 1 - ramp(f, c.take + 1, c.take + 6), his = ramp(f, c.take - 2, c.take + 3);
  const thumbs = <g transform={`translate(${pp[0]} ${pp[1]}) rotate(${pr})`}><g opacity={own}><Grip x={-92} y={52} dir={-16} k={0.92} />{give < 0.6 && <g opacity={1 - ramp(f, c.give + 2, c.give + 8)}><Grip x={94} y={58} dir={196} k={0.92} /></g>}</g><g opacity={his * (1 - ramp(f, c.lay, c.lay + 4))}><Grip x={94} y={44} dir={194} k={0.92} /></g></g>;
  const land = c.p.reduce((s, p) => (f >= p + 3 ? f - p - 3 : s), 99), sh = Math.exp(-land / 3.4);
  return (
    <Two id="bk" cam={cam} fPose={fPose} fE={fE} fx={fx} bPose={bPose} bE={bE} laid={flatNow ? paper : null} held={flatNow ? null : <>{paper}{thumbs}</>} front={bulb} warm={on * 0.8} shake={[0, Math.sin(land * 2) * 9 * sh]}>
      <Bubble at={c.ask - 1} out={c.data - 2} x={296} y={606} w={650} tail="br" size={112}>धितो के छ?</Bubble>
      {["BUSINESS DATA", "SALES", "VALUATION"].map((t, i) => <Ask key={t} k={i} title={t} at={c.p[i]} last={i < 2 && f >= c.p[i + 1] ? c.p[i + 1] + 2 : i < 1 && f >= c.p[1] ? c.p[1] + 2 : -1} />)}
    </Two>
  );
};

// ---------- scene 11, the bank again ----------
export const Again: React.FC = () => {
  const f = useCurrentFrame(), c = againCues();
  const walk = ramp(f, c.a - 8, c.walkIn, ease.out), step = Math.abs(Math.sin((f - c.a) * 0.3)) * 11 * (1 - walk);
  const fx = lerp(-190, FX, walk);
  // his answer has been under the counter all along: up over the edge, then down with a thud
  const lift = ramp(f, c.box - 15, c.box - 6, ease.inOut), down = ramp(f, c.box - 5, c.box, ease.in), k = f - c.hit;
  const let0 = ramp(f, c.box + 2, c.box + 13, ease.inOut), below = f < c.box - 5;
  const pride = spr(f, c.hit - 5, 14, 140), sh = k >= 0 ? Math.exp(-k / 4) : 0, bump = f >= c.box ? Math.exp(-(f - c.box) / 3) * Math.sin((f - c.box) * 1.6) : 0;
  const lean = spr(f, c.ask - 7, 17, 110) - 0.6 * spr(f, c.askEnd + 8, 18, 80);
  let cam: Cam = lerpCam({ x: 540, y: 1000, z: 1.02 }, { x: 540, y: 1000, z: 1.05 }, ramp(f, c.a, c.ask - 14, (t) => t));
  cam = lerpCam(cam, { x: 600, y: 1030, z: 1.1 }, ramp(f, c.ask - 14, c.ask + 6, ease.inOut)); // the very same push as in scene 02
  cam = lerpCam(cam, { x: 520, y: 1010, z: 1.03 }, ramp(f, c.askEnd + 2, c.box + 4, ease.inOut));
  cam = lerpCam(cam, { x: 530, y: 1000, z: 1.1 }, spr(f, c.hit - 1, 16, 170));
  const W = 232, bx: Pt = [lerp(fx + 150, 520, lift), lerp(lerp(1690, 1336, lift), 1414, down)];
  const spine = 1.5 + 4 * lift * (1 - let0) + 3 * down * (1 - let0) - 3 * pride + Math.sin(f / 20) + 2.4 * Math.sin((f - c.a) * 0.3) * (1 - walk);
  // hands: under the box, then one rests and the other goes to his own chest ("मेरो")
  const holdR: Arm = { p: [bx[0] - W * 0.5, bx[1] - 40], bend: 1, abs: -84, short: [0.9, 0.92] }, holdL: Arm = { p: [bx[0] - W * 0.34, bx[1] - 54], bend: 0.5, abs: -92, short: [0.42, 0.5] };
  const R = mixArm(holdR, { p: [236, 1396], bend: 1, abs: -78, short: [0.72, 0.8] }, let0);
  const Lf = mixArm(holdL, { p: [300 + 4 * Math.sin(f / 6), 1312], bend: -1, abs: 112, short: [0.66, 0.8] }, ramp(f, c.box + 1, c.hit - 2, ease.inOut));
  const fPose = toPose({ yaw: 0.4 - 0.22 * pride, spine, head: -1 + 1.6 * Math.sin(f / 15) - 3 * pride, headYaw: 0.46 - 0.4 * pride, nod: -2 + 10 * lift * (1 - let0) - 6 * pride, shoulderUp: 5 * lift * (1 - down) - 2 * pride }, R, Lf, fx, FY - step, FK);
  const fe0 = exprAt(f, [[0, { ...HX.talk, gx: 0.55 }], [c.ask + 8, { ...EX.neutral, gx: 0.65, tired: 0.1 }, 6], [c.askEnd - 1, { ...HX.smug, gx: 0.6, gy: 0.1, mcR: -2.6 }, 7], [c.box - 8, { ...HX.smug, gx: 0.6, gy: 0.6, mcR: -2.6 }, 5], [c.hit - 6, { ...HX.happy, gx: 0.06, gy: 0, mo: 1.6 }, 5]]);
  const fE = { ...speak(fe0, k >= 0 && k < 20 ? 0.45 + 0.45 * Math.sin(k * 0.9) : 0), lid: fe0.lid * (k > -6 ? 1 : blinkAt(f, 8, c.a)) };
  const say = f >= c.ask && f < c.askEnd ? 0.5 + 0.5 * Math.sin((f - c.ask) * 1.15) : 0;
  const see = ramp(f, c.box + 1, c.box + 9, ease.inOut);
  const bR: Arm = { p: [776, 1394], bend: 1, abs: -78, short: [0.7, 0.8] }, bL: Arm = { p: [884, 1400], bend: -1, abs: 78, short: [0.7, 0.8] };
  const bPose = toPose({ yaw: -0.38, spine: -2 - 8.5 * lean - 3 * see, head: 2 + 3 * lean + 1.5 * Math.sin(f / 17), headYaw: -0.44, nod: 3 + 4 * lean + say * 2 + 7 * see * (1 - pride) + 3 * Math.sin(Math.max(0, k) / 4) * pride }, bR, bL, BX, BY, BK);
  const be0 = exprAt(f, [[0, { ...EX.neutral, gx: -0.65, tired: 0.15 }], [c.ask - 7, { ...EX.unimpressed, gx: -0.7, tired: 0.2 }, 6], [c.box, { ...HX.talk, gx: -0.75, gy: 0.75, bL: 1, bR: 1 }, 6], [c.hit + 4, { ...HX.talk, gx: -0.7, gy: 0.1, mcL: -2.6, mcR: -2.6 }, 8]]);
  const bE = { ...speak(be0, say * 0.8), lid: be0.lid * blinkAt(f, 15, c.a) };
  const glow = k >= 0 ? ramp(f, c.hit, c.hit + 5) : 0;
  const box = <g transform={`translate(${bx[0]} ${bx[1] + bump * 5}) `}><ProductBox id="ag-x" w={W} /><g opacity={1 - let0}><Grip x={-W / 2 - 1} y={-20} dir={-12} k={0.95} /></g></g>;
  const onCounter = (
    <g>
      {c.slips.map((a, i) => { const p = spr(f, a, 12, 190); return p > 0.01 ? <g key={i} transform={`translate(${502 + (i - 1) * 90} ${1238 + (i === 1 ? -30 : 0)}) rotate(${(i - 1) * 13 * p + Math.sin(f / 13 + i * 2) * 1.6}) translate(0 ${(1 - p) * 190})`}><OrderSlip n={i} w={130} /></g> : null; })}
    </g>
  );
  const dash = f >= c.dash - 1 ? <g transform={`translate(790 1428) scale(${0.5 + 0.5 * spr(f, c.dash - 1, 14, 180)})`} opacity={ramp(f, c.dash - 1, c.dash + 3)}><Dash f={f} at={c.dash + 2} w={270} /></g> : null;
  return (
    <Two id="ag" cam={cam} day={ramp(f, c.a, c.turn + 20, ease.inOut)} turn={ramp(f, c.turn - 2, c.turn + 15, ease.inOut)} fPose={fPose} fE={fE} fx={fx} fy={FY - step} bPose={bPose} bE={bE} onCounter={onCounter} held={box} below={below} front={dash} warm={0.6} shake={[Math.sin(k * 2.3) * 12 * sh, Math.cos(k * 2) * 15 * sh + bump * 6]}>
      <Bubble at={c.ask - 1} out={c.box - 4} x={296} y={606} w={650} tail="br" size={112}>धितो के छ?</Bubble>
      {k >= -1 && <Answer hit={c.hit} kaam={c.kaam} glow={glow} />}
      <Zap at={c.hit} color="#c9ffe9" max={0.24} dur={4} />
    </Two>
  );
};

// "मेरो काम।"
const Answer: React.FC<{ hit: number; kaam: number; glow: number }> = ({ hit, kaam, glow }) => {
  const f = useCurrentFrame(), k = f - hit;
  const word = (t: string, a: number, size: number, color: string, shadow: string) => { const p = spr(f, a - 1, 12, 230); return <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: size, lineHeight: 1.06, color, opacity: Math.min(1, Math.max(0, f - a + 1) / 2), transform: `scale(${1.7 - 0.7 * p})`, WebkitTextStroke: "14px #06142f", paintOrder: "stroke", textShadow: shadow, whiteSpace: "nowrap" }}>{t}</div>; };
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,14,34,.9) 0%, rgba(4,16,38,.82) 34%, rgba(4,16,38,0) 52%)", opacity: glow }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: glow, mixBlendMode: "screen" }}>
        <defs><radialGradient id="an-g"><stop offset="0" stopColor="#2fe0a0" stopOpacity={0.62} /><stop offset="1" stopColor="#12a878" stopOpacity={0} /></radialGradient></defs>
        <g transform="translate(540 540)"><g transform={`rotate(${k * 0.5})`}>{Array.from({ length: 16 }).map((_, i) => <path key={i} d="M 0 0 L -42 -900 L 42 -900 Z" transform={`rotate(${i * 22.5})`} fill="#2fe0a0" opacity={0.1} />)}</g><ellipse rx={640} ry={430} fill="url(#an-g)" /><circle r={120 + k * 46} fill="none" stroke="#8dffd8" strokeWidth={Math.max(0, 16 - k * 1.2)} opacity={Math.max(0, 1 - k / 13)} /></g>
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 244, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {word("मेरो", hit, 268, "#ffffff", "0 14px 50px rgba(0,0,0,.6)")}
        <div style={{ marginTop: -26 }}>{word("काम।", kaam, 360, L.green, "0 0 60px rgba(47,224,160,.55), 0 16px 50px rgba(0,0,0,.6)")}</div>
      </div>
    </>
  );
};
