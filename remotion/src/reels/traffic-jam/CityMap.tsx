import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { deg, type Cam } from "./CityProj";
import { simulate } from "./CitySim";
import { morningScenario } from "./CityScenarios";
import { Stage } from "./CityStage";

export type CityCues = {
  sat: number; sun: number; bida: number; govt: number; school: number; parents: number;
  priv: number; it: number; uhi: number; hatar: number; evening: number; sameStory: number; end: number;
};
export const CityScene: React.FC<{ cues: CityCues }> = ({ cues }) => {
  const f = useCurrentFrame();
  const sim = simulate(morningScenario(cues));
  const cam: Cam = { tx: 0, ty: -40, yaw: deg(0), pitch: deg(38), dist: 2600, zoom: 1.55, sx: 540, sy: 1060 };
  return (
    <AbsoluteFill style={{ backgroundColor: "#0e1a33" }}>
      <Stage cam={cam} frame={f} snap={sim[Math.min(sim.length - 1, f)]} overlay={1} cong={[0.2, 0.5, 0.8, 1, 0]} />
    </AbsoluteFill>
  );
};
export type SolutionCues = { schedule: [number, number, number, number]; split: number; flex: number; end: number };
export const SolutionScene: React.FC<{ cues: SolutionCues }> = () => <AbsoluteFill style={{ backgroundColor: "#0e1a33" }} />;
