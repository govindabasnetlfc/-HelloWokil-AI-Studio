import { OpenHand, PhoneGrip, RestHand, Sleeve, dirOf, type Cloth } from "./HeroArm";
import React from "react";
import { Expr, Head, SKIN, smooth } from "./HeroFace";
import { Hand, HandPose } from "../traffic-jam/RigHand";

// The hero of the 4G film: a young Nepali office worker at home in a winter hoodie (deep teal-blue,
// cream drawstrings, kangaroo pocket), dark jeans and white sneakers. Same skeleton and IK as the
// traffic reel's commuter. Units: head = 100, root = pelvis centre, crown ~370 above it.

export const CL = {
  shirt: "#2f6f8f", // hoodie
  shirtHi: "#4f97b8",
  shirtSh: "#1f4f6b",
  shirtDp: "#143a52",
  rib: "#245a77",
  cord: "#efe6d2",
  tee: "#e9e4d8",
  chino: "#39455f", // jeans
  chinoHi: "#54648a",
  chinoSh: "#252e42",
  sock: "#e9edf4",
  sockHi: "#ffffff",
  shoe: "#e8ebf0",
  shoeSh: "#b7bfcc",
};

type Sec = [number, number, number, number];
const TORSO: Sec[] = [
  [6, 64, 37, 0],
  [-12, 70, 41, 0],
  [-34, 73, 44, 1],
  [-70, 72, 43, 2],
  [-110, 72, 42, 4],
  [-150, 74, 43, 5],
  [-180, 76, 42, 4],
  [-204, 75, 38, 2],
  [-222, 68, 32, 0],
  [-238, 46, 26, -3],
  [-252, 24, 20, -2],
];
const sil = ([, a, b, z]: Sec, s: number, c: number) => {
  const hw = Math.sqrt(a * a * c * c + b * b * s * s);
  return [z * s - hw, z * s + hw];
};
const secAt = (y: number): Sec => {
  for (let i = 0; i < TORSO.length - 1; i++) {
    const A = TORSO[i], B = TORSO[i + 1];
    if (y <= A[0] && y >= B[0]) {
      const t = (y - A[0]) / (B[0] - A[0]);
      return [y, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t, A[3] + (B[3] - A[3]) * t];
    }
  }
  return y > TORSO[0][0] ? TORSO[0] : TORSO[TORSO.length - 1];
};

export type Pose = {
  yaw: number; // torso turn (−1…1, + = turns to screen-right)
  spine: number; // torso lean about the pelvis (deg)
  head: number; // head tilt (deg)
  headYaw: number;
  nod?: number; // head pitch: + looks down (shifts features, shortens the face)
  armR: [number, number, number]; // screen-left arm: shoulder, elbow, wrist (deg)
  armL: [number, number, number]; // screen-right arm
  foreR?: [number, number]; // foreshortening of upper arm / forearm
  foreL?: [number, number];
  handR: HandPose;
  handL: HandPose;
  legR: [number, number, number]; // hip, knee, ankle
  legL: [number, number, number];
  foreLegR?: [number, number];
  foreLegL?: [number, number];
  behindR?: boolean; // draw this arm behind the torso
  behindL?: boolean;
  shoulderUp?: number; // shrug (units)
  ikR?: [number, number, number]; // hand target (torso-local units) + bend side (±1); overrides armR[0..1]
  ikL?: [number, number, number];
  ikLegR?: [number, number, number]; // ankle target (root units) + bend side; overrides legR[0..1]
  ikLegL?: [number, number, number];
  handAbsR?: number; // hand direction in torso space (deg), overrides the wrist angle
  handAbsL?: number;
  xR?: HandX; // purpose-drawn hands (phone grip, open palm); override handR / heldR
  xL?: HandX;
};
export type HandX = { k: "grip" | "open" | "rest"; flex?: number; tap?: number; tilt?: number; glow?: number; splay?: number; curl?: number; lag?: number; thumb?: 1 | -1 };

