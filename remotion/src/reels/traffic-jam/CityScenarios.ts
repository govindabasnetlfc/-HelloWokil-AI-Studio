// Traffic-jam reel, city animation: traffic scenarios (who drives in when) for the micro-sim.
// Morning rush (CityScene), the evening rush with the flow reversed, and for SolutionScene the
// staggered timetable plus the "everyone at once" comparison. Illustrative, not measured data.
import { interpolate } from "remotion";
import { ARM_GROUP, type GroupKey } from "./CityWorld";
import { type Scenario, type VKind } from "./CitySim";
import { clamp } from "./theme";

type Mix = [VKind, number][];
const MIX: Record<GroupKey | "ambient", Mix> = {
  govt: [["bike2", 0.22], ["bike", 0.2], ["car", 0.24], ["suv", 0.1], ["micro", 0.14], ["bus", 0.1]],
  school: [["school", 0.28], ["bike2", 0.2], ["bike", 0.14], ["scooter", 0.12], ["micro", 0.14], ["car", 0.12]],
  parents: [["kid", 0.42], ["scooter", 0.18], ["bike2", 0.12], ["car", 0.24], ["tempo", 0.04]],
  private: [["bike2", 0.3], ["bike", 0.2], ["car", 0.2], ["micro", 0.14], ["bus", 0.1], ["tempo", 0.06]],
  it: [["bike2", 0.32], ["bike", 0.24], ["scooter", 0.1], ["car", 0.26], ["suv", 0.08]],
  ambient: [["bike2", 0.22], ["bike", 0.26], ["scooter", 0.12], ["car", 0.22], ["micro", 0.08], ["tempo", 0.06], ["bus", 0.04]],
};
const pickMix = (m: Mix, r: number): VKind => {
  let acc = 0;
  for (const [k, w] of m) {
    acc += w;
    if (r < acc) return k;
  }
  return m[0][0];
};
const mixFor = (g: GroupKey | "ambient") => (r: number) => pickMix(MIX[g], r);

export type CityCuesLike = {
  sat: number; sun: number; bida: number; govt: number; school: number; parents: number;
  priv: number; it: number; uhi: number; hatar: number; evening: number; sameStory: number; end: number;
};

// cue frame at which each arm's group joins (index = arm)
export const armCues = (c: CityCuesLike) =>
  ARM_GROUP.map((g) => ({ govt: c.govt, it: c.it, school: c.school, parents: c.parents, private: c.priv })[g]);

// overall congestion of the morning (0 free .. 1 gridlock), scripted from the cues
export const morningJam = (c: CityCuesLike, f: number) =>
  interpolate(f, [c.govt + 25, c.school, c.parents, c.priv, c.it, c.uhi], [0, 0.4, 0.72, 0.84, 0.93, 1], clamp);

export const morningScenario = (c: CityCuesLike): Scenario => {
  const cues = armCues(c);
  return {
    key: `am-${Object.values(c).join(",")}`,
    frames: c.evening + 40,
    pre: 240,
    seed: 11,
    rate: (a, k, f) => {
      const amb = 0.012;
      const t = f - cues[a];
      if (t < 0) return amb;
      const on = Math.min(1, t / 8);
      const g = 0.11;
      return amb + g * (k === 0 ? 1 : 0.88) * on;
    },
    mix: (a, f, r) => (f >= cues[a] - 2 ? mixFor(ARM_GROUP[a])(r) : mixFor("ambient")(r)),
    ringV: (f) => 4.6 * (1 - 0.85 * morningJam(c, f)),
    outV: (f) => 4.8 * (1 - 0.97 * Math.pow(morningJam(c, f), 2)),
    push: (f) => morningJam(c, f),
    // long trips round the chowk (most people cross the city to work): fuller ring
    exitPick: (a, r) => (a + 2 + Math.floor(r * 2.999)) % 5,
    outStop: (f) => interpolate(f, [c.priv, c.uhi], [400, 40], clamp),
  };
};

export const eveningJam = (c: CityCuesLike, f: number) =>
  interpolate(f, [c.evening + 14, c.sameStory - 6], [0.18, 1], clamp);

// Evening: the flow reverses. Departure roads start busy and clog from their far ends inward,
// the chowk fills up again and locks by `sameStory`.
export const eveningScenario = (c: CityCuesLike): Scenario => {
  const EJ = (f: number) => eveningJam(c, f + c.evening);
  return {
    key: `pm-${Object.values(c).join(",")}`,
    frames: c.end - c.evening + 30,
    pre: 170,
    seed: 23,
    rate: (a, k) => (a === 0 ? 0.075 : 0.06) * (k === 0 ? 1 : 0.85),
    mix: (a, f, r) => mixFor(ARM_GROUP[(a + 2) % 5])(r),
    ringV: (f) => 4.4 * (1 - 0.8 * EJ(f)),
    outV: (f) => 4.8 * (1 - 0.94 * EJ(f)),
    push: (f) => EJ(f),
    outStop: (f) => interpolate(f, [-60, c.sameStory - c.evening], [520, 70], clamp),
    exitPick: (a, r) => (a + 2 + Math.floor(r * 2.999)) % 5,
    seedOut: 26,
    seedOutMix: (a, r) => mixFor(ARM_GROUP[(a + 2) % 5])(r),
  };
};

export type SolutionCuesLike = { schedule: [number, number, number, number]; split: number; flex: number; end: number };

// Staggered timetable: school (+parents) first, then government, then private; IT flexible.
export const solutionScenario = (c: SolutionCuesLike): Scenario => {
  const [s0, s1, s2] = c.schedule;
  const wave = (f: number, at: number, len = 60) => {
    const t = f - at;
    if (t < 0 || t > len) return 0;
    return Math.sin((t / len) * Math.PI);
  };
  return {
    key: `sol-${c.schedule.join(",")}-${c.split}-${c.end}`,
    frames: c.end + 4,
    pre: 200,
    seed: 5,
    rate: (a, k, f) => {
      const g = ARM_GROUP[a];
      const amb = 0.012;
      const lane = k === 0 ? 1 : 0.85;
      if (g === "school") return amb + 0.05 * lane * wave(f, s0 - 6, 70);
      if (g === "parents") return amb + 0.04 * lane * wave(f, s0 - 2, 70);
      if (g === "govt") return amb + 0.05 * lane * wave(f, s1 + 10, 70);
      if (g === "private") return amb + 0.05 * lane * wave(f, s2 + 22, 80);
      return amb + 0.018 * lane; // IT: flexible, a steady trickle
    },
    mix: (a, f, r) => mixFor(ARM_GROUP[a])(r),
    ringV: () => 3.4,
    outV: () => 4.8,
    push: () => 0.35,
  };
};

// Comparison: everybody released together (same timing), for the left half of the split.
export const sameTimeScenario = (c: SolutionCuesLike): Scenario => ({
  key: `same-${c.split}-${c.end}`,
  frames: c.end + 4,
  pre: 140,
  seed: 31,
  rate: (_a, k, f) => 0.006 + (f > -60 ? (k === 0 ? 0.034 : 0.03) : 0),
  mix: (a, f, r) => mixFor(ARM_GROUP[a])(r),
  ringV: (f) => 3.2 * (1 - 0.82 * interpolate(f, [-40, 80], [0.2, 1], clamp)),
  outV: (f) => 4.8 * (1 - 0.75 * interpolate(f, [-40, 80], [0.2, 1], clamp)),
});
