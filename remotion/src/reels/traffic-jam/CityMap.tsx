// Traffic-jam reel: the explanatory city / chowk animation.
// CityScene  — "अब एकपटक सोच्नुस् त…" overview of a Kathmandu-inspired city, a magnifier dive into
//              one chowk, the week calendar, then five groups joining the same roads at the same
//              time until the chowk locks up; then the clock spins to dusk and the same happens
//              outward ("same story").
// SolutionScene — the same chowk with a staggered timetable (illustration), a same-vs-different
//              timing split with load curves, and the flexible-hours road.
// Illustration only: no real places, no measured data.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { deg, lerpCam, type Cam } from "./CityProj";
import { simulate, type Snap } from "./CitySim";
import {
  armCues, eveningJam, eveningScenario, morningJam, morningScenario, sameTimeScenario, solutionScenario,
} from "./CityScenarios";
import { congColor, Stage } from "./CityStage";
import {
  AnalogClock, glass, GROUPS, GroupWindow, LoadCurve, loadSame, loadSpread, Pill, RoadChip, tickSec, WeekCalendar,
  type GroupInfo,
} from "./CityUI";
import { ARM_GROUP, armOf, armPt, LANE_OFF, type GroupKey } from "./CityWorld";
import { makeProj } from "./CityProj";
import { C, clamp, ease, F, ramp } from "./theme";

export type CityCues = {
  sat: number; sun: number; bida: number; mon: number; nine: number; govt: number; school: number; parents: number;
  priv: number; it: number; uhi: number; hatar: number; evening: number; sameStory: number; end: number;
};
export type SolutionCues = { schedule: [number, number, number, number]; split: number; flex: number; end: number };

// ---------------- cameras ----------------
export const CHOWK_CAM: Cam = { tx: 0, ty: -20, yaw: 0, pitch: deg(38), dist: 2600, zoom: 1.55, sx: 540, sy: 1080 };
const OVERVIEW_CAM: Cam = { tx: 0, ty: -80, yaw: deg(-17), pitch: deg(31), dist: 6400, zoom: 0.34, sx: 540, sy: 1330 };

const groupOfArm = (a: number): GroupInfo => GROUPS[ARM_GROUP[a]];

// window slots (top-left corner) and chip docks for each group
const WIN_W = 372;
const SLOT = { UL: [30, 664], UR: [678, 664] } as const;
type WinPlan = { g: GroupKey; slot: keyof typeof SLOT; dock: [number, number] };
const PLAN: WinPlan[] = [
  { g: "govt", slot: "UL", dock: [404, 664] },
  { g: "school", slot: "UR", dock: [790, 1440] },
  { g: "parents", slot: "UL", dock: [26, 1440] },
  { g: "private", slot: "UR", dock: [26, 1126] },
  { g: "it", slot: "UL", dock: [790, 1126] },
];

const Scrim: React.FC<{ o: number }> = ({ o }) =>
  o > 0.01 ? (
    <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 45%, rgba(6,11,24,0) 40%, rgba(6,11,24,0.7) 100%)", opacity: o }} />
  ) : null;