// Two-bone IK in this rig's angle convention (a bone at angle θ points along (−sin θ, cos θ)).
export const ik2 = (sx: number, sy: number, tx: number, ty: number, l1: number, l2: number, bend: number): [number, number] => {
  let dx = tx - sx, dy = ty - sy;
  let d = Math.hypot(dx, dy);
  const maxD = (l1 + l2) * 0.999;
  if (d > maxD) {
    dx *= maxD / d;
    dy *= maxD / d;
    d = maxD;
  }
  d = Math.max(d, Math.abs(l1 - l2) + 0.01);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const base = Math.atan2(dy, dx);
  const ua = base + bend * a;
  const ex = sx + Math.cos(ua) * l1, ey = sy + Math.sin(ua) * l1;
  const fa = Math.atan2(sy + dy - ey, sx + dx - ex);
  const toDeg = (r: number) => ((r - Math.PI / 2) * 180) / Math.PI; // direction → rig angle
  const t1 = toDeg(ua);
  let t2 = toDeg(fa) - t1;
  while (t2 > 180) t2 -= 360;
  while (t2 < -180) t2 += 360;
  return [t1, t2];
};

export type HeroProps = {
  id: string;
  pose: Pose;
  e: Expr;
  f: number;
  breath?: number; // 0…1 breathing phase amount
  mess?: number;
  crease?: number;
  light?: number;
  rim?: string;
  glow?: number;
  glowColor?: string;
  shoes?: boolean;
  walk?: boolean; // side-on steps: both feet point to screen-right
  hideLegs?: boolean;
  hairLag?: number;
  headOnly?: boolean;
  extraFront?: React.ReactNode; // drawn in the hand space of the screen-left hand (e.g. a phone)
  extraFrontL?: React.ReactNode;
  heldR?: React.ReactNode; // held item drawn behind the fingers (a phone seen from its back)
  heldL?: React.ReactNode;
  only?: "body" | "arms" | "legs";
  hideEar?: number;
  cordSway?: number;
  buds?: boolean; // wired-free earphones
};

const limb = (l: number, w0: number, w1: number, bulge = 0) => {
  const a = w0 / 2, b = w1 / 2;
  return `M ${-a} 0 C ${-a - bulge} ${l * 0.35} ${-b} ${l * 0.72} ${-b} ${l} A ${b} ${b} 0 0 0 ${b} ${l} C ${b} ${l * 0.72} ${a + bulge * 0.6} ${l * 0.35} ${a} 0 A ${a} ${a} 0 0 0 ${-a} 0 Z`;
};

