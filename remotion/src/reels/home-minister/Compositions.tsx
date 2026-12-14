import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "../traffic-jam/theme";
import { Thumb } from "./Climax";
import { HomeMinisterReel, reelDuration } from "./HomeMinisterReel";

export const HomeMinisterCompositions: React.FC = () => {
  const base = { fps: FPS, width: W, height: H };
  return (
    <>
      <Composition id="HomeMinisterReel" component={HomeMinisterReel} durationInFrames={reelDuration()} {...base} />
      <Composition id="HMThumb" component={Thumb} durationInFrames={30} {...base} />
    </>
  );
};
