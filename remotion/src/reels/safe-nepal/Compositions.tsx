import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "../traffic-jam/theme";
import { SafeNepalReel, reelDuration } from "./SafeNepalReel";
import { Thumb } from "./Thumb";

export const SafeNepalCompositions: React.FC = () => {
  const base = { fps: FPS, width: W, height: H };
  return (
    <>
      <Composition id="SafeNepalReel" component={SafeNepalReel} durationInFrames={reelDuration()} {...base} />
      <Composition id="SNThumb" component={Thumb} durationInFrames={30} {...base} />
    </>
  );
};
