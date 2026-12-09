import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Commuter, Pose } from "./RigCommuter";
import { EX } from "./RigFace";
import { HAND } from "./RigHand";

// TEMP test sheet
export const OfficeScene: React.FC<{ wake: number; work: number }> = () => {
  const f = useCurrentFrame();
  const stand: Pose = { yaw: 0, spine: 0, head: 0, headYaw: 0, armR: [8, -6, 0], armL: [-8, 6, 0], handR: HAND.relaxed, handL: { ...HAND.relaxed, side: -1 }, legR: [3, 0, 0], legL: [-3, 0, 0] };
  const three: Pose = { ...stand, yaw: -0.4, headYaw: -0.45, armR: [14, -30, 10], armL: [-4, 40, 0] };
  const lie: Pose = { yaw: -0.15, spine: -14, head: -18, headYaw: -0.1, armR: [150, 30, 0], armL: [55, -40, 10], handR: HAND.relaxed, handL: { ...HAND.relaxed, side: -1 }, legR: [70, -105, -10], legL: [55, -95, -15], foreLegR: [0.85, 1], foreLegL: [0.85, 1] };
  return (
    <AbsoluteFill style={{ backgroundColor: "#2b3550" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform="translate(250 560) scale(1.15)"><Commuter id="a" pose={stand} e={EX.neutral} f={f} /></g>
        <g transform="translate(760 560) scale(1.15)"><Commuter id="b" pose={three} e={EX.deadpan} f={f} shoes /></g>
        <g transform="translate(560 1500) rotate(-90) scale(1.1)"><Commuter id="c" pose={lie} e={EX.asleep} f={f} crease={1} /></g>
      </svg>
    </AbsoluteFill>
  );
};
