import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "../traffic-jam/theme";
import { SiliconValleyReel } from "./SiliconValleyReel";
import { reelDuration } from "./timing";
import { Thumb } from "./Thumb";

export const SiliconValleyCompositions: React.FC = () => {
  const base = { fps: FPS, width: W, height: H };
  return (
    <>
      <Composition id="SiliconValleyReel" component={SiliconValleyReel} durationInFrames={reelDuration()} {...base} />
      <Composition id="SVKThumb" component={Thumb} durationInFrames={30} {...base} />
    </>
  );
};