export const Hero: React.FC<HeroProps> = ({
  id, pose, e, f, breath = 1, mess = 0, crease = 0, light = 1, rim = "#ffd9a8", glow = 0, glowColor, shoes = false, walk = false, hideLegs = false, hairLag = 0, extraFront, extraFrontL, heldR, heldL, only, hideEar = 0, cordSway, buds = false,
}) => {
  const showLegs = !hideLegs && (only === undefined || only === "legs");
  const showBody = only === undefined || only === "body";
  const showArms = only === undefined || only === "arms";
  const g = (n: string) => `${id}-${n}`;
  const th = pose.yaw * 0.85;
  const s = Math.sin(th), c = Math.cos(th);
  const X = (x: number, z: number) => x * c + z * s;
  const front = (x: number, y: number) => {
    const [, a, b, z] = secAt(y);
    const zz = z + b * Math.sqrt(Math.max(0, 1 - (x / a) ** 2));
    return X(x, zz);
  };
  const FP = (x: number, y: number) => `${front(x, y).toFixed(2)} ${y}`;
  const br = Math.sin((f / 30) * Math.PI * 2 / 3.6) * breath; // ~3.6 s cycle
  const right = TORSO.map((t): [number, number] => [sil(t, s, c)[1], t[0]]);
  const left = TORSO.map((t): [number, number] => [sil(t, s, c)[0], t[0]]).reverse();
  const torso = smooth([...right, ...left]);
  const shY = -207 - (pose.shoulderUp ?? 0) - br * 1.6;
  const shR: [number, number] = [X(-66, 0), shY];
  const shL: [number, number] = [X(66, 0), shY];
  const neckY = -263 - br * 1.2;

  const CLOTH: Cloth = { base: CL.shirt, hi: CL.shirtHi, sh: CL.shirtSh, dp: CL.shirtDp, rib: CL.rib };
  const arm = (side: "R" | "L") => {
    let [a1, a2] = side === "R" ? pose.armR : pose.armL;
    let a3 = (side === "R" ? pose.armR : pose.armL)[2];
    const [fu, ff] = (side === "R" ? pose.foreR : pose.foreL) ?? [1, 1];
    const sh = side === "R" ? shR : shL;
    const ikT = side === "R" ? pose.ikR : pose.ikL;
    const UA = 140 * fu, FA = 120 * ff;
    if (ikT) [a1, a2] = ik2(sh[0], sh[1], ikT[0], ikT[1], UA, FA, ikT[2]);
    // the shoulder lifts and rolls in as the upper arm goes above horizontal
    const lift = Math.max(0, -dirOf(a1)[1]);
    const at: [number, number] = [sh[0] * (1 - 0.1 * lift), sh[1] - 13 * lift];
    if (ikT && lift > 0) [a1, a2] = ik2(at[0], at[1], ikT[0], ikT[1], UA, FA, ikT[2]);
    const abs = side === "R" ? pose.handAbsR : pose.handAbsL;
    if (abs !== undefined) {
      // a wrist only bends so far; past that the hand follows the forearm
      a3 = ((abs - a1 - a2 + 540) % 360 + 360) % 360 - 180;
      const lim = 34;
      if (Math.abs(a3) > lim) a3 = Math.sign(a3) * (lim + (Math.abs(a3) - lim) * 0.15);
    }
    const d1 = dirOf(a1), d2 = dirOf(a1 + a2);
    const E: [number, number] = [at[0] + d1[0] * UA, at[1] + d1[1] * UA];
    const W: [number, number] = [E[0] + d2[0] * FA, E[1] + d2[1] * FA];
    const hp = side === "R" ? pose.handR : pose.handL;
    const x = side === "R" ? pose.xR : pose.xL;
    const slide = 5 + 9 * Math.max(0, -d2[1]); // the cuff slips down a raised forearm
    return (
      <g>
        <g transform={`translate(${W[0]} ${W[1]}) rotate(${a1 + a2 + a3})`}>
          {x?.k === "grip" ? (
            <g transform={side === "R" ? "scale(-1 1)" : undefined}><PhoneGrip id={g(`grip${side}`)} light={side === "R" ? -light : light} flex={x.flex} tap={x.tap} glow={x.glow ?? 1} tilt={x.tilt} /></g>
          ) : x?.k === "open" ? (
            <OpenHand id={g(`open${side}`)} light={light} splay={x.splay} curl={x.curl} lag={x.lag} thumb={x.thumb ?? (side === "R" ? 1 : -1)} />
          ) : x?.k === "rest" ? (
            <RestHand id={g(`rest${side}`)} light={light} curl={x.curl} lag={x.lag} toward={side === "R" ? 1 : -1} />
          ) : (
            <>
              {side === "R" ? heldR : heldL}
              <Hand id={g(`hand${side}`)} {...hp} light={light} />
              {side === "R" ? extraFront : extraFrontL}
            </>
          )}
        </g>
        <Sleeve id={g(`sl${side}`)} S={at} E={E} W={W} light={light} c={CLOTH} slide={slide} neck={[X(side === "R" ? -30 : 30, 0), -243]} lift={lift} />
      </g>
    );
  };

  const leg = (side: "R" | "L") => {
    let [h, k] = side === "R" ? pose.legR : pose.legL;
    let a = (side === "R" ? pose.legR : pose.legL)[2];
    const [ft, fsh] = (side === "R" ? pose.foreLegR : pose.foreLegL) ?? [1, 1];
    const hx = X(side === "R" ? -34 : 34, 0);
    const ikT = side === "R" ? pose.ikLegR : pose.ikLegL;
    if (ikT) [h, k] = ik2(hx, 4, ikT[0], ikT[1], 192 * ft, 182 * fsh, ikT[2]);
    if (ikT && walk) a -= h + k; // the sole stays flat on the step
    const TL = 192 * ft, SL = 182 * fsh;
    const m = side === "R" ? 1 : -1;
    return (
      <g transform={`translate(${hx} 4) rotate(${h})`}>
        <g transform={`translate(0 ${TL}) rotate(${k})`}>
          <g transform={`scale(1 ${fsh})`}>
            <path d={limb(182, 50, 37, 1.5)} fill={`url(#${g("chino")})`} />
            <path d={`M ${-6 * m} 20 C ${-8 * m} 70 ${-7 * m} 120 ${-5 * m} 170`} fill="none" stroke={CL.chinoHi} strokeWidth={2} opacity={0.35} />
          </g>
          <g transform={`translate(0 ${SL}) rotate(${a})`}>
            {/* sock / shoe, foot pointing to +x for m = -1 (screen-right leg) and −x for the other */}
            <g transform={`scale(${walk ? 1 : -m} 1)`}>
              {shoes ? (
                <g>
                  <path d="M -16 -8 C -18 6 -20 16 -18 24 L 62 26 C 72 26 76 20 72 12 C 66 2 46 -2 30 -4 C 16 -6 8 -12 12 -14 Z" fill={CL.shoe} />
                  <path d="M -19 22 L 74 23 L 73 29 L -18 29 Z" fill="#ffffff" />
                  <path d="M 20 -2 C 30 0 44 2 56 8" fill="none" stroke={CL.shoeSh} strokeWidth={2} opacity={0.6} />
                </g>
              ) : (
                <g>
                  <path d="M -17 -14 C -19 2 -21 14 -17 22 C -10 26 30 26 52 24 C 64 23 68 17 64 10 C 58 2 42 0 26 -2 C 14 -4 12 -10 14 -16 Z" fill={`url(#${g("sock")})`} />
                  <path d="M -14 -4 C -4 -6 8 -6 14 -8" fill="none" stroke={CL.sockHi} strokeWidth={1.6} opacity={0.6} />
                  <path d="M 40 20 C 50 20 58 18 62 14" fill="none" stroke={CL.sockHi} strokeWidth={1.2} opacity={0.5} />
                </g>
              )}
            </g>
          </g>
          {/* hem */}
          <path d={`M -19 ${SL - 14} C -8 ${SL - 10} 8 ${SL - 10} 19 ${SL - 14} L 19 ${SL - 4} C 8 ${SL} -8 ${SL} -19 ${SL - 4} Z`} fill={CL.chinoSh} opacity={0.9} />
        </g>
        <g transform={`scale(1 ${ft})`}>
          <path d={limb(196, 66, 49, 3)} fill={`url(#${g("chino")})`} />
          <path d={`M ${8 * m} 30 C ${10 * m} 80 ${9 * m} 130 ${6 * m} 180`} fill="none" stroke={CL.chinoHi} strokeWidth={2.4} opacity={0.3} />
          <path d={`M -18 168 C -8 176 8 176 18 168 M -15 182 C -5 188 6 188 15 182`} fill="none" stroke={CL.chinoSh} strokeWidth={1.6} opacity={0.6} />
        </g>
      </g>
    );
  };

  const nod = pose.nod ?? 0;
  return (
    <g>
      <defs>
        <linearGradient id={g("shirt")} x1={light > 0 ? 0 : 1} x2={light > 0 ? 1 : 0} y1={0} y2={0}>
          <stop offset="0" stopColor={CL.shirtSh} />
          <stop offset="0.5" stopColor={CL.shirt} />
          <stop offset="0.9" stopColor={CL.shirtHi} />
          <stop offset="0.985" stopColor={CL.shirtHi} />
          <stop offset="1" stopColor={rim} stopOpacity={0.8} />
        </linearGradient>
        <linearGradient id={g("sleeve")} x1={0} x2={1}>
          <stop offset="0" stopColor={CL.shirtSh} />
          <stop offset="0.55" stopColor={CL.shirt} />
          <stop offset="0.92" stopColor={CL.shirtHi} />
          <stop offset="1" stopColor={CL.shirt} />
        </linearGradient>
        <linearGradient id={g("arm")} x1={0} x2={1}>
          <stop offset="0" stopColor={SKIN.shade} />
          <stop offset="0.55" stopColor={SKIN.base} />
          <stop offset="0.9" stopColor={SKIN.light} />
          <stop offset="1" stopColor={SKIN.base} />
        </linearGradient>
        <linearGradient id={g("chino")} x1={0} x2={1}>
          <stop offset="0" stopColor={CL.chinoSh} />
          <stop offset="0.55" stopColor={CL.chino} />
          <stop offset="0.9" stopColor={CL.chinoHi} />
          <stop offset="1" stopColor={CL.chino} />
        </linearGradient>
        <linearGradient id={g("chinoH")} x1={light > 0 ? 0.25 : 0.75} x2={light > 0 ? 0.75 : 0.25}>
          <stop offset="0" stopColor={CL.chinoSh} />
          <stop offset="0.6" stopColor={CL.chino} />
          <stop offset="1" stopColor={CL.chinoHi} />
        </linearGradient>
        <linearGradient id={g("sock")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={CL.sockHi} />
          <stop offset="1" stopColor={CL.sock} />
        </linearGradient>
        <radialGradient id={g("ao")}>
          <stop offset="0" stopColor="#0b1428" stopOpacity={0.45} />
          <stop offset="1" stopColor="#0b1428" stopOpacity={0} />
        </radialGradient>
      </defs>

      {showLegs && (
        <g>
          {leg("R")}
          {leg("L")}
        </g>
      )}

      {showLegs && (
        <path
          d={`M ${X(-62, 0)} -24 L ${X(62, 0)} -24 C ${X(64, 0)} -4 ${X(64, 0)} 12 ${X(60, 0)} 26 C ${X(40, 30)} 32 ${X(14, 34)} 36 ${X(0, 36)} 44 C ${X(-14, 34)} 36 ${X(-40, 30)} 32 ${X(-60, 0)} 26 C ${X(-64, 0)} 12 ${X(-64, 0)} -4 ${X(-62, 0)} -24 Z`}
          fill={`url(#${g("chinoH")})`}
        />
      )}
      <g transform={`rotate(${pose.spine})`}>
        {showArms && pose.behindR && arm("R")}
        {showArms && pose.behindL && arm("L")}
        {showBody && <g transform={`translate(0 -55) scale(${1 + br * 0.006} ${1 + br * 0.01}) translate(0 55)`}>
          <path d={torso} fill={`url(#${g("shirt")})`} />
          <clipPath id={g("tclip")}>
            <path d={torso} />
          </clipPath>
          {/* ribbed hem */}
          <g clipPath={`url(#${g("tclip")})`}>
            <path d={`M ${sil(secAt(-16), s, c)[0] - 4} -18 C ${front(-34, -14)} -10 ${front(34, -14)} -10 ${sil(secAt(-16), s, c)[1] + 4} -18 L 130 40 L -130 40 Z`} fill={CL.rib} />
            {Array.from({ length: 17 }).map((_, i) => {
              const x = -62 + i * 7.75;
              return <path key={i} d={`M ${FP(x, -13)} L ${FP(x * 0.96, 8)}`} stroke={CL.shirtDp} strokeWidth={1.5} opacity={0.45} fill="none" />;
            })}
          </g>
          {/* kangaroo pocket */}
          <path d={`M ${FP(-30, -96)} L ${FP(30, -96)} C ${FP(38, -76)} ${FP(46, -64)} ${FP(54, -56)} L ${FP(52, -22)} C ${FP(20, -16)} ${FP(-20, -16)} ${FP(-52, -22)} L ${FP(-54, -56)} C ${FP(-46, -64)} ${FP(-38, -76)} ${FP(-30, -96)} Z`} fill={CL.shirtSh} opacity={0.34} stroke={CL.shirtDp} strokeWidth={1.8} />
          <path d={`M ${FP(-30, -96)} C ${FP(-38, -76)} ${FP(-46, -64)} ${FP(-54, -56)} M ${FP(30, -96)} C ${FP(38, -76)} ${FP(46, -64)} ${FP(54, -56)}`} fill="none" stroke={CL.shirtDp} strokeWidth={3} opacity={0.6} />
          {/* folds */}
          <path d={`M ${FP(-62, -190)} C ${FP(-50, -168)} ${FP(-44, -146)} ${FP(-26, -124)} M ${FP(62, -190)} C ${FP(50, -168)} ${FP(44, -146)} ${FP(26, -124)} M ${FP(-66, -120)} C ${FP(-52, -112)} ${FP(-42, -108)} ${FP(-34, -108)} M ${FP(66, -118)} C ${FP(52, -110)} ${FP(44, -106)} ${FP(36, -106)}`} fill="none" stroke={CL.shirtDp} strokeWidth={2.2} strokeLinecap="round" opacity={0.38} />
          <path d={`M ${FP(-40, -200)} C ${FP(-30, -176)} ${FP(-20, -160)} ${FP(-6, -150)}`} fill="none" stroke={CL.shirtHi} strokeWidth={2.4} strokeLinecap="round" opacity={0.35} />
          {/* raglan shoulder seams */}
          <path d={`M ${FP(-34, -238)} C ${FP(-50, -222)} ${FP(-58, -206)} ${FP(-62, -188)} M ${FP(34, -238)} C ${FP(50, -222)} ${FP(58, -206)} ${FP(62, -188)}`} fill="none" stroke={CL.shirtDp} strokeWidth={1.6} opacity={0.5} />
          {/* ambient occlusion under the arms */}
          <g clipPath={`url(#${g("tclip")})`} opacity={0.6}>
          <ellipse cx={shR[0] + 6} cy={-180} rx={22} ry={40} fill={`url(#${g("ao")})`} />
          <ellipse cx={shL[0] - 6} cy={-180} rx={22} ry={40} fill={`url(#${g("ao")})`} />
          </g>

          {/* hood lying behind the neck */}
          <path d={`M ${X(-52, -10)} -226 C ${X(-62, -22)} -262 ${X(-40, -34)} -286 ${X(0, -36)} -288 C ${X(40, -34)} -286 ${X(62, -22)} -262 ${X(52, -10)} -226 C ${X(30, 4)} -214 ${X(-30, 4)} -214 ${X(-52, -10)} -226 Z`} fill={CL.shirtDp} />
          <path d={`M ${X(-46, -8)} -232 C ${X(-54, -18)} -258 ${X(-34, -28)} -276 ${X(0, -30)} -278 C ${X(34, -28)} -276 ${X(54, -18)} -258 ${X(46, -8)} -232`} fill="none" stroke={CL.shirtSh} strokeWidth={5} opacity={0.8} />
          {/* head on the neck */}
          <g transform={`translate(${X(0, -2)} ${neckY + nod * 0.5}) rotate(${pose.head} 0 -24)`}>
            <g transform={`translate(0 ${nod * 0.2}) scale(1 ${1 - Math.abs(nod) * 0.004})`}>
              <Head id={g("head")} buds={buds} hideEar={hideEar} e={e} yaw={pose.headYaw} mess={mess} crease={crease} light={light} rim={rim} glow={glow} glowColor={glowColor} hairLag={hairLag} f={f} />
            </g>
          </g>
          {/* tee neckline, hood collar crossing at the front, drawstrings */}
          <path d={`M ${FP(-20, -246)} C ${FP(-14, -230)} ${FP(14, -230)} ${FP(20, -246)} L ${FP(16, -216)} L ${FP(-16, -216)} Z`} fill={CL.tee} />
          <path d={`M ${FP(-46, -240)} C ${FP(-34, -262)} ${FP(-26, -262)} ${FP(-22, -254)} C ${FP(-20, -238)} ${FP(-10, -222)} ${FP(4, -208)} C ${FP(-14, -204)} ${FP(-36, -214)} ${FP(-46, -240)} Z`} fill={CL.shirt} stroke={CL.shirtDp} strokeWidth={1.4} />
          <path d={`M ${FP(46, -240)} C ${FP(34, -262)} ${FP(26, -262)} ${FP(22, -254)} C ${FP(20, -238)} ${FP(10, -222)} ${FP(-4, -208)} C ${FP(14, -204)} ${FP(36, -214)} ${FP(46, -240)} Z`} fill={CL.shirtHi} stroke={CL.shirtDp} strokeWidth={1.4} />
          {[-1, 1].map((k) => {
            const sw = Math.sin(f / 11 + k) * 2.2 + (cordSway ?? 0);
            const x0 = front(k * 13, -212), x1 = front(k * 15, -150) + sw;
            return (
              <g key={k}>
                <circle cx={x0} cy={-212} r={3} fill="#c9b98f" />
                <path d={`M ${x0} -212 C ${x0 + k} -194 ${x1 - k * 2} -172 ${x1} -${k > 0 ? 152 : 146}`} fill="none" stroke={CL.cord} strokeWidth={3.4} strokeLinecap="round" />
                <rect x={x1 - 2.4} y={k > 0 ? -154 : -148} width={4.8} height={9} rx={2} fill="#b7ab8f" />
              </g>
            );
          })}
        </g>}
        {showArms && !pose.behindR && arm("R")}
        {showArms && !pose.behindL && arm("L")}
      </g>
    </g>
  );
};

const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [lerpN(a[0], b[0], t), lerpN(a[1], b[1], t), lerpN(a[2], b[2], t)];
const lerp2 = (a: [number, number] | undefined, b: [number, number] | undefined, t: number): [number, number] => {
  const A = a ?? [1, 1], B = b ?? [1, 1];
  return [lerpN(A[0], B[0], t), lerpN(A[1], B[1], t)];
};
export const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  yaw: lerpN(a.yaw, b.yaw, t),
  spine: lerpN(a.spine, b.spine, t),
  head: lerpN(a.head, b.head, t),
  headYaw: lerpN(a.headYaw, b.headYaw, t),
  nod: lerpN(a.nod ?? 0, b.nod ?? 0, t),
  armR: lerp3(a.armR, b.armR, t),
  armL: lerp3(a.armL, b.armL, t),
  foreR: lerp2(a.foreR, b.foreR, t),
  foreL: lerp2(a.foreL, b.foreL, t),
  handR: t < 0.5 ? a.handR : b.handR,
  handL: t < 0.5 ? a.handL : b.handL,
  legR: lerp3(a.legR, b.legR, t),
  legL: lerp3(a.legL, b.legL, t),
  foreLegR: lerp2(a.foreLegR, b.foreLegR, t),
  foreLegL: lerp2(a.foreLegL, b.foreLegL, t),
  behindR: t < 0.5 ? a.behindR : b.behindR,
  behindL: t < 0.5 ? a.behindL : b.behindL,
  shoulderUp: lerpN(a.shoulderUp ?? 0, b.shoulderUp ?? 0, t),
  xR: t < 0.5 ? a.xR : b.xR,
  xL: t < 0.5 ? a.xL : b.xL,
  handAbsR: t < 0.5 ? a.handAbsR : b.handAbsR,
  handAbsL: t < 0.5 ? a.handAbsL : b.handAbsL,
  ikR: a.ikR && b.ikR ? lerp3(a.ikR, b.ikR, t) : t < 0.5 ? a.ikR : b.ikR,
  ikL: a.ikL && b.ikL ? lerp3(a.ikL, b.ikL, t) : t < 0.5 ? a.ikL : b.ikL,
  ikLegR: a.ikLegR && b.ikLegR ? lerp3(a.ikLegR, b.ikLegR, t) : t < 0.5 ? a.ikLegR : b.ikLegR,
  ikLegL: a.ikLegL && b.ikLegL ? lerp3(a.ikLegL, b.ikLegL, t) : t < 0.5 ? a.ikLegL : b.ikLegL,
});

// Shoulder positions (torso-local, units) for a given yaw, so scenes can aim IK targets.
export const shoulderAt = (yaw: number, side: "R" | "L") => [Math.cos(yaw * 0.85) * (side === "R" ? -66 : 66), -207] as [number, number];
// World (parent) point → rig-local point for a rig placed with translate(x,y) rotate(rot) scale(sc), then an
// optional inner rotation (the spine).
export const toLocal = (px: number, py: number, x: number, y: number, rot: number, sc: number, inner = 0): [number, number] => {
  const dx = (px - x) / sc, dy = (py - y) / sc;
  const r = (-(rot + inner) * Math.PI) / 180;
  return [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)];
};
