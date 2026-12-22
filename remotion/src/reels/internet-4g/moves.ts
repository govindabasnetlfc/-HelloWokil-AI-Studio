import { spring } from "remotion";
import type { Pose } from "./HeroRig";

// Arm acting for the hero: springs with a little overshoot, wrists and fingers that trail the arm,
// and "move, then hold" searching instead of a mechanical sine.
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const spr = (f: number, a: number, damping = 13, stiffness = 140) => (f <= a ? 0 : spring({ frame: f - a, fps: 30, config: { damping, stiffness, mass: 0.9 } }));
type Arms = Partial<Pose>;

// 0…1 raise of the phone hand: up at `a`, optionally down again at `b`
const raise = (f: number, a: number, b = Infinity) => spr(f, a) - (Number.isFinite(b) ? spr(f, b, 16, 120) : 0);

// Phone hand (screen-right arm). From hanging → phone in front, beside the face.
export const phoneNear = (f: number, a = -99, tapFrom = Infinity, tapTo = Infinity): Arms => {
  const u = a < -50 ? 1 : raise(f, a), v = a < -50 ? 0 : raise(f + 1, a) - raise(f - 2, a);
  const tap = f > tapFrom && f < tapTo ? Math.max(0, Math.sin((f - tapFrom) * 0.72)) ** 3 : 0;
  return {
    ikL: [lerp(84, 113, u) + 34 * Math.sin(Math.min(1, u) * Math.PI) + Math.sin(f / 19) * 2.4, lerp(24, -224, u) + Math.sin(f / 13) * 2.2 + tap * 3, 1],
    foreL: [lerp(1, 0.73, u), lerp(1, 0.95, u)],
    handAbsL: lerp(-4, -184, u) + v * 60 + Math.sin(f / 23) * 2.6,
    xL: { k: "grip", tilt: -5 + Math.sin(f / 17) * 1.6 - v * 20, tap, flex: 1.2 * Math.sin(f / 15) },
  };
};

// Reaching up for signal: quick reposition, a short hold, again. s ∈ −1…1 is the side offset.
const SPOTS = [0, 0.75, -0.55, 0.95, 0.15, -0.8, 0.6, -0.2];
export const seek = (f: number, a: number, beat = 17, move = 10) => {
  const k = Math.max(0, (f - a) / beat), i = Math.floor(k), t = Math.min(1, ((k - i) * beat) / move);
  const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  const over = t < 1 ? Math.sin(t * Math.PI) * 0.08 : 0;
  const p = SPOTS[i % SPOTS.length], q = SPOTS[(i + 1) % SPOTS.length];
  return lerp(p, q, e + over);
};
export const phoneHigh = (f: number, s: (f: number) => number, u = 1, top = -418): Arms => {
  const x = s(f), v = s(f + 1) - s(f - 3);
  return {
    ikL: [lerp(113, 124 + 66 * x, u) + Math.sin(f / 17) * 2, lerp(-224, top - 12 * Math.abs(x) + Math.sin(f / 9) * 5, u), 1],
    foreL: [lerp(0.73, 0.98, u), lerp(0.95, 0.98, u)],
    handAbsL: -184 + (14 * x + -26 * v) * u,
    xL: { k: "grip", tilt: -5 - 16 * v * u, flex: 1.4 * Math.sin(f / 11) },
  };
};

// Free hand (screen-left arm): an easy hang whose wrist and fingers trail …
export const freeHang = (f: number, swing = 0, vel = 0): Arms => ({
  armR: [9 + Math.sin(f / 24) * 1.6 + swing, -22 + Math.sin(f / 21) * 2 - 10 * Math.max(0, swing / 26), 5 - vel * 9],
  xR: { k: "rest", curl: 0.42 + 0.08 * Math.sin(f / 18), lag: -vel * 16 },
});
// … and the Nepali "के गर्ने?" palm: flicks up, bounces, drops
export const askHand = (f: number, a: number, b: number): Arms => {
  const u = raise(f, a, b);
  if (u < 0.02) return freeHang(f);
  const v = raise(f + 1, a, b) - raise(f - 2, a, b);
  const beat = Math.sin((f - a) * 0.42) * 5 * Math.exp(-(f - a) / 22);
  return {
    ikR: [lerp(-90, -150, u) - 26 * Math.sin(Math.min(1, u) * Math.PI), lerp(24, -150, u) + beat, -1],
    foreR: [lerp(1, 0.78, u), lerp(1, 0.93, u)],
    handAbsR: lerp(6, 124, u) - v * 55 + beat,
    xR: u > 0.35 ? { k: "open", splay: 0.6 + 0.6 * u, curl: 0.3 - 0.1 * u, lag: v * 60 + 4, thumb: -1 } : { k: "rest", curl: 0.35, lag: -v * 40 },
  };
};

// Waving at the camera from the elbow: forearm leads, wrist follows, fingers last.
export const wave = (f: number, a: number, b: number): Arms => {
  const u = raise(f, a, b), w = (d: number) => Math.sin((f - a) / 3 - d);
  const th = ((4 + 14 * w(0)) * Math.PI) / 180;
  const v = raise(f + 1, a, b) - raise(f - 2, a, b);
  return {
    ikL: [lerp(90, 118 + 111 * Math.sin(th), u) + 20 * Math.sin(Math.min(1, u) * Math.PI), lerp(-30, -122 - 111 * Math.cos(th), u), 1],
    foreL: [lerp(0.9, 0.73, u), lerp(0.95, 0.93, u)],
    handAbsL: lerp(-10, -180, u) + (4 + 19 * w(0.75)) * u + v * 50,
    xL: { k: "open", splay: 1, curl: 0.12, lag: 15 * (w(1.5) - w(0.2)) * u },
  };
};

// Talking with one hand: an easy open palm that beats with the words (not a wave).
export const gesture = (f: number, a: number, b: number): Arms => {
  const u = raise(f, a, b), w = (d: number) => Math.sin((f - a) / 6 - d);
  return {
    ikL: [lerp(112, 132 + 15 * w(0) * u, u), lerp(-30, -196 - 15 * w(0.6), u), 1],
    foreL: [lerp(0.9, 0.74, u), lerp(0.95, 0.92, u)],
    handAbsL: -166 + 11 * w(0.9) * u, // stays upright, so it sinks behind the laptop instead of flapping sideways
    xL: { k: "open", splay: 0.55, curl: 0.26, lag: 9 * (w(1.4) - w(0.2)) * u },
  };
};
