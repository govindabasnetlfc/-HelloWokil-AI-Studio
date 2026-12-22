import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "../traffic-jam/theme";
import { Internet4GReel, Internet4GSound } from "./Internet4GReel";
import { Internet4GThumb } from "./Thumb";
import { reelDuration } from "./timing";

export const Internet4GCompositions: React.FC = () => {
  const base = { fps: FPS, width: W, height: H };
  return (
    <>
      <Composition id="Internet4GReel" component={Internet4GReel} durationInFrames={reelDuration()} {...base} />
      <Composition id="Internet4GSound" component={Internet4GSound} durationInFrames={reelDuration()} {...base} />
      <Composition id="I4GThumb" component={Internet4GThumb} durationInFrames={1} {...base} />
    </>
  );
};
