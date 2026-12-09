import React from "react";
import { interpolate } from "remotion";
import { Street, StreetKind } from "./CharStreet";
import { Motorbike, Puffs, SchoolBus, Scooter } from "./CharVehicles";
import { HeadStyle, ikSide, legReach, Limb3, Outfit, PROP, Prop, SidePerson, SidePose, walkPose } from "./RigSide";
import { clamp, ease } from "./theme";

// Supporting cast for the rush-hour scene: five small windows (420 × 300) that each ease in over
// t = 0…10 and then keep moving for as long as they are on screen. Side view, tracking camera,
// layered parallax, real walk cycles (the planted foot matches the ground) and wheels that turn with
// the distance travelled.
export type CastKind = "govt" | "school" | "parents" | "private" | "it";

const S = 0.235; // adult scale on vehicles: head ≈ 23.5 px
const SW = 0.285; // walkers are closer to the camera
const WALKER: Prop = { ...PROP.adult, width: 1.12 };
const FEET = 262; // footpath contact line for walkers

// planted-foot ground speed (px per frame) for a walk cycle of `period` frames
const walkSpeed = (period: number, stride: number, P: Prop, s: number) => {
  const a = legReach(walkPose(0.06, { stride }).legN, P).x;
  const b = legReach(walkPose(0.44, { stride }).legN, P).x;
  return ((a - b) / (0.38 * period)) * s;
};
const groundHip = (pose: SidePose, P: Prop) => -Math.max(legReach(pose.legN, P).low, legReach(pose.legF, P).low);
const blinkAt = (t: number, seed: number) => ((t + seed * 37) % 101 < 4 ? 1 : 0);

// seated rider: legs and arms solved to the vehicle's contact points (vehicle px, relative to the hip)
const ridePose = (P: Prop, s: number, lean: number, foot: [number, number], grip: [number, number] | null, armDefault: Limb3, head = 0): SidePose => {
  const ft: [number, number] = [foot[0] / s, foot[1] / s - P.ankle];
  const [th, fl] = ikSide(ft[0], ft[1], P.thigh, P.shin, 1);
  let arm: Limb3 = armDefault;
  if (grip) {
    const r = (-lean * Math.PI) / 180;
    const gx = grip[0] / s, gy = grip[1] / s;
    const lx = gx * Math.cos(r) - gy * Math.sin(r), ly = gx * Math.sin(r) + gy * Math.cos(r);
    const [sh, f2] = ikSide(lx - 4, ly - (-P.torso + 16), P.upper, P.fore + 18, -1);
    arm = [sh, -f2, 8];
  }
  return { lean, head, legN: [th, fl, 0], legF: [th - 4, fl - 2, 0], armN: arm, armF: [arm[0] - 3, arm[1], arm[2]] };
};

