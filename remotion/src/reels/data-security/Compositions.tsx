import React from "react";
import { Composition, Still } from "remotion";
import { DataSecurityReel } from "./DataSecurityReel";
import { DataSecurityThumb } from "./Thumb";
import { FPS, H, S, W } from "./timing";

export const DataSecurityCompositions: React.FC = () => (
  <>
    <Composition id="DataSecurityVideo" component={DataSecurityReel} durationInFrames={S.fin} fps={FPS} width={W} height={H} defaultProps={{ silent: false }} />
    <Still id="DataSecurityThumb" component={DataSecurityThumb} width={W} height={H} />
  </>
);
