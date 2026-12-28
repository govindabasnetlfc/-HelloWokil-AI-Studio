import React from "react";
import { Composition, Still } from "remotion";
import { FPS, H, W } from "../traffic-jam/theme";
import { PhotocopyReel } from "./PhotocopyReel";
import { PhotocopyThumb } from "./Thumb";
import { S } from "./timing";

export const PhotocopyCompositions: React.FC = () => {
  const base = { fps: FPS, width: W, height: H };
  return (
    <>
      <Composition id="PhotocopyReel" component={PhotocopyReel} durationInFrames={S.fin} {...base} />
      <Still id="PhotocopyThumb" component={PhotocopyThumb} width={W} height={H} />
    </>
  );
};
