import React from "react";
import { C } from "./theme";
import { Expr, Head, SKIN, smooth } from "./RigFace";
import { Hand, HandPose } from "./RigHand";

// The commuter: a young Nepali office employee (light-blue oxford shirt with rolled sleeves,
// charcoal chinos, brown belt, navy socks / brown shoes). Front / three-quarter rig, ~7.3 heads tall.
// Units: head = 100. Root = pelvis centre (hip-joint height); the crown is ~370 above it.
// Every part is a nested <g> rotating about its joint: torso about the pelvis, head about the neck,
// upper arm about the shoulder, forearm about the elbow, hand about the wrist, thigh/shin/foot likewise.

export const CL = {
  shirt: "#a8c4e2",
  shirtHi: "#d4e4f4",
  shirtSh: "#7d9dc4",
  shirtDp: "#5d7ea8",
  chino: "#3d4049",
  chinoHi: "#575b66",
  chinoSh: "#2a2c33",
  belt: "#5b3a22",
  sock: "#273150",
  sockHi: "#3a4670",
  shoe: "#7a4a29",
  shoeSh: "#57321b",
  strap: "#c8a06a",
};

type Sec = [number, number, number, number];
const TORSO: Sec[] = [
  [-6, 62, 34, 0],
  [-22, 63, 35, 0],
  [-55, 59, 34, 1],
  [-95, 59, 35, 3],
  [-135, 64, 38, 5],
  [-172, 70, 40, 6],
  [-202, 70, 36, 3],
  [-222, 66, 30, 0],
  [-237, 44, 24, -3],
  [-252, 21, 18, -2],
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
};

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

export type CommuterProps = {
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
  hideLegs?: boolean;
  hairLag?: number;
  headOnly?: boolean;
  watch?: boolean;
  extraFront?: React.ReactNode; // drawn in the hand space of the screen-left hand (e.g. a phone)
  extraFrontL?: React.ReactNode;
  only?: "body" | "arms" | "legs";
  hideEar?: number;
};

const limb = (l: number, w0: number, w1: number, bulge = 0) => {
  const a = w0 / 2, b = w1 / 2;
  return `M ${-a} 0 C ${-a - bulge} ${l * 0.35} ${-b} ${l * 0.72} ${-b} ${l} A ${b} ${b} 0 0 0 ${b} ${l} C ${b} ${l * 0.72} ${a + bulge * 0.6} ${l * 0.35} ${a} 0 A ${a} ${a} 0 0 0 ${-a} 0 Z`;
};

