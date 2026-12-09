import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Chair, Cam, Desk, DESK, Keyboard, Lamp, Laptop, projector, Proj, Room } from "./CharOfficeSet";
import { Backpack, Helmet, Mug, Phone, Pillow, Shoes } from "./CharProps";
import { mixC } from "./CharKtm";
import { Commuter, mixPose, Pose, shoulderAt, toLocal } from "./RigCommuter";
import { blinkAt, EX, exprAt } from "./RigFace";
import { HAND, HandPose } from "./RigHand";
import { clamp, ease } from "./theme";

// Scene A (match cut from real traffic): the only way to beat the jam is to sleep at the office.
// Local frame 0 = "Office मै सुत्ने". `wake` = "बिहान उठ्ने": the alarm rings (snap zoom), he startles,
// sits up and bumps his head on the underside of the desk, rubs it and slaps the alarm off.
// `work` = "अनि काम सुरु गर्ने": a whip tilt lands on him at the desk, already typing, deadpan.

const U = 0.23; // cm per rig unit (head = 23 cm)
const ROOT_LIE: [number, number, number] = [22, 40, 19];
const ROOT_SIT: [number, number, number] = [16, 40, 11];
const PHONE_AT: [number, number, number] = [-70, 20, 0];

const sprite = (P: Proj, at: [number, number, number], size: number, node: React.ReactNode, key: string, extra = "") => {
  const [x, y, k] = P(at[0], at[1], at[2]);
  return (
    <g key={key} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(k * size).toFixed(4)}) ${extra}`}>
      {node}
    </g>
  );
};

const rot = (x: number, y: number, deg: number): [number, number] => {
  const r = (deg * Math.PI) / 180;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};
// crown height (cm above the pelvis) for a root rotation, spine and head tilt (body facing camera)
const crownH = (rr: number, sp: number, hd: number) => {
  const [hx, hy] = rot(0, -78, hd);
  const [tx, ty] = rot(hx, hy - 287, sp);
  return -rot(tx, ty, rr)[1] * U;
};

const LIE: Pose = {
  yaw: -0.12, spine: -4, head: -6, headYaw: -0.22, nod: 0,
  armR: [0, 0, -30], armL: [0, 0, 10],
  handR: { ...HAND.relaxed, side: 1 }, handL: { ...HAND.relaxed, side: -1, curl: [0.3, 0.38, 0.46, 0.52] },
  legR: [-4, 22, 30], legL: [10, 38, 20], foreLegR: [0.92, 0.95], foreLegL: [0.78, 0.9],
  behindR: true,
};
const UP: Pose = {
  ...LIE, spine: -8, head: -10, headYaw: -0.1,
  handR: { ...HAND.flat, side: 1 }, handL: { ...HAND.spread, side: -1 },
  behindR: false,
};

export const OfficeScene: React.FC<{ wake: number; work: number }> = ({ wake, work }) => {
  const f = useCurrentFrame();
  const cut = work - 2;
  const shot2 = f >= cut;

  // ---------- timeline ----------
  const slapAt = wake + 16;
  const ring = f >= wake && f < slapAt;
  const phoneOn = interpolate(f, [wake, wake + 1, slapAt, slapAt + 5], [0, 1, 1, 0], clamp);
  const upT = interpolate(f, [wake + 5, wake + 9], [0, 1], { ...clamp, easing: ease.in });
  const bumpF = wake + 9;
  const recoil = f >= bumpF ? Math.exp(-(f - bumpF) / 2.2) * Math.cos((f - bumpF) * 1.9) : 0;
  const deskShake = f >= bumpF && f < cut ? 1.3 * Math.exp(-(f - bumpF) / 3) * Math.cos((f - bumpF) * 2.4) : 0;
  const camShake = f >= bumpF && f < bumpF + 6 ? Math.sin((f - bumpF) * 3.1) * 7 * Math.exp(-(f - bumpF) / 2) : 0;

  // ---------- cameras ----------
  const whipUp = interpolate(f, [work - 6, cut], [0, 1], { ...clamp, easing: ease.in });
  const whipIn = interpolate(f, [cut, work + 5], [1, 0], { ...clamp, easing: ease.out });
  const cam1: Cam = { F: 1700, h: 38, d: interpolate(f, [0, work], [268, 226], clamp), pitch: -whipUp * 0.5, cx: 540, cy: 1120 + camShake, u: Math.sin(f / 45) * 5 - 4 };
  const cam2: Cam = { F: 1950, h: 116, d: interpolate(f, [cut, cut + 50], [146, 124], { ...clamp, easing: ease.out }), pitch: 0.17 + whipIn * 0.55, cx: 540, cy: 1000, u: -2 + Math.sin(f / 50) * 4 };
  const cam = shot2 ? cam2 : cam1;
  const P = projector(cam);
  const blurY = shot2 ? whipIn * 44 : whipUp * 44;
  const near = -cam.d + 30;

  // snap zoom on the ringing phone + his face
  const zIn = interpolate(f, [wake, wake + 3], [0, 1], { ...clamp, easing: ease.out });
  const zOut = interpolate(f, [wake + 6, wake + 10], [0, 1], { ...clamp, easing: ease.inOut });
  const snap = shot2 ? 0 : zIn * (1 - zOut);
  const tp = P(-74, 30, 14);
  const Z = 1 + snap * 1.35;

  // ---------- light ----------
  const dawn = shot2 ? interpolate(f, [cut, cut + 45], [0.3, 0.9], clamp) : interpolate(f, [0, work], [0.02, 0.2], clamp);
  const grade = mixC("#6f82b4", "#f6e2d2", dawn);
  const gAmt = 0.74;
  const gc = [1, 3, 5].map((i) => 1 - gAmt + gAmt * (parseInt(grade.slice(i, i + 2), 16) / 255));
  const gradeM = `${gc[0]} 0 0 0 0  0 ${gc[1]} 0 0 0  0 0 ${gc[2]} 0 0  0 0 0 1 0`;

  // ---------- expressions ----------
  let expr = exprAt(f, [
    [0, EX.asleep],
    [wake + 4, EX.startle, 2],
    [bumpF, EX.wince, 2],
    [slapAt + 2, EX.grumpy, 5],
  ]);
  if (f > slapAt + 3) expr = { ...expr, lid: expr.lid * blinkAt(f, 4, slapAt) };
  if (f >= wake + 4 && f < bumpF) expr = { ...expr, gx: -0.7, gy: 0.4 };
  if (shot2) {
    const e2 = EX.deadpan;
    expr = { ...e2, lid: e2.lid * blinkAt(f, 9, cut - 30), gx: -0.62, gy: 0.3 + Math.sin(f / 9) * 0.04 };
  }

  // ---------- shot 1 body ----------
  // root rotation: lying (−90) → sitting up until the crown meets the desk's underside
  const underside = DESK.top - DESK.th;
  let rrBump = -90;
  for (let r = -90; r <= 0; r += 0.5) {
    if (ROOT_SIT[2] + crownH(r, UP.spine, UP.head) >= underside - 1) {
      rrBump = r;
      break;
    }
  }
  const rr = interpolate(upT, [0, 1], [-90, rrBump]) - (f >= bumpF ? Math.max(0, recoil) * 7 : 0);
  const rootP = (() => {
    const a = P(...ROOT_LIE), b = P(...ROOT_SIT);
    return [a[0] + (b[0] - a[0]) * upT, a[1] + (b[1] - a[1]) * upT, a[2]] as [number, number, number];
  })();
  const sc = rootP[2] * U;
  const pose1 = (() => {
    let p = mixPose(LIE, UP, upT);
    // legs: along the floor while lying → knees drawn up (feet on the floor) once he sits up;
    // given as screen angles, converted to the rotated root
    const scr = (lie: [number, number], sit: [number, number]): [number, number, number] => {
      const th = lie[0] + (sit[0] - lie[0]) * upT;
      const sh = lie[1] + (sit[1] - lie[1]) * upT;
      return [th - rr - 90, sh - th, 0];
    };
    p = { ...p, legR: scr([-4, 18], [-38, 62]), legL: scr([10, 48], [-22, 74]), foreLegR: [0.92 - upT * 0.1, 0.95], foreLegL: [0.78 + upT * 0.05, 0.9] };
    if (f >= bumpF) p = { ...p, head: p.head - recoil * 8, spine: p.spine - recoil * 3 };
    const L = (pt: [number, number, number]) => {
      const s = P(...pt);
      return toLocal(s[0], s[1], rootP[0], rootP[1], rr, sc, p.spine);
    };
    // screen-left (bottom) arm: tucked under the pillow → pushes on the floor → slaps the phone
    const tuck = L([-50, 50, 12]);
    const push = L([-6, 46, 0]);
    const phone = L([PHONE_AT[0] + 2, PHONE_AT[1], 19]);
    const slapT = interpolate(f, [slapAt - 3, slapAt], [0, 1], { ...clamp, easing: ease.in });
    const liftT = interpolate(f, [slapAt + 2, slapAt + 7], [0, 1], { ...clamp, easing: ease.out });
    let r = upT < 1 ? [tuck[0] + (push[0] - tuck[0]) * upT, tuck[1] + (push[1] - tuck[1]) * upT] : push;
    if (slapT > 0) r = [r[0] + (phone[0] - r[0]) * slapT, r[1] + (phone[1] - r[1]) * slapT - Math.sin(slapT * Math.PI) * 40];
    if (liftT > 0) r = [r[0] + 30 * liftT, r[1] + 30 * liftT];
    p.ikR = [r[0], r[1], 1];
    p.armR = [0, 0, slapT > 0.5 ? -70 : -20];
    // screen-right (top) arm: draped over the chest → flung up → rubs the top of his head
    const drape = L([-10, 30, 2]);
    const head: [number, number] = [26 + Math.sin(f * 1.3) * 6, -352 + Math.cos(f * 1.3) * 4];
    const rubT = interpolate(f, [bumpF, bumpF + 3], [0, 1], { ...clamp, easing: ease.out });
    const fling: [number, number] = [60, -250];
    let l: [number, number] = upT < 1 ? [drape[0] + (fling[0] - drape[0]) * upT, drape[1] + (fling[1] - drape[1]) * upT] : fling;
    if (rubT > 0) l = [l[0] + (head[0] - l[0]) * rubT, l[1] + (head[1] - l[1]) * rubT];
    p.ikL = [l[0], l[1], 1];
    p.armL = [0, 0, rubT > 0 ? 150 : 20];
    if (f < wake + 5) p = { ...p, shoulderUp: Math.sin(f / 16) * 1.5 };
    return p;
  })();

  // ---------- shot 2: seated, typing on the keyboard, eyes on the laptop ----------
  const seatRoot = P(8, 104, 57);
  const k2 = seatRoot[2] * U;
  const typeHand = (seed: number, side: 1 | -1): HandPose => {
    const k = (i: number) => 0.42 + 0.3 * Math.max(0, Math.sin(f * 1.8 + i * 2.3 + seed));
    return { view: "back", curl: [k(0), k(1), k(2), k(3)], spread: 3, thumb: 14, thumbCurl: 0.35, side, squash: 0.6 };
  };
  const pose2 = (() => {
    const sp = 3 + Math.sin(f / 18) * 0.6;
    const L = (pt: [number, number, number]) => {
      const s = P(...pt);
      return toLocal(s[0], s[1], seatRoot[0], seatRoot[1], 0, k2, sp);
    };
    const kr = L([-6 + Math.sin(f * 0.7) * 0.8, 67, DESK.top + 3]);
    const kl = L([18 + Math.sin(f * 0.6 + 1) * 0.8, 67, DESK.top + 3]);
    // upper arms hang close to the body; forearms reach forward (foreshortened) to the keys
    const reach = (side: "R" | "L", upper: number, t: [number, number]) => {
      const sh = shoulderAt(-0.18, side);
      const fu = 0.9;
      const ex = sh[0] - Math.sin((upper * Math.PI) / 180) * 140 * fu, ey = sh[1] + Math.cos((upper * Math.PI) / 180) * 140 * fu;
      const vx = t[0] - ex, vy = t[1] - ey;
      const ff = Math.hypot(vx, vy) / 120;
      const a2 = (Math.atan2(vy, vx) * 180) / Math.PI - 90 - upper;
      return { a: [upper, a2] as [number, number], fore: [fu, ff] as [number, number] };
    };
    const rR = reach("R", 14, kr), rL = reach("L", -14, kl);
    const p: Pose = {
      yaw: -0.18, spine: sp, head: 7 + Math.sin(f / 23) * 0.8, headYaw: -0.38, nod: 6,
      armR: [rR.a[0], rR.a[1], 0], armL: [rL.a[0], rL.a[1], 0],
      foreR: rR.fore, foreL: rL.fore,
      handR: typeHand(0, 1), handL: typeHand(1.7, -1),
      handAbsR: -8 + Math.sin(f * 1.3) * 3, handAbsL: 8 + Math.sin(f * 1.1 + 2) * 3,
      legR: [6, -4, 0], legL: [-6, 4, 0], foreLegR: [0.3, 0.92], foreLegL: [0.3, 0.92],
    };
    return p;
  })();

  const id = "ofc";
  const deskBackY = P(0, DESK.v1, DESK.top)[1];
  const vib = ring ? Math.sin(f * 2.6) * 2.4 : 0;
  const phoneNode = <Phone id={`${id}-ph`} on={phoneOn} time="6:00" ampm="AM" ringing={ring} f={f} />;

  const char1 = (
    <g transform={`translate(${rootP[0]} ${rootP[1]}) rotate(${rr}) scale(${sc})`}>
      <Commuter id={`${id}-c1`} hideEar={-1} pose={pose1} e={expr} f={f} breath={1} light={1} rim="#ffcf9a" glow={phoneOn * 0.7} glowColor="#d5e4ff" mess={0.3} hairLag={recoil * 6} />
    </g>
  );
  const charSeat = (only: "body" | "arms" | "legs") => (
    <g transform={`translate(${seatRoot[0]} ${seatRoot[1]}) scale(${k2})`}>
      <Commuter id={`${id}-c2${only}`} only={only} pose={pose2} e={expr} f={f} breath={0.8} crease={1} mess={1} light={1} rim={mixC("#ffd7a0", "#ffc08a", dawn)} glow={0.3} glowColor="#d8e6ff" />
    </g>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1428", overflow: "hidden" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id={`${id}-grade`} x="-600" y="-600" width="2300" height="3200" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={gradeM} />
          </filter>
          <filter id={`${id}-whip`} x="-5%" y="-20%" width="110%" height="140%">
            <feGaussianBlur stdDeviation={`0 ${blurY.toFixed(1)}`} />
          </filter>
          <radialGradient id={`${id}-lamp`}>
            <stop offset="0" stopColor="#ffc979" stopOpacity={0.9} />
            <stop offset="0.5" stopColor="#ffb054" stopOpacity={0.35} />
            <stop offset="1" stopColor="#ffb054" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-cool`}>
            <stop offset="0" stopColor="#d6e6ff" stopOpacity={0.95} />
            <stop offset="0.45" stopColor="#9fc0ff" stopOpacity={0.35} />
            <stop offset="1" stopColor="#8fb3ff" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-vig`} cx={0.5} cy={0.46} r={0.78}>
            <stop offset="0.58" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.55} />
          </radialGradient>
          <linearGradient id={`${id}-floorfade`} x1={0} x2={0} y1={0} y2={1}>
            <stop offset="0" stopColor="#05080f" stopOpacity={0} />
            <stop offset="1" stopColor="#05080f" stopOpacity={0.55} />
          </linearGradient>
        </defs>
        <g filter={blurY > 0.5 ? `url(#${id}-whip)` : undefined}>
          <g transform={`translate(${tp[0]} ${tp[1]}) scale(${Z}) translate(${-tp[0]} ${-tp[1]})`}>
            <Room P={P} dawn={dawn} f={f} id={`${id}-room`} viewShift={[(cam.u ?? 0) * 1.4, 0]} near={near} grade={`${id}-grade`} />
            <g filter={`url(#${id}-grade)`}>
            {!shot2 && (
              <g>
                <Chair P={P} u={62} v={132} rot={28} part="base" />
                <Chair P={P} u={62} v={132} rot={28} part="back" />
                <Desk P={P} id={`${id}-d`} shake={deskShake} part="back" />
                {/* items on the desk show above its edge (the camera is below the top) */}
                <Laptop P={P} u={-30} v={40} rot={-120} dh={deskShake} screen={0.3} id={`${id}-lt`} f={f} part="lid" />
                <Lamp P={P} u={64} v={52} dh={deskShake} sway={deskShake * 6} />
                {sprite(P, [34, 20, DESK.top + Math.max(0, deskShake) * 1.6], 0.2, <Mug id={`${id}-mug`} f={f} steam={0} />, "mug")}
                <Desk P={P} id={`${id}-d`} shake={deskShake} part="top" below />
                {/* under the desk */}
                {sprite(P, [-50, 46, 0], 0.27, <Pillow id={`${id}-pil`} dent={1} />, "pil")}
                {sprite(P, [-74, 52, 0], 0.21, <Helmet id={`${id}-hel`} />, "hel", "scale(-1 1)")}
                {sprite(P, [70, 56, 0], 0.22, <Backpack id={`${id}-bp`} slump={1} />, "bp")}
                {sprite(P, [PHONE_AT[0], PHONE_AT[1], 8.6 + (ring ? Math.abs(vib) * 0.25 : 0)], 0.082, phoneNode, "ph", `rotate(${-5 + vib})`)}
                {char1}
                <Desk P={P} id={`${id}-d`} shake={deskShake} part="front" />
                {sprite(P, [96, -30, 0], 0.27, <Shoes id={`${id}-sh`} />, "sh")}
              </g>
            )}
            {shot2 && (
              <g>
                <clipPath id={`${id}-above`}>
                  <rect x={-500} y={-1000} width={2080} height={deskBackY + 1000 + 2} />
                </clipPath>
                <Chair P={P} u={8} v={108} rot={-10} part="base" />
                {sprite(P, [-50, 46, 0], 0.27, <Pillow id={`${id}-pil`} dent={1} />, "pil")}
                {sprite(P, [-74, 52, 0], 0.21, <Helmet id={`${id}-hel`} />, "hel", "scale(-1 1)")}
                {charSeat("legs")}
                {sprite(P, [70, 56, 0], 0.22, <Backpack id={`${id}-bp`} slump={1} />, "bp")}
                {sprite(P, [PHONE_AT[0], PHONE_AT[1], 8.6], 0.082, <Phone id={`${id}-ph2`} on={0} />, "ph")}
                <Desk P={P} id={`${id}-d`} shake={0} part="back" />
                <Chair P={P} u={8} v={108} rot={-10} part="back" />
                <g clipPath={`url(#${id}-above)`}>{charSeat("body")}</g>
                <Desk P={P} id={`${id}-d`} shake={0} part="top" />
                <Laptop P={P} u={-38} v={42} rot={-112} dh={0} screen={1} id={`${id}-lt`} f={f} part="base" />
                <Laptop P={P} u={-38} v={42} rot={-112} dh={0} screen={1} id={`${id}-lt`} f={f} part="lid" />
                <Keyboard P={P} u={6} v={58} f={f} />
                {charSeat("arms")}
                <Lamp P={P} u={66} v={50} dh={0} sway={0} />
                {sprite(P, [40, 22, DESK.top], 0.2, <Mug id={`${id}-mug`} f={f} steam={1} />, "mug")}
                <Desk P={P} id={`${id}-d`} shake={0} part="front" />
                {sprite(P, [96, -30, 0], 0.27, <Shoes id={`${id}-sh`} />, "sh")}
              </g>
            )}
            </g>
            {(() => {
              const l = P(54, 48, DESK.top + 3);
              return <ellipse cx={l[0]} cy={l[1]} rx={420} ry={300} fill={`url(#${id}-lamp)`} style={{ mixBlendMode: "screen" }} opacity={0.75} />;
            })()}
            {phoneOn > 0 && (() => {
              const l = P(PHONE_AT[0] + 6, PHONE_AT[1] + 8, 14);
              return <ellipse cx={l[0]} cy={l[1]} rx={360} ry={260} fill={`url(#${id}-cool)`} style={{ mixBlendMode: "screen" }} opacity={phoneOn * (0.7 + (ring ? 0.2 * Math.sin(f * 0.9) : 0))} />;
            })()}
            {shot2 && (() => {
              const l = P(-30, 50, DESK.top + 22);
              return <ellipse cx={l[0]} cy={l[1]} rx={330} ry={260} fill={`url(#${id}-cool)`} style={{ mixBlendMode: "screen" }} opacity={0.4} />;
            })()}
          </g>
        </g>
        <rect y={1300} width={1080} height={620} fill={`url(#${id}-floorfade)`} />
        <rect width={1080} height={1920} fill={`url(#${id}-vig)`} />
      </svg>
    </AbsoluteFill>
  );
};
