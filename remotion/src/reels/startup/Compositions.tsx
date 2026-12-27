import React from "react";
import { Composition, Still } from "remotion";
import { FPS, H, W } from "../traffic-jam/theme";
import { StartupReel } from "./StartupReel";
import { StartupThumb } from "./Thumb";
import { reelDuration } from "./timing";

export const StartupCompositions: React.FC = () => {
  const base = { fps: FPS, width: W, height: H };
  return (
    <>
      <Composition id="StartupReel" component={StartupReel} durationInFrames={reelDuration()} {...base} />
      <Still id="StartupThumb" component={StartupThumb} width={W} height={H} />
    </>
  );
};