export const Commuter: React.FC<CommuterProps> = ({
  id, pose, e, f, breath = 1, mess = 0, crease = 0, light = 1, rim = "#ffd9a8", glow = 0, glowColor, shoes = false, hideLegs = false, hairLag = 0, watch = true, extraFront, extraFrontL, only, hideEar = 0,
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

  const arm = (side: "R" | "L") => {
    let [a1, a2] = side === "R" ? pose.armR : pose.armL;
    let a3 = (side === "R" ? pose.armR : pose.armL)[2];
    const [fu, ff] = (side === "R" ? pose.foreR : pose.foreL) ?? [1, 1];
    const at = side === "R" ? shR : shL;
    const ikT = side === "R" ? pose.ikR : pose.ikL;
    if (ikT) [a1, a2] = ik2(at[0], at[1], ikT[0], ikT[1], 140 * fu, 120 * ff, ikT[2]);
    const abs = side === "R" ? pose.handAbsR : pose.handAbsL;
    if (abs !== undefined) a3 = abs - a1 - a2;
    const m = side === "R" ? 1 : -1;
    const UA = 140 * fu;
    const FA = 120 * ff;
    const hp = side === "R" ? pose.handR : pose.handL;
    return (
      <g transform={`translate(${at[0]} ${at[1]}) rotate(${a1})`}>
        {/* forearm (behind the sleeve's end) */}
        <g transform={`translate(0 ${UA}) rotate(${a2})`}>
          <g transform={`scale(1 ${ff})`}>
            <path d={limb(120, 37, 27, 2.5 * m)} fill={`url(#${g("arm")})`} />
            <path d="M -9 22 C -10 50 -8 80 -6 112" fill="none" stroke={SKIN.light} strokeWidth={3} opacity={0.25} />
            {watch && side === "L" && (
              <g transform="translate(0 106)">
                <rect x={-15.5} y={-6} width={31} height={12} rx={4} fill="#1d2233" />
                <rect x={-8} y={-8} width={16} height={16} rx={4} fill="#c9a764" />
                <rect x={-6} y={-6} width={12} height={12} rx={3} fill="#0f1524" />
                <path d="M 0 -3.5 L 0 0 L 2.6 1.4" stroke="#e9e2cf" strokeWidth={1} fill="none" />
              </g>
            )}
          </g>
          <g transform={`translate(0 ${FA}) rotate(${a3})`}>
            <Hand id={g(`hand${side}`)} {...hp} light={light} />
            {side === "R" ? extraFront : extraFrontL}
          </g>
          {/* rolled cuff just below the elbow */}
          <g transform={`scale(1 ${Math.max(0.6, ff)})`}>
            <path d="M -21 -6 C -22 6 -21 16 -19.5 25 C -8 29 8 29 19.5 25 C 21 16 22 6 21 -6 C 8 -9 -8 -9 -21 -6 Z" fill={`url(#${g("sleeve")})`} />
            <path d="M -22 7 C -8 10 8 10 22 7 M -21 17 C -8 20 8 20 21 17" fill="none" stroke={CL.shirtDp} strokeWidth={1.4} opacity={0.55} />
            <path d="M -21 25 C -8 29 8 29 21 25" fill="none" stroke={CL.shirtDp} strokeWidth={1.6} opacity={0.6} />
          </g>
        </g>
        {/* upper arm in the sleeve, with the deltoid cap */}
        <g transform={`scale(1 ${fu})`}>
          <path d="M -21 6 C -21 -5 -12 -12 0 -12 C 12 -12 21 -5 21 6 C 21.5 50 18.5 100 16.5 146 A 16.5 16.5 0 0 1 -16.5 146 C -18.5 100 -21.5 50 -21 6 Z" fill={`url(#${g("sleeve")})`} />
          <path d={`M ${-13 * m} 98 C ${-6 * m} 108 ${3 * m} 118 ${10 * m} 124`} fill="none" stroke={CL.shirtSh} strokeWidth={2} opacity={0.5} />
          <path d={`M ${-11 * m} 120 C ${-4 * m} 127 ${3 * m} 134 ${9 * m} 139`} fill="none" stroke={CL.shirtSh} strokeWidth={1.6} opacity={0.42} />
          <path d={`M -20 4 C -10 -6 10 -6 20 4`} fill="none" stroke={CL.shirtDp} strokeWidth={1.2} opacity={0.35} />
        </g>
      </g>
    );
  };

  const leg = (side: "R" | "L") => {
    let [h, k] = side === "R" ? pose.legR : pose.legL;
    const a = (side === "R" ? pose.legR : pose.legL)[2];
    const [ft, fsh] = (side === "R" ? pose.foreLegR : pose.foreLegL) ?? [1, 1];
    const hx = X(side === "R" ? -34 : 34, 0);
    const ikT = side === "R" ? pose.ikLegR : pose.ikLegL;
    if (ikT) [h, k] = ik2(hx, 4, ikT[0], ikT[1], 192 * ft, 182 * fsh, ikT[2]);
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
            <g transform={`scale(${-m} 1)`}>
              {shoes ? (
                <g>
                  <path d="M -16 -8 C -18 6 -20 16 -18 24 L 62 26 C 72 26 76 20 72 12 C 66 2 46 -2 30 -4 C 16 -6 8 -12 12 -14 Z" fill={CL.shoe} />
                  <path d="M -19 22 L 74 23 L 73 29 L -18 29 Z" fill="#2b2420" />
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
        <linearGradient id={g("shirt")} x1={light > 0 ? 0 : 1} x2={light > 0 ? 1 : 0} y1={0} y2={0.3}>
          <stop offset="0" stopColor={CL.shirtSh} />
          <stop offset="0.5" stopColor={CL.shirt} />
          <stop offset="0.9" stopColor={CL.shirtHi} />
          <stop offset="0.975" stopColor={CL.shirtHi} />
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
          {/* belt + chinos hips */}
          <clipPath id={g("tclip")}>
            <path d={torso} />
          </clipPath>
          <rect x={-120} y={-50} width={240} height={80} fill={`url(#${g("chinoH")})`} clipPath={`url(#${g("tclip")})`} />
          <path d={`M ${sil(secAt(-52), s, c)[0]} -52 C ${front(-30, -50)} -47 ${front(30, -50)} -47 ${sil(secAt(-52), s, c)[1]} -52 L ${sil(secAt(-38), s, c)[1]} -38 C ${front(30, -36)} -33 ${front(-30, -36)} -33 ${sil(secAt(-38), s, c)[0]} -38 Z`} fill={CL.belt} />
          <rect x={front(0, -45) - 8} y={-50} width={16} height={13} rx={2} fill="none" stroke={C.goldDeep} strokeWidth={2.6} />
          <path d={`M ${FP(0, -36)} L ${FP(1, -8)}`} stroke={CL.chinoSh} strokeWidth={1.6} opacity={0.8} fill="none" />
          <path d={`M ${FP(-44, -34)} C ${FP(-40, -18)} ${FP(-36, -8)} ${FP(-30, 2)} M ${FP(44, -34)} C ${FP(40, -18)} ${FP(36, -8)} ${FP(30, 2)}`} stroke={CL.chinoSh} strokeWidth={1.4} opacity={0.7} fill="none" />
          {/* blousing over the belt */}
          <path d={`M ${sil(secAt(-60), s, c)[0] + 2} -60 C ${front(-30, -48)} -51 ${front(30, -48)} -51 ${sil(secAt(-60), s, c)[1] - 2} -60`} fill="none" stroke={CL.shirtDp} strokeWidth={2} opacity={0.45} />
          {[-34, -12, 14, 36].map((x, i) => (
            <path key={i} d={`M ${FP(x, -54)} C ${FP(x + 2, -64)} ${FP(x + 1, -72)} ${FP(x + 4, -80)}`} fill="none" stroke={CL.shirtSh} strokeWidth={1.4} opacity={0.45} />
          ))}
          {/* chest / armpit folds */}
          <path d={`M ${FP(-58, -190)} C ${FP(-48, -165)} ${FP(-44, -140)} ${FP(-30, -118)} M ${FP(58, -190)} C ${FP(48, -165)} ${FP(44, -140)} ${FP(30, -118)}`} fill="none" stroke={CL.shirtSh} strokeWidth={1.8} opacity={0.4} />
          {/* placket + buttons */}
          <path d={`M ${FP(-4, -214)} L ${FP(-4, -54)} M ${FP(4.5, -214)} L ${FP(4.5, -54)}`} stroke={CL.shirtSh} strokeWidth={1.1} opacity={0.6} fill="none" />
          {[-196, -160, -124, -88].map((y) => (
            <circle key={y} cx={front(0, y)} cy={y} r={3.4} fill="#eef3f9" stroke={CL.shirtDp} strokeWidth={0.8} />
          ))}
          {/* chest pocket (his left) */}
          <path d={`M ${FP(16, -188)} L ${FP(46, -190)} L ${FP(46, -156)} Q ${FP(31, -149)} ${FP(16, -154)} Z`} fill="none" stroke={CL.shirtSh} strokeWidth={1.5} opacity={0.7} />
          <path d={`M ${FP(16, -183)} L ${FP(46, -185)}`} stroke={CL.shirtSh} strokeWidth={1.1} opacity={0.6} />
          {/* shoulder seams */}
          <path d={`M ${FP(-30, -236)} C ${FP(-50, -230)} ${FP(-62, -224)} ${FP(-70, -218)} M ${FP(30, -236)} C ${FP(50, -230)} ${FP(62, -224)} ${FP(70, -218)}`} fill="none" stroke={CL.shirtSh} strokeWidth={1.2} opacity={0.5} />
          {/* ambient occlusion under the arms */}
          <ellipse cx={shR[0] + 6} cy={-180} rx={22} ry={40} fill={`url(#${g("ao")})`} />
          <ellipse cx={shL[0] - 6} cy={-180} rx={22} ry={40} fill={`url(#${g("ao")})`} />

          {/* collar band behind the neck */}
          <path d={`M ${FP(-25, -246)} C ${X(-22, -10)} -262 ${X(22, -10)} -262 ${FP(25, -246)} L ${FP(20, -236)} C ${X(14, -6)} -248 ${X(-14, -6)} -248 ${FP(-20, -236)} Z`} fill={CL.shirtSh} />
          {/* head on the neck */}
          <g transform={`translate(${X(0, -2)} ${neckY + nod * 0.5}) rotate(${pose.head} 0 -24)`}>
            <g transform={`translate(0 ${nod * 0.2}) scale(1 ${1 - Math.abs(nod) * 0.004})`}>
              <Head id={g("head")} hideEar={hideEar} e={e} yaw={pose.headYaw} mess={mess} crease={crease} light={light} rim={rim} glow={glow} glowColor={glowColor} hairLag={hairLag} f={f} />
            </g>
          </g>
          {/* collar over the neck: band, open V, collar points */}
          <path d={`M ${FP(-23, -252)} C ${FP(-30, -240)} ${FP(-32, -226)} ${FP(-30, -212)} L ${FP(-6, -222)} C ${FP(-12, -232)} ${FP(-18, -242)} ${FP(-19, -254)} Z`} fill={CL.shirtHi} />
          <path d={`M ${FP(23, -252)} C ${FP(30, -240)} ${FP(32, -226)} ${FP(30, -212)} L ${FP(6, -222)} C ${FP(12, -232)} ${FP(18, -242)} ${FP(19, -254)} Z`} fill={CL.shirt} />
          <path d={`M ${FP(-30, -212)} L ${FP(-6, -222)} M ${FP(30, -212)} L ${FP(6, -222)}`} stroke={CL.shirtDp} strokeWidth={1.2} opacity={0.6} />
          <path d={`M ${FP(-6, -222)} L ${FP(0, -206)} L ${FP(6, -222)}`} fill={SKIN.shade} opacity={0.9} />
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