// =====================================================================================
export const CityScene: React.FC<{ cues: CityCues }> = ({ cues }) => {
  const f = useCurrentFrame();
  const c = cues;
  const am = simulate(morningScenario(c));
  const pm = simulate(eveningScenario(c));
  const cuesByArm = armCues(c);

  // ---- camera: overview -> magnifier dive -> slow drift over the chowk -> dusk pull-back ----
  const dive = ramp(f, 34, 82, ease.inOut);
  const ovDrift = { ...OVERVIEW_CAM, yaw: OVERVIEW_CAM.yaw + deg(6) * ramp(f, 0, 60, ease.inOut) };
  const drift = ramp(f, 80, c.evening, (t) => t);
  // a small nudge toward each road as its group joins
  let nx = 0, ny = 0;
  cuesByArm.forEach((cu, a) => {
    const k = interpolate(f, [cu, cu + 18, cu + 60], [0, 1, 0.35], clamp);
    const p = armPt(a, 60);
    nx += p[0] * k * 0.35;
    ny += p[1] * k * 0.35;
  });
  const eve = ramp(f, c.evening, c.evening + 34, ease.inOut);
  const chowk: Cam = {
    ...CHOWK_CAM,
    tx: nx, ty: CHOWK_CAM.ty + ny + 10 * drift,
    yaw: deg(-4 + 7 * drift - 3 * eve),
    pitch: deg(38 + 1.5 * drift + 5 * eve),
    zoom: CHOWK_CAM.zoom * (0.97 + 0.08 * drift - 0.09 * eve),
    sy: CHOWK_CAM.sy + 30 * eve,
  };
  const cam = dive >= 1 ? chowk : lerpCam(ovDrift, chowk, dive);

  // ---- state ----
  const J = morningJam(c, f);
  const dusk = ramp(f, c.evening + 4, c.evening + 30, ease.inOut);
  const swap = ramp(f, c.evening + 6, c.evening + 22, ease.inOut);
  const lapse = interpolate(f, [c.evening, c.evening + 10, c.evening + 20, c.evening + 30], [0, 1, 1, 0], clamp);
  const amSnap: Snap | null = am[Math.min(am.length - 1, f)] ?? null;
  const pmIdx = f - c.evening;
  const pmSnap: Snap | null = pmIdx >= 0 ? pm[Math.min(pm.length - 1, pmIdx)] : null;
  const ovl = ramp(f, c.govt - 12, c.govt + 10);
  const cong = cuesByArm.map((cu) => Math.min(1, 0.08 + 0.78 * J + 0.22 * ramp(f, cu, cu + 40)));
  const EJ = eveningJam(c, f);
  const congOut = [0, 1, 2, 3, 4].map(() => Math.min(1, 0.1 + 0.9 * EJ));
  const growR = interpolate(f, [2, 44], [0, 2900], { ...clamp, easing: ease.out });
  const roadsIn = ramp(f, 0, 14);
  const horns = ramp(f, c.uhi - 8, c.uhi + 6) * (1 - ramp(f, c.evening, c.evening + 8)) + ramp(f, c.sameStory - 10, c.sameStory) * 0.8;

  const stageProps = {
    frame: f, dusk, growR, roadsIn, jam: J,
    snap: swap < 1 ? amSnap : pmSnap,
    vehAlpha: swap < 1 ? 1 - swap : 1,
    extra: swap > 0 && swap < 1 && pmSnap ? { snap: pmSnap, alpha: swap } : null,
    overlay: ovl,
    cong: swap < 0.5 ? cong.map((x) => x * (1 - swap * 2)) : congOut.map((x) => x * 0.82 * ramp(swap, 0.5, 1)),
    congOut: swap > 0.2 ? congOut : undefined,
    horns,
    haze: interpolate(dive, [0, 1], [1.25, 0.95]),
    laneFlow: lapse,
  };

  // ---- reveal from navy ----
  const reveal = interpolate(f, [0, 16], [0, 1500], { ...clamp, easing: ease.out });
  const fadeIn = ramp(f, 0, 10);

  // ---- magnifier lens ----
  const lensIn = ramp(f, 10, 36, ease.out);
  const lensK = ramp(f, 36, 80, ease.inOut);
  const P0 = makeProj(cam);
  const jc = P0.p(0, 0);
  const lx = interpolate(lensIn, [0, 1], [1000, jc[0]]) + (jc[0] - interpolate(lensIn, [0, 1], [1000, jc[0]])) * lensK;
  const ly = interpolate(lensIn, [0, 1], [1820, jc[1]]) + (jc[1] - interpolate(lensIn, [0, 1], [1820, jc[1]])) * lensK;
  const lensR = interpolate(lensK, [0, 1], [168, 1500], { ...clamp, easing: (t) => t * t });
  const lensMag = interpolate(lensK, [0, 1], [3.1, 1]);
  const lensOn = f >= 10 && f < 80;
  const lensCam: Cam = { ...cam, tx: 0, ty: 0, zoom: cam.zoom * lensMag, sx: lx, sy: ly };
  const lensRim = lensIn * (1 - ramp(f, 58, 76));

  // ---- clock ----
  // the hands keep running the whole time (no exact time is shown as a claim): a loose
  // "morning" drift, a sweep forward at `evening`, then a loose "evening" drift
  const RUN = 0.2; // clock minutes per frame
  // Monday morning: the hands sweep to 9:00 (government offices open at 9, see the post notes)
  const monJump = 9 * 60 - (7 * 60 + 55 + RUN * (c.nine + 2));
  const monK = ramp(f, c.nine - 14, c.nine + 2, ease.inOut);
  const eveJump = 16 * 60 + 40 - (7 * 60 + 55 + RUN * (c.evening + 26) + monJump);
  const clockMin = 7 * 60 + 55 + RUN * f + monJump * monK + eveJump * ramp(f, c.evening + 2, c.evening + 26, ease.inOut);
  const sec = f < c.evening ? tickSec(f, 15, 20) : tickSec(f, 15, 20) + 60 * 8 * ramp(f, c.evening + 2, c.evening + 26, ease.inOut);
  const clkIn = ramp(f, 4, 18, ease.snap);
  const clkDock = ramp(f, 44, 70, ease.inOut);
  const clkPop = interpolate(f, [c.evening - 2, c.evening + 8, c.evening + 28, c.evening + 40], [0, 1, 1, 0], { ...clamp, easing: ease.inOut })
    + 0.55 * interpolate(f, [c.nine - 4, c.nine + 4, c.nine + 30, c.nine + 42], [0, 1, 1, 0], { ...clamp, easing: ease.inOut });
  const clkSize = interpolate(clkDock, [0, 1], [360, 176]) * (0.7 + 0.3 * clkIn) * (1 + 0.45 * clkPop);
  const clkX = interpolate(clkDock, [0, 1], [540, 120]) + 30 * clkPop;
  const clkY = interpolate(clkDock, [0, 1], [870, 150]) + 30 * clkPop;
  const clkLabel = clockMin > 12 * 60 ? "बेलुका" : "बिहान";

  // ---- calendar ----
  const calIn = ramp(f, 48, 62, ease.snap);
  const calOut = ramp(f, c.govt - 10, c.govt + 6, ease.inOut);
  const calOn = calIn > 0 && calOut < 1;

  // ---- windows ----
  const winState = (i: number) => {
    const p = PLAN[i];
    const cue = { govt: c.govt, school: c.school, parents: c.parents, private: c.priv, it: c.it }[p.g];
    const next = PLAN.slice(i + 1).find((q) => q.slot === p.slot);
    const nextCue = next ? { govt: c.govt, school: c.school, parents: c.parents, private: c.priv, it: c.it }[next.g] : c.uhi;
    const out = Math.min(nextCue, c.uhi - 2 + (p.g === "it" ? 4 : 0));
    return { p, cue, out, inT: ramp(f, cue - 2, cue + 12, ease.snap), dockT: ramp(f, out - 2, out + 14, ease.inOut) };
  };
  const winEls: React.ReactNode[] = [];
  const chipEls: React.ReactNode[] = [];
  const leaders: React.ReactNode[] = [];
  const evChip = ramp(f, c.evening + 4, c.evening + 20);
  PLAN.forEach((_, i) => {
    const s = winState(i);
    const g = GROUPS[s.p.g];
    const a = armOf(s.p.g);
    if (f < s.cue - 2) return;
    const [sx, sy] = SLOT[s.p.slot];
    const roadPt = P0.p(...armPt(a, 300, LANE_OFF[1] + 17));
    if (s.dockT < 1) {
      const sc = interpolate(s.inT, [0, 1], [0.55, 1]) * interpolate(s.dockT, [0, 1], [1, 0.42]);
      const x = interpolate(s.dockT, [0, 1], [sx, s.p.dock[0]]);
      const y = interpolate(s.dockT, [0, 1], [sy, s.p.dock[1]]) + (1 - s.inT) * 60;
      const bob = Math.sin((f - s.cue) * 0.06) * 4 * (1 - s.dockT);
      winEls.push(
        <div key={`w${i}`} style={{
          position: "absolute", left: x, top: y + bob, transform: `scale(${sc})`, transformOrigin: "0 0",
          opacity: Math.min(1, s.inT * 1.4) * (1 - ramp(f, s.out + 8, s.out + 14)),
        }}>
          <GroupWindow g={g} t={f - s.cue} w={WIN_W} />
        </div>,
      );
      // leader line from the window to its road
      const lo = s.inT * (1 - s.dockT);
      if (lo > 0.02) {
        const ax = sx + (s.p.slot === "UL" ? WIN_W - 30 : 30), ay = sy + 230;
        const mxp = (ax + roadPt[0]) / 2, myp = Math.max(ay, roadPt[1]) + 30;
        const len = 900;
        leaders.push(
          <g key={`ld${i}`} opacity={lo}>
            <path d={`M${ax} ${ay} Q${mxp} ${myp} ${roadPt[0]} ${roadPt[1]}`} fill="none" stroke={g.color} strokeWidth={3}
              strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - ramp(f, s.cue + 4, s.cue + 18))} strokeLinecap="round" />
            <circle cx={roadPt[0]} cy={roadPt[1]} r={9 + 5 * Math.sin(f * 0.25)} fill="none" stroke={g.color} strokeWidth={3} opacity={ramp(f, s.cue + 14, s.cue + 20)} />
            <circle cx={roadPt[0]} cy={roadPt[1]} r={6} fill={g.color} opacity={ramp(f, s.cue + 14, s.cue + 20)} />
          </g>,
        );
      }
    }
    if (s.dockT > 0.6) {
      const o = ramp(s.dockT, 0.6, 1);
      chipEls.push(
        <div key={`c${i}`} style={{ position: "absolute", left: s.p.dock[0], top: s.p.dock[1], opacity: o, transform: `scale(${0.9 + 0.1 * o})`, transformOrigin: "0 0" }}>
          <RoadChip g={g} t={f - s.cue} cong={congColor(swap < 0.5 ? cong[a] : congOut[a])} dim={evChip} />
        </div>,
      );
    }
  });

  // ---- tags ----
  const tagIn = ramp(f, c.govt - 4, c.govt + 10);
  const rushIn = ramp(f, c.school, c.school + 12);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink900, overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: fadeIn, clipPath: `circle(${reveal}px at ${jc[0]}px ${jc[1]}px)` }}>
        <Stage cam={cam} {...stageProps} />
      </AbsoluteFill>
      {lensOn ? (
        <>
          <AbsoluteFill style={{ clipPath: `circle(${lensR}px at ${lx}px ${ly}px)`, opacity: Math.min(1, lensIn * 1.5) }}>
            <Stage cam={lensCam} {...stageProps} idp="lens" bounds={[lx - lensR, ly - lensR, lx + lensR, ly + lensR]} haze={0.5} />
          </AbsoluteFill>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: lensRim }}>
            <defs>
              <radialGradient id="lensShine" cx="0.35" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#fff" stopOpacity={0.22} />
                <stop offset="0.5" stopColor="#fff" stopOpacity={0.03} />
                <stop offset="1" stopColor="#fff" stopOpacity={0} />
              </radialGradient>
            </defs>
            <circle cx={lx} cy={ly} r={lensR} fill="url(#lensShine)" />
            <circle cx={lx} cy={ly} r={lensR + 7} fill="none" stroke={C.ink950} strokeOpacity={0.55} strokeWidth={18} />
            <circle cx={lx} cy={ly} r={lensR} fill="none" stroke={C.goldHi} strokeWidth={6} />
            <circle cx={lx} cy={ly} r={lensR - 7} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={2} />
            <line x1={lx + lensR * 0.72} y1={ly + lensR * 0.72} x2={lx + lensR * 1.25} y2={ly + lensR * 1.25} stroke={C.goldDeep} strokeWidth={26} strokeLinecap="round" opacity={1 - lensK} />
          </svg>
        </>
      ) : null}
      <Scrim o={0.55 * calIn * (1 - calOut)} />
      {/* subtle vignette for depth */}
      <AbsoluteFill style={{ background: "radial-gradient(130% 90% at 50% 55%, rgba(0,0,0,0) 55%, rgba(4,8,20,0.45) 100%)", pointerEvents: "none" }} />
      {/* leader lines + windows + chips */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{leaders}</svg>
      {chipEls}
      {winEls}
      {calOn ? (
        <div style={{
          position: "absolute", left: 71, top: 668,
          transform: `translateY(${(1 - calIn) * 80 + calOut * 70}px) scale(${1 - calOut * 0.08})`,
          transformOrigin: "0 0", opacity: calIn * (1 - calOut),
        }}>
          <WeekCalendar f={f} sat={c.sat} sun={c.sun} bida={c.bida} mon={c.mon} />
        </div>
      ) : null}
      {/* clock */}
      <div style={{
        position: "absolute", left: clkX - clkSize / 2, top: clkY - clkSize / 2, width: clkSize, height: clkSize,
        opacity: clkIn, transform: `rotate(${(1 - clkIn) * -10}deg)`,
      }}>
        <AnalogClock minutes={clockMin} sec={sec} size={clkSize} label={clkLabel} glow={clkPop} />
      </div>
      <div style={{ position: "absolute", left: 224, top: 92, opacity: rushIn * (1 - ramp(f, c.evening, c.evening + 8)) + ramp(f, c.evening + 34, c.evening + 44) }}>
        <Pill size={26} color={C.goldHi}>{f < c.evening + 20 ? "बिहान" : "बेलुका"}</Pill>
      </div>
      <div style={{ position: "absolute", left: 226, top: 150, opacity: tagIn }}>
        <Pill size={19} color={C.text} bg="rgba(6,11,24,0.6)">उदाहरणका लागि · Illustration</Pill>
      </div>
      <AbsoluteFill style={{ backgroundColor: C.ink900, opacity: 1 - fadeIn }} />
    </AbsoluteFill>
  );
};

