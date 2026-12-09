import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { Bed, BedroomBack, Rug } from "./CharBedroom";
import { AlarmCloseUp, PhoneBack } from "./CharAlarmPhone";
import { mixC } from "./CharKtm";
import { Cam, projector } from "./CharOfficeSet";
import { Commuter, Pose, shoulderAt } from "./RigCommuter";
import { blinkAt, EX, exprAt, lerp } from "./RigFace";
import { HandPose } from "./RigHand";
import { clamp, ease } from "./theme";

// Scene B: "सबैलाई एउटै time मा बाटोमा निकाल्ने अनि solution चाहिँ घरबाट अलि छिटो निस्किनुस् रे!"
// Before dawn he sits on the edge of his bed with the alarm screen; at each step the wheel rolls half
// an hour earlier (8:00 → 7:30 → 7:00 → 6:30) and his face sinks: neutral → sigh → frown → gritted.
// On "घरबाट" (`look`) the insert drops away, the phone sinks to his lap and he turns, slowly, to stare
// straight down the lens (half-lidded, one brow up, flat mouth) while the camera pushes in. Ends on it.

const U = 0.23;
const ROOT: [number, number, number] = [-7, 12, 61];

export const AlarmScene: React.FC<{ steps: [number, number, number, number]; look: number }> = ({ steps, look }) => {
  const f = useCurrentFrame();
  const id = "alm";
  const [s0, s1, s2, s3] = steps;

  // ---------- camera ----------
  const pre = interpolate(f, [0, look], [0, 1], clamp);
  const push = interpolate(f, [look + 2, look + 50], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.25, 1) });
  const cam: Cam = {
    F: 1728,
    d: lerp(lerp(186, 176, pre), 76, push),
    h: lerp(110, 129, push),
    u: lerp(lerp(-5, -2, pre), ROOT[0] - 0.6, push) + Math.sin(f / 37) * 0.6,
    pitch: 0,
    cx: 540,
    cy: lerp(560, 815, push) + Math.sin(f / 29) * 2,
  };
  const P = projector(cam);
  const eye: [number, number, number] = [cam.u ?? 0, -cam.d, cam.h];
  const dawn = interpolate(f, [0, 150], [0.26, 0.42], clamp);

  // ---------- wheel + thumb ----------
  const roll = (s: number) => spring({ frame: f - (s - 6), fps: 30, config: { damping: 15, stiffness: 170, mass: 0.8 } });
  const settle0 = spring({ frame: f + 3, fps: 30, config: { damping: 14, stiffness: 160 } });
  const c = 4.55 - 0.55 * settle0 - roll(s1) - roll(s2) - roll(s3);
  const dragFor = (s: number) => {
    const down = interpolate(f, [s - 7, s + 1], [0, 1], { ...clamp, easing: ease.inOut });
    const back = interpolate(f, [s + 4, s + 13], [0, 1], { ...clamp, easing: ease.inOut });
    return { d: down * (1 - back), l: interpolate(f, [s + 1, s + 4, s + 11, s + 15], [0, 1, 1, 0], clamp) };
  };
  const dr = [dragFor(s1), dragFor(s2), dragFor(s3)];
  const first = interpolate(f, [s0 - 4, s0 + 4], [0.45, 0], { ...clamp, easing: ease.out });
  const drag = Math.max(first, ...dr.map((x) => x.d));
  const lift = Math.max(...dr.map((x) => x.l));
  const tick = (s: number) => interpolate(f, [s, s + 2, s + 10], [0, 1, 0], clamp);
  const flash = Math.max(tick(s0 + 2), tick(s1 + 1), tick(s2 + 1), tick(s3 + 1));

  // ---------- the insert ----------
  const insIn = interpolate(f, [s0, s0 + 7], [0, 1], { ...clamp, easing: ease.out });
  const insOut = interpolate(f, [look - 1, look + 10], [0, 1], { ...clamp, easing: ease.in });

  // ---------- performance ----------
  const bump = (s: number, a: number) => interpolate(f, [s - 3, s + 1, s + 9], [0, a, 0], { ...clamp, easing: ease.inOut });
  const turn = interpolate(f, [look + 3, look + 24], [0, 1], { ...clamp, easing: ease.inOut });
  const lower = interpolate(f, [look, look + 15], [0, 1], { ...clamp, easing: ease.inOut });
  const sighCurve = interpolate(f, [s1 - 7, s1, s1 + 14, s1 + 24], [0, 5, -5, -2.5], clamp);
  const tense = interpolate(f, [s3 - 2, s3 + 5], [0, 1], { ...clamp, easing: ease.out }) * (1 - turn * 0.8);
  const shoulderUp = sighCurve * (1 - interpolate(f, [s2, s2 + 8], [0, 1], clamp)) + tense * 6 + Math.sin(f * 2.1) * 0.5 * tense;
  const nodBase = interpolate(f, [0, s1, s1 + 8, s2, s2 + 6, s3, s3 + 5], [24, 24, 29, 29, 23, 23, 21], clamp);
  const nod = lerp(nodBase + bump(s1, 3) + bump(s2, 2.5) + bump(s3, 3.5), -1.5, turn);
  const tilt = lerp(interpolate(f, [0, s1, s1 + 8, s2, s2 + 6, s3, s3 + 5], [3, 3, -4, -4, 1.5, 1.5, -1], clamp), 3, turn);
  const headYaw = lerp(-0.22, 0, turn) + Math.sin(f / 23) * 0.008;
  const yaw = lerp(-0.16, -0.07, turn);

  // expressions
  const E0 = { ...EX.neutral, lid: 0.8, gy: 0.62, tired: 0.6, mcL: 0.4, mcR: 0.3 };
  let e = exprAt(f, [
    [0, E0],
    [s1 - 2, EX.sigh, 8],
    [s2 - 1, { ...EX.frown, gy: 0.62 }, 6],
    [s3 - 1, { ...EX.gritted, gy: 0.6 }, 5],
    [look + 9, { ...EX.unimpressed, bL: 1.2, bR: -0.45, kR: -0.3 }, 12],
    [look + 40, { ...EX.unimpressed, bL: 1.6, bR: -0.5, kR: -0.35, lidL: 1.14, mcL: 0.9 }, 10],
  ]);
  const slow = interpolate(f, [look + 34, look + 38, look + 40, look + 46], [1, 0.08, 0.08, 1], clamp);
  const blink = blinkAt(f, 23, 0, (s) => s > look + 4 || Math.abs(s - s1) < 6);
  e = { ...e, lid: e.lid * Math.min(blink, slow) };

  // ---------- arms ----------
  const reach = (side: "R" | "L", upper: number, fu: number, t: [number, number]) => {
    const sh = shoulderAt(yaw, side);
    const sy = sh[1] - shoulderUp;
    const ex = sh[0] - Math.sin((upper * Math.PI) / 180) * 140 * fu, ey = sy + Math.cos((upper * Math.PI) / 180) * 140 * fu;
    const vx = t[0] - ex, vy = t[1] - ey;
    const ff = Math.min(1, Math.hypot(vx, vy) / 120);
    const a2 = (Math.atan2(vy, vx) * 180) / Math.PI - 90 - upper;
    return { a: [upper, a2] as [number, number], fore: [fu, ff] as [number, number] };
  };
  // the phone: chest height while he works the alarm, then down onto his lap
  const lift3 = tense * 8;
  const ph: [number, number] = [lerp(12, 2, lower), lerp(-178 - lift3 + bump(s1, 2) - bump(s3, 3), 14, lower)];
  const phTilt = lerp(-7, -14, lower);
  const phSquash = lerp(0.78, 0.42, lower);
  const wristL: [number, number] = [ph[0] + 21, ph[1] + 9 * phSquash];
  const armL = reach("L", lerp(-18, -8, lower), 0.86, wristL);
  const wristR: [number, number] = [-80, 40];
  const armR = reach("R", 9, 1, wristR);
  const grip = 0.25 + tense * 0.55;
  const handR: HandPose = { view: "back", curl: [0.3 + grip, 0.36 + grip, 0.42 + grip, 0.48 + grip], spread: 2.5, thumb: 8, thumbCurl: 0.3 + grip * 0.4, side: 1, squash: 0.85 };
  const handL: HandPose = { view: "back", curl: [0.5, 0.56, 0.6, 0.66], spread: 1.5, thumb: 0, side: -1, hideThumb: true };

  const pose: Pose = {
    yaw,
    spine: lerp(-1.5, 0, turn),
    head: tilt,
    headYaw,
    nod,
    armR: [armR.a[0], armR.a[1], 0],
    armL: [armL.a[0], armL.a[1], 0],
    foreR: armR.fore,
    foreL: armL.fore,
    handR,
    handL,
    handAbsR: 34,
    handAbsL: 90 + phTilt,
    // knees angled toward screen-left (the body is turned that way): a readable seated lap
    legR: [46, -50, -20],
    legL: [36, -38, 10],
    foreLegR: [0.64, 1],
    foreLegL: [0.58, 1],
    shoulderUp,
  };
  const hairLag = (turn - interpolate(f - 2, [look + 3, look + 24], [0, 1], { ...clamp, easing: ease.inOut })) * -40;
  const glow = lerp(0.24, 0.05, lower) * (0.92 + flash * 0.15);

  // ---------- character placement ----------
  const [rx, ry, rk] = P(ROOT[0], ROOT[1], ROOT[2]);
  const sc = rk * U;
  const legS = (cam.d + ROOT[1]) / (cam.d + ROOT[1] - 34);
  const common = { id: `${id}-c`, pose, e, f, mess: 0.22, crease: 0, light: 1, rim: "#ffd3c6", glow, glowColor: "#cfe0ff", hairLag, shoes: false };
  const ch = (
    <g transform={`translate(${rx.toFixed(1)} ${ry.toFixed(1)}) scale(${sc.toFixed(4)})`}>
      <g transform={`scale(${legS.toFixed(3)})`}>
        <Commuter {...common} only="legs" />
      </g>
      <Commuter {...common} only="body" />
      <g transform={`rotate(${pose.spine}) translate(${ph[0]} ${ph[1]}) rotate(${phTilt}) scale(1 ${phSquash / 0.78})`}>
        <g transform="scale(1.14 0.89)">
          <PhoneBack id={`${id}-pb`} />
        </g>
      </g>
      <Commuter {...common} only="arms" />
    </g>
  );
  // screen light spilling round the phone onto his chest and chin
  const phW = (() => {
    const r = (pose.spine * Math.PI) / 180;
    const x = ph[0] * Math.cos(r) - ph[1] * Math.sin(r), y = ph[0] * Math.sin(r) + ph[1] * Math.cos(r);
    return [rx + x * sc, ry + y * sc] as [number, number];
  })();

  // ---------- grade + depth ----------
  const tint = mixC("#6d7fb8", "#b9a6c4", dawn);
  const tc = [1, 3, 5].map((i) => parseInt(tint.slice(i, i + 2), 16) / 255);
  const mat = (a: number) => `${1 - a + a * tc[0]} 0 0 0 0  0 ${1 - a + a * tc[1]} 0 0 0  0 0 ${1 - a + a * tc[2]} 0 0  0 0 0 1 0`;
  const bgBlur = 1.4 + push * 4;
  const bedBlur = 0.6 + push * 3;

  // insert card geometry
  const CX = 540, CY = 1255, CW = 790, CH = 560;
  const insY = (1 - insIn) * 40 + insOut * 760;
  const insS = 1.03 - insIn * 0.03;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1428", overflow: "hidden" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id={`${id}-gradeR`} x="-600" y="-600" width="2300" height="3200" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={mat(0.62)} />
          </filter>
          <filter id={`${id}-gradeC`} x="-600" y="-600" width="2300" height="3200" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={mat(0.3)} />
          </filter>
          <filter id={`${id}-bg`} x="-600" y="-600" width="2300" height="3200" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation={bgBlur} />
          </filter>
          <filter id={`${id}-bed`} x="-600" y="-600" width="2300" height="3200" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation={bedBlur} />
          </filter>
          <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="160%">
            <feGaussianBlur stdDeviation={22} />
          </filter>
          <filter id={`${id}-cardbg`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={18} />
          </filter>
          <radialGradient id={`${id}-cool`}>
            <stop offset="0" stopColor="#bcd2ff" stopOpacity={0.55} />
            <stop offset="0.45" stopColor="#7f9fe8" stopOpacity={0.18} />
            <stop offset="1" stopColor="#7f9fe8" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-warm`}>
            <stop offset="0" stopColor="#ffb35c" stopOpacity={0.35} />
            <stop offset="1" stopColor="#ffb35c" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`${id}-win`} x1={1} x2={0} y1={0} y2={0.6}>
            <stop offset="0" stopColor={mixC("#9fb2e6", "#ffcdb8", dawn)} stopOpacity={0.2} />
            <stop offset="0.6" stopColor={mixC("#9fb2e6", "#ffcdb8", dawn)} stopOpacity={0.06} />
            <stop offset="1" stopColor="#000" stopOpacity={0} />
          </linearGradient>
          <radialGradient id={`${id}-vig`} cx={0.5} cy={0.45} r={0.75}>
            <stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#02040a" stopOpacity={0.7} />
          </radialGradient>
          <linearGradient id={`${id}-low`} x1={0} x2={0} y1={0} y2={1}>
            <stop offset="0" stopColor="#060a16" stopOpacity={0} />
            <stop offset="1" stopColor="#060a16" stopOpacity={0.8} />
          </linearGradient>
          <linearGradient id={`${id}-cardfill`} x1={0} x2={0} y1={0} y2={1}>
            <stop offset="0" stopColor="#1c2238" />
            <stop offset="1" stopColor="#11162a" />
          </linearGradient>
          <linearGradient id={`${id}-cardedge`} x1={0} x2={1} y1={0} y2={1}>
            <stop offset="0" stopColor="#ffffff" stopOpacity={0.4} />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity={0.08} />
            <stop offset="1" stopColor={mixC("#E8B954", "#ffffff", 0.3)} stopOpacity={0.35} />
          </linearGradient>
          <clipPath id={`${id}-card`}>
            <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={40} />
          </clipPath>
        </defs>

        {/* room */}
        <g filter={`url(#${id}-bg)`}>
          <BedroomBack P={P} eye={eye} dawn={dawn} f={f} id={`${id}-room`} lamp={1} grade={`${id}-gradeR`} />
        </g>
        <g filter={`url(#${id}-bed)`}>
          <g filter={`url(#${id}-gradeR)`}>
            <Bed P={P} eye={eye} id={`${id}-bed`} dent={[ROOT[0], ROOT[1] + 2]} />
            <Rug P={P} near={eye[1] + 22} />
          </g>
        </g>
        {/* him */}
        <g filter={`url(#${id}-gradeC)`}>{ch}</g>

        {/* light: window wash from the right, the lamp from the left, the phone on his face */}
        <rect width={1080} height={1920} fill={`url(#${id}-win)`} style={{ mixBlendMode: "screen" }} />
        {(() => {
          const l = P(-104, 189, 80);
          return <ellipse cx={l[0]} cy={l[1]} rx={l[2] * 120} ry={l[2] * 110} fill={`url(#${id}-warm)`} style={{ mixBlendMode: "screen" }} />;
        })()}
        <ellipse cx={phW[0]} cy={phW[1] - 20 * sc} rx={150 * sc} ry={130 * sc} fill={`url(#${id}-cool)`} style={{ mixBlendMode: "screen" }} opacity={glow * 0.9} />

        <rect y={1380} width={1080} height={540} fill={`url(#${id}-low)`} opacity={1 - push} />
        <rect width={1080} height={1920} fill={`url(#${id}-vig)`} />

        {/* POV insert: his thumb on the alarm wheel */}
        {insOut < 1 && (
          <g transform={`translate(${CX} ${CY + insY}) rotate(${insOut * 4}) scale(${insS})`} opacity={1 - insOut * 0.6}>
            <rect x={-CW / 2 + 20} y={-CH / 2 + 40} width={CW - 40} height={CH} rx={40} fill="#000" opacity={0.55} filter={`url(#${id}-shadow)`} />
            <g clipPath={`url(#${id}-card)`}>
              <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} fill={`url(#${id}-cardfill)`} />
              {/* out-of-focus lap and bedsheet behind the phone */}
              <g filter={`url(#${id}-cardbg)`}>
                <ellipse cx={-120} cy={260} rx={420} ry={190} fill="#3d4049" />
                <ellipse cx={260} cy={300} rx={300} ry={160} fill="#2f323b" />
                <ellipse cx={330} cy={-200} rx={260} ry={140} fill="#7d6f86" opacity={0.6} />
                <ellipse cx={-320} cy={-230} rx={220} ry={120} fill="#a8c4e2" opacity={0.35} />
              </g>
              <ellipse cx={0} cy={-40} rx={330} ry={300} fill={`url(#${id}-cool)`} style={{ mixBlendMode: "screen" }} opacity={0.8} />
              <g transform={`translate(${6 + Math.sin(f / 17) * 2 + flash * 1.5} ${70 + Math.sin(f / 21) * 2}) rotate(${-5 + Math.sin(f / 31) * 0.6}) scale(3.4)`}>
                <AlarmCloseUp id={`${id}-cu`} c={c} drag={drag} lift={lift} flash={flash} f={f} />
              </g>
            </g>
            <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={40} fill="none" stroke={`url(#${id}-cardedge)`} strokeWidth={2.4} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
