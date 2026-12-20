import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "../traffic-jam/theme";
import { LoadsheddingReel } from "./LoadsheddingReel";
import { LoadsheddingThumb } from "./Thumb";
import { reelDuration } from "./timing";

export const LoadsheddingCompositions: React.FC = () => {
  const base = { fps: FPS, width: W, height: H };
  return (
    <>
      <Composition id="LoadsheddingReel" component={LoadsheddingReel} durationInFrames={reelDuration()} {...base} />
      <Composition id="LSThumb" component={LoadsheddingThumb} durationInFrames={1} {...base} />
    </>
  );
};