// =====================================================================================
export const SolutionScene: React.FC<{ cues: SolutionCues }> = ({ cues }) => {
  const f = useCurrentFrame();
  const c = cues;
  const sol = simulate(solutionScenario(c));
  const same = simulate(sameTimeScenario(c));
  const snap = sol[Math.min(sol.length - 1, f)];
  const sameSnap = same[Math.min(same.length - 1, f)];
  const [s0, s1, s2, s3] = c.schedule;

  const splitT = ramp(f, c.split - 2, c.split + 16, ease.inOut) * (1 - ramp(f, c.flex - 4, c.flex + 14, ease.inOut));
  const drift = ramp(f, 0, c.end, (t) => t);
  // after `flex` the camera leans toward the IT road
  const lean = ramp(f, c.flex, c.flex + 30, ease.inOut);
  const itP = armPt(armOf("it"), 130);
  const full: Cam = {
    ...CHOWK_CAM, yaw: deg(3 - 6 * drift), zoom: CHOWK_CAM.zoom * (1.02 + 0.05 * drift + 0.06 * lean),
    tx: itP[0] * lean, ty: CHOWK_CAM.ty - 10 + itP[1] * lean,
  };
  const halfCam = (sx: number): Cam => ({ ...CHOWK_CAM, zoom: 1.04, sx, sy: 1010, pitch: deg(41), ty: -30 });
  const rightCam = lerpCam(full, halfCam(810), splitT);
  const leftCam = halfCam(270);

  // per-arm load from the simulation (stays green/orange by design of the timetable)
  const congOf = (s: Snap, a: number, cap: number) => {
    const st = s.inS[a];
    const raw = 0.75 * (st.q / 10 + (st.n > 2 ? Math.max(0, 1 - st.v / 4.4) * 0.6 : 0));
    return Math.min(cap, Math.max(0.05, raw));
  };
  const smooth = (arr: Snap[], a: number, cap: number) => {
    let s = 0, n = 0;
    for (let k = -8; k <= 8; k += 2) {
      const i = Math.max(0, Math.min(arr.length - 1, f + k));
      s += congOf(arr[i], a, cap);
      n++;
    }
    return s / n;
  };
  const cong = [0, 1, 2, 3, 4].map((a) => smooth(sol, a, 0.6));
  const sameJ = interpolate(f, [-10, 90], [0.3, 1], clamp);
  const congSame = [0, 1, 2, 3, 4].map(() => Math.min(1, 0.2 + 0.85 * sameJ));

  const clockMin = interpolate(f, [0, s0, s1, s2, s3, c.split], [8 * 60 + 15, 8 * 60 + 30, 9 * 60, 10 * 60, 10 * 60 + 15, 10 * 60 + 30], clamp);
  const fadeIn = ramp(f, 0, 8);
  const flexT = ramp(f, c.flex + 4, c.flex + 18, ease.snap);

  // schedule card rows
  const ROWS: { t: string; np: string; en: string; arm: number; at: number }[] = [
    { t: "8:30 AM", np: "स्कूल", en: "School", arm: armOf("school"), at: s0 },
    { t: "9:00 AM", np: "सरकारी कार्यालय", en: "Government Office", arm: armOf("govt"), at: s1 },
    { t: "10:00 AM", np: "निजी कार्यालय", en: "Private Office", arm: armOf("private"), at: s2 },
    { t: "Flexible", np: "IT क्षेत्र", en: "IT Sector", arm: armOf("it"), at: s3 },
  ];
  const cardIn = ramp(f, Math.max(0, s0 - 10), s0 + 4, ease.snap);
  const cardOut = ramp(f, c.split - 6, c.split + 8, ease.inOut);
  const highlightArm = (() => {
    let best = -1;
    ROWS.forEach((r, i) => {
      if (f >= r.at && i < 3) best = r.arm;
    });
    return best;
  })();
  const rowGlow = (i: number) => {
    const r = ROWS[i];
    const next = ROWS[i + 1]?.at ?? c.split;
    return ramp(f, r.at, r.at + 8) * (1 - ramp(f, next, next + 8));
  };

  const chipFor = (a: number, i: number, dock: [number, number], badge: string, at: number) => {
    const o = ramp(f, at, at + 10) * (1 - splitT);
    if (o < 0.01) return null;
    const g = groupOfArm(a);
    return (
      <div key={`sc${i}`} style={{ position: "absolute", left: dock[0], top: dock[1], opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
        <RoadChip g={g} t={f} cong={congColor(cong[a])} badge={<div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 16, color: C.goldHi, letterSpacing: 0.5 }}>{badge}</div>} />
      </div>
    );
  };

  const stageCommon = { frame: f, overlay: 1, horns: 0, haze: 0.95 };
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink900, overflow: "hidden" }}>
      {/* right / full view: the staggered timetable */}
      <AbsoluteFill style={{ clipPath: splitT > 0.001 ? `inset(0 0 0 ${540 * splitT}px)` : undefined }}>
        <Stage cam={rightCam} snap={snap} cong={cong} {...stageCommon} highlight={{ arm: highlightArm >= 0 && splitT < 0.5 && f < c.flex ? highlightArm : armOf("it"), amt: f >= c.flex ? flexT : (highlightArm >= 0 ? 0.6 * (1 - splitT) * ramp(f, s0, s0 + 8) : 0), col: f >= c.flex ? GROUPS.it.color : C.goldHi }}
          bounds={splitT > 0.001 ? [540 * splitT, 0, 1080, 1920] : undefined} />
      </AbsoluteFill>
      {/* left: everyone at the same time */}
      {splitT > 0.001 ? (
        <AbsoluteFill style={{ clipPath: `inset(0 ${1080 - 540 * splitT}px 0 0)` }}>
          <div style={{ position: "absolute", left: -540 * (1 - splitT), top: 0, width: 1080, height: 1920 }}>
            <Stage cam={leftCam} snap={sameSnap} cong={congSame} idp="same" {...stageCommon} horns={0.8} jam={1} bounds={[0, 0, 540, 1920]} />
          </div>
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ background: "radial-gradient(130% 90% at 50% 55%, rgba(0,0,0,0) 55%, rgba(4,8,20,0.45) 100%)" }} />
      {/* split furniture */}
      {splitT > 0.001 ? (
        <>
          <div style={{ position: "absolute", left: 540 - 3, top: 0, width: 6, height: 1920, background: `linear-gradient(180deg, rgba(255,226,160,0), ${C.goldHi} 30%, ${C.goldHi} 75%, rgba(255,226,160,0))`, opacity: splitT, boxShadow: `0 0 18px ${C.gold}` }} />
          {[
            { x: 0, en: "Same Timing", np: "एउटै समय", col: C.jam, fn: loadSame },
            { x: 540, en: "Different Timing", np: "फरक–फरक समय", col: C.flow, fn: loadSpread },
          ].map((s, i) => {
            const o = ramp(f, c.split + 6 + i * 6, c.split + 18 + i * 6) * (1 - ramp(f, c.flex - 6, c.flex + 4));
            const rev = ramp(f, c.split + 14 + i * 4, c.split + 54 + i * 4, ease.inOut);
            return (
              <React.Fragment key={s.en}>
                <div style={{ position: "absolute", left: s.x + 20, top: 668, width: 500, textAlign: "center", opacity: o, transform: `translateY(${(1 - o) * -16}px)` }}>
                  <div style={{ ...glass, display: "inline-block", borderRadius: 24, padding: "10px 22px 12px", border: `1.5px solid ${s.col}` }}>
                    <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 38, color: C.cream, lineHeight: 1.05 }}>{s.en}</div>
                    <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 30, color: s.col === C.jam ? "#ff9b94" : "#8fe3b5", lineHeight: 1.1 }}>{s.np}</div>
                  </div>
                </div>
                <div style={{ position: "absolute", left: s.x + 22, top: 1268, width: 496, opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
                  <div style={{ ...glass, borderRadius: 24, padding: "12px 10px 4px" }}>
                    <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 21, color: C.text, marginLeft: 18 }}>चोकमा चाप · <span style={{ fontFamily: F.en, fontWeight: 700, fontSize: 17 }}>load over the morning</span></div>
                    <LoadCurve fn={s.fn} reveal={rev} color={s.col} w={476} h={196} ref0={i === 1 ? loadSame(9) : undefined} showRef={i === 1 ? ramp(f, c.split + 50, c.split + 62) : 0} />
                  </div>
                </div>
              </React.Fragment>
            );
          })}
          <div style={{ position: "absolute", left: 540 + 40, top: 1238, opacity: ramp(f, c.split + 56, c.split + 66) * (1 - ramp(f, c.flex - 6, c.flex + 4)) }}>
            <Pill size={20} color="#bff3d4" bg="rgba(11,40,28,0.8)">peak चाप कम · lower peak</Pill>
          </div>
        </>
      ) : null}
      {/* schedule card */}
      {cardIn > 0 && cardOut < 1 ? (
        <div style={{ position: "absolute", left: 24, top: 656, width: 486, opacity: cardIn * (1 - cardOut), transform: `translateX(${(1 - cardIn) * -40 - cardOut * 60}px)` }}>
          <div style={{ ...glass, borderRadius: 28, padding: "16px 18px 14px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 30, color: C.cream }}>सम्भावित समयतालिका</div>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 17, color: C.ink950, background: C.goldHi, borderRadius: 999, padding: "1px 10px 3px" }}>उदाहरण मात्र</div>
            </div>
            {ROWS.map((r, i) => {
              const o = ramp(f, r.at - 2, r.at + 10, ease.snap);
              const gl = rowGlow(i);
              return (
                <div key={r.t} style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "7px 8px", borderRadius: 16, marginTop: 4,
                  background: `rgba(232,185,84,${0.04 + gl * 0.16})`, opacity: o, transform: `translateX(${(1 - o) * 30}px)`,
                }}>
                  <div style={{
                    minWidth: 118, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 21, color: C.ink950,
                    background: i === 3 ? GROUPS.it.color : C.gold, borderRadius: 12, padding: "4px 8px",
                  }}>{r.t}</div>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 26, color: C.cream, lineHeight: 1.05 }}>{r.np}</div>
                    <div style={{ fontFamily: F.en, fontWeight: 700, fontSize: 15, color: C.textDim, letterSpacing: 0.6 }}>{r.en}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
      {/* road chips with their time */}
      {chipFor(armOf("school"), 0, [790, 1440], "8:30 AM", s0)}
      {chipFor(armOf("parents"), 1, [26, 1440], "8:30 AM", s0 + 4)}
      {chipFor(armOf("govt"), 2, [646, 664], "9:00 AM", s1)}
      {chipFor(armOf("private"), 3, [26, 1126], "10:00 AM", s2)}
      {chipFor(armOf("it"), 4, [790, 1126], "FLEXIBLE", s3)}
      {/* flexible road highlight (after the split closes) */}
      {f >= c.flex ? (
        <div style={{ position: "absolute", left: 708, top: 1126 - 64 + (1 - flexT) * 20, opacity: flexT }}>
          <Pill size={30} color={C.ink950} bg={GROUPS.it.color} style={{ fontFamily: F.en }}>Flexible · लचिलो समय</Pill>
        </div>
      ) : null}
      {/* clock badge */}
      <div style={{ position: "absolute", left: 120 - 88, top: 150 - 88, opacity: fadeIn * (1 - splitT) }}>
        <AnalogClock minutes={clockMin} sec={tickSec(f, 6)} size={176} label="बिहान" />
      </div>
      <div style={{ position: "absolute", left: 226, top: 150, opacity: fadeIn * (1 - splitT) }}>
        <Pill size={19} color={C.text} bg="rgba(6,11,24,0.6)">उदाहरण मात्र · Illustration</Pill>
      </div>
      <AbsoluteFill style={{ backgroundColor: C.ink900, opacity: 1 - fadeIn }} />
    </AbsoluteFill>
  );
};

