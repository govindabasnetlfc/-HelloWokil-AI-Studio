import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "../traffic-jam/theme";
import { StartupReel, StartupSound } from "./StartupReel";
import { reelDuration } from "./timing";
import { StartupThumb } from "./Thumb";
export const StartupCompositions: React.FC = () => {
  const base = { fps: FPS, width: W, height: H };
  return (
    <>
      <Composition id="StartupReel" component={StartupReel} durationInFrames={reelDuration()} {...base} />
      <Composition id="StartupSound" component={StartupSound} durationInFrames={reelDuration()} {...base} />
      <Composition id="StartupThumb" component={StartupThumb} durationInFrames={1} {...base} />
    </>
  );
};
