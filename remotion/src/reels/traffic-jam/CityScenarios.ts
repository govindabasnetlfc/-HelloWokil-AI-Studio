// Traffic-jam reel, city animation: traffic scenarios (who drives in when) for the micro-sim.
// Morning rush (CityScene), the evening rush with the flow reversed, and for SolutionScene the
// staggered timetable plus the "everyone at once" comparison. Illustrative, not measured data.
import { interpolate } from "remotion";
import { ARM_GROUP, type GroupKey } from "./CityWorld";
import { type Scenario, type VKind } from "./CitySim";
import { clamp } from "./theme";

type Mix = [VKind, number][];
const MIX: Record<GroupKey | "ambient", Mix> = {
  govt: [["bike", 0.42], ["car", 0.26], ["suv", 0.1], ["micro", 0.12], ["bus", 0.1]],
  school: [["school", 0.3], ["bike", 0.34], ["scooter", 0.14], ["micro", 0.12], ["car", 0.1]],
  parents: [["kid", 0.46], ["scooter", 0.18], ["bike", 0.12], ["car", 0.2], ["tempo", 0.04]],
  private: [["bike", 0.5], ["car", 0.2], ["micro", 0.14], ["bus", 0.1], ["tempo", 0.06]],
  it: [["bike", 0.56], ["scooter", 0.12], ["car", 0.24], ["suv", 0.08]],
  ambient: [["bike", 0.48], ["scooter", 0.12], ["car", 0.22], ["micro", 0.08], ["tempo", 0.06], ["bus", 0.04]],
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
  interpolate(f, [c.govt + 20, c.school, c.parents, c.priv, c.it, c.uhi], [0, 0.18, 0.45, 0.62, 0.8, 1], clamp);

export const morningScenario = (c: CityCuesLike): Scenario => {
  const cues = armCues(c);
  return {
    key: `am-${Object.values(c).join(",")}`,
    frames: c.evening + 40,
    pre: 240,
    seed: 11,
    rate: (a, k, f) => {
      const amb = 0.016;
      const t = f - cues[a];
      if (t < 0) return amb;
      const on = Math.min(1, t / 10);
      return amb + (k === 0 ? 0.06 : 0.05) * on;
    },
    mix: (a, f, r) => (f >= cues[a] - 2 ? mixFor(ARM_GROUP[a])(r) : mixFor("ambient")(r)),
    ringV: (f) => 2.8 * (1 - 0.82 * morningJam(c, f)),
    outV: (f) => 4.8 * (1 - 0.5 * morningJam(c, f)),
  };
};

export const eveningJam = (c: CityCuesLike, f: number) =>
  interpolate(f, [c.evening + 14, c.sameStory - 6], [0.18, 1], clamp);

// Evening: the flow reverses. Outbound lanes start busy and clog from their far ends.
export const eveningScenario = (c: CityCuesLike): Scenario => ({
  key: `pm-${Object.values(c).join(",")}`,
  frames: c.end - c.evening + 30,
  pre: 70,
  seed: 23,
  rate: (a, k) => (a === 0 ? 0.03 : 0.016) + (k === 0 ? 0.004 : 0),
  mix: (a, f, r) => mixFor(ARM_GROUP[a])(r),
  ringV: () => 2.6,
  outV: (f) => 4.8 * (1 - 0.94 * eveningJam(c, f + c.evening)),
  seedOut: 34,
  seedOutMix: (a, r) => mixFor(ARM_GROUP[(a + 2) % 5])(r),
});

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
      const amb = 0.005;
      const lane = k === 0 ? 1 : 0.85;
      if (g === "school") return amb + 0.03 * lane * wave(f, s0 - 6, 70);
      if (g === "parents") return amb + 0.022 * lane * wave(f, s0 - 2, 70);
      if (g === "govt") return amb + 0.03 * lane * wave(f, s1 + 10, 70);
      if (g === "private") return amb + 0.03 * lane * wave(f, s2 + 22, 80);
      return amb + 0.009 * lane; // IT: flexible, a steady trickle
    },
    mix: (a, f, r) => mixFor(ARM_GROUP[a])(r),
    ringV: () => 2.8,
    outV: () => 4.8,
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
  ringV: (f) => 2.8 * (1 - 0.82 * interpolate(f, [-40, 60], [0.3, 1], clamp)),
  outV: (f) => 4.8 * (1 - 0.5 * interpolate(f, [-40, 60], [0.3, 1], clamp)),
});