export const Vignette: React.FC<{ kind: CastKind; t: number }> = ({ kind, t }) => {
  const id = `cast-${kind}`;
  const inT = interpolate(t, [0, 10], [0, 1], { ...clamp, easing: ease.out });
  const slide = (1 - inT) * -34;
  let street: { x: number; kind: StreetKind; road: boolean } = { x: 0, kind: "shops", road: false };
  let subject: React.ReactNode = null;

  if (kind === "govt" || kind === "it") {
    const it = kind === "it";
    const period = it ? 24 : 34;
    const stride = it ? 27 : 22;
    const speed = walkSpeed(period, stride, WALKER, SW);
    const p = t / period;
    let pose = walkPose(p, { stride, swing: it ? 22 : 17, lean: it ? 7 : 4 });
    // the IT guy checks his smartwatch now and then (near arm up, head down), laptop under the far arm
    let look = 0;
    if (it) {
      const ph = (t + 30) % 84;
      look = interpolate(ph, [0, 8, 26, 34], [0, 1, 1, 0], { ...clamp, easing: ease.inOut });
      pose = {
        ...pose,
        armF: [pose.armF[0] + (30 - pose.armF[0]) * look, pose.armF[1] + (78 - pose.armF[1]) * look, pose.armF[2] - 24 * look],
        armN: [-6 + Math.sin(p * Math.PI * 2) * 2, 82, -6],
        head: pose.head + 20 * look,
      };
    }
    const hip = groundHip(pose, WALKER);
    const outfit: Outfit = it
      ? { top: "#3d475c", topSh: "#2a3142", bottom: "#2b3140", bottomSh: "#1c2029", shoes: "#e9ebef", hood: true, lanyard: true, watchFar: true, pack: { body: "#20232b", strap: "#3a3e49" } }
      : { top: "#eef0f2", topSh: "#c9ccd2", bottom: "#3b3f4a", bottomSh: "#2a2d35", shoes: "#2a1f1a", jacket: "#8d99a9", belly: 7 };
    const head: HeadStyle = it ? { hair: "short", glasses: true } : { hair: "short", hat: "topi", mustache: true, grey: true };
    const file = (
      <g transform="translate(-8 26) rotate(6)">
        <rect x={-30} y={-6} width={60} height={46} rx={3} fill="#c9a66b" />
        <rect x={-30} y={-6} width={60} height={6} fill="#a8854d" />
        <path d="M -22 10 L 18 10 M -22 20 L 10 20" stroke="#8b6c3c" strokeWidth={2} />
      </g>
    );
    // closed laptop tucked under the near arm, lid toward the camera (no logo)
    const laptop = (
      <g transform={`translate(26 ${-WALKER.torso * 0.36}) rotate(-7)`}>
        <rect x={-74} y={-50} width={150} height={104} rx={9} fill="#6f7684" />
        <rect x={-70} y={-48} width={144} height={98} rx={8} fill="#aab1bd" />
        <path d="M -66 -40 L 30 -46" stroke="#ffffff" strokeWidth={4} opacity={0.35} />
        <rect x={-74} y={44} width={150} height={10} rx={4} fill="#4d535f" />
      </g>
    );
    street = { x: t * speed, kind: it ? "it" : "govt", road: false };
    subject = (
      <g transform={`translate(${196 + slide} ${FEET}) scale(${SW})`}>
        <ellipse cx={0} cy={0} rx={120} ry={14} fill="#000" opacity={0.25} />
        <g transform={`translate(0 ${hip})`}>
          <SidePerson id={`${id}-p`} pose={pose} prop={WALKER} outfit={outfit} head={head} blink={blinkAt(t, it ? 2 : 5)} f={t} holdN={it ? undefined : file} carryFront={it ? laptop : undefined} />
        </g>
      </g>
    );
  }

  if (kind === "parents" || kind === "private") {
    const moto = kind === "private";
    const speed = moto ? 7 : 6;
    const x = t * speed;
    const r = moto ? 28 : 24;
    const rot = ((x / r) * 180) / Math.PI;
    const bob = 1.2 + Math.sin(t * 0.9) * 0.8 + Math.sin(t * 2.3) * 0.4;
    street = { x, kind: kind === "parents" ? "school" : "shops", road: true };
    if (moto) {
      const hip: [number, number] = [-36, -106];
      const pose = ridePose(PROP.adult, S, 16, [-14 - hip[0] + 4, -46 - hip[1]], [36 - hip[0], -128 - hip[1]], [40, 60, 0]);
      subject = (
        <g transform={`translate(${210 + slide} 270)`}>
          <Puffs x={-104} y={-56} f={t} speed={speed} />
          <Motorbike id={`${id}-m`} rot={rot} bob={bob}>
            <g transform={`translate(${hip[0]} ${hip[1]}) scale(${S})`}>
              <SidePerson
                id={`${id}-r`}
                pose={pose}
                outfit={{ top: "#a8c4e2", topSh: "#7d9dc4", bottom: "#3d4049", bottomSh: "#2a2c33", shoes: "#7a4a29", watch: true, pack: { body: "#16264a", strap: "#c8a06a" } }}
                head={{ hair: "short", hat: "helmet", helmetColor: "#f2f3f5" }}
                f={t}
              />
            </g>
          </Motorbike>
        </g>
      );
    } else {
      const hip: [number, number] = [-40, -100];
      const pose = ridePose(PROP.adult, S, 10, [8 - hip[0], -44 - hip[1]], [32 - hip[0], -124 - hip[1]], [40, 60, 0]);
      const SK = S * 1.02;
      const khip: [number, number] = [-78, -102];
      const kpose = ridePose(PROP.kid, SK, 14, [-58 - khip[0], -50 - khip[1]], [-46 - khip[0], -132 - khip[1]], [40, 60, 0], 4);
      subject = (
        <g transform={`translate(${214 + slide} 270)`}>
          <Puffs x={-96} y={-34} f={t} speed={speed} scale={0.8} />
          <Scooter id={`${id}-s`} rot={rot} body="#2f7f86" bodyHi="#62b3b8" bob={bob}>
            {/* child on the pillion, behind his mother */}
            <g transform={`translate(${khip[0]} ${khip[1]}) scale(${SK})`}>
              <SidePerson
                id={`${id}-k`}
                pose={kpose}
                prop={PROP.kid}
                outfit={{ top: "#d6e6f7", topSh: "#a9c2de", bottom: "#25324f", bottomSh: "#1a2338", shoes: "#16171b", shorts: true, sleeves: "short", tie: "#b3262d", pack: { body: "#c0392b", strap: "#7a1f18", size: 0.8 } }}
                head={{ hair: "kid", hat: "helmetKid", helmetColor: "#ffd84a" }}
                blink={blinkAt(t, 9)}
                f={t}
              />
            </g>
            <g transform={`translate(${hip[0]} ${hip[1]}) scale(${S})`}>
              <SidePerson
                id={`${id}-m`}
                pose={pose}
                outfit={{ top: "#8c2f45", topSh: "#6a2234", bottom: "#e9dcc4", bottomSh: "#cbbd9f", shoes: "#3a2a22", kurta: true }}
                head={{ hair: "ponytail", hat: "helmet", helmetColor: "#f4f1ea" }}
                f={t}
              />
            </g>
          </Scooter>
        </g>
      );
    }
  }

  if (kind === "school") {
    const speed = 4.6;
    const x = t * speed;
    const rot = ((x / 20) * 180) / Math.PI;
    const bob = 1 + Math.sin(t * 0.7) * 0.9 + Math.sin(t * 1.9) * 0.3;
    street = { x, kind: "school", road: true };
    subject = (
      <g transform={`translate(${206 + slide} 272) scale(0.98)`}>
        <Puffs x={-186} y={-30} f={t} speed={speed} />
        <SchoolBus id={`${id}-b`} rot={rot} bob={bob} f={t} />
      </g>
    );
  }

  return (
    <svg viewBox="0 0 420 300" width="100%" height="100%" style={{ display: "block" }}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect width={420} height={300} rx={24} />
        </clipPath>
        <radialGradient id={`${id}-vig`} cx={0.5} cy={0.5} r={0.75}>
          <stop offset="0.6" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#060b18" stopOpacity={0.45} />
        </radialGradient>
        <linearGradient id={`${id}-sun`} x1={1} x2={0} y1={0} y2={0.8}>
          <stop offset="0" stopColor="#ffd79a" stopOpacity={0.35} />
          <stop offset="1" stopColor="#ffd79a" stopOpacity={0} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect width={420} height={300} fill="#16264a" />
        <g opacity={inT} transform={`translate(210 150) scale(${1.06 - 0.06 * inT}) translate(-210 -150)`}>
          <Street id={`${id}-st`} x={street.x} kind={street.kind} road={street.road} />
          {subject}
          <rect width={420} height={300} fill={`url(#${id}-sun)`} style={{ mixBlendMode: "screen" }} />
          <rect width={420} height={300} fill={`url(#${id}-vig)`} />
        </g>
      </g>
    </svg>
  );
};
