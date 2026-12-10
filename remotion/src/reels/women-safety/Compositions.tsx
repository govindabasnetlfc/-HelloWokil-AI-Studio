import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { FPS, H, W, useTrafficFonts } from "../traffic-jam/theme";
import { dispatchCues } from "./cues";
import { Dispatch } from "./Dispatch";
import { WomenSafetyReel, reelDuration } from "./WomenSafetyReel";

const Fonts: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useTrafficFonts();
  return <AbsoluteFill style={{ backgroundColor: "#060b18" }}>{children}</AbsoluteFill>;
};
const DispatchPreview: React.FC = () => <Fonts><Dispatch c={dispatchCues().c} /></Fonts>;

export const WomenSafetyCompositions: React.FC = () => {
  const base = { fps: FPS, width: W, height: H };
  return (
    <>
      <Composition id="WomenSafetyReel" component={WomenSafetyReel} durationInFrames={reelDuration()} {...base} />
      <Composition id="WSDispatch" component={DispatchPreview} durationInFrames={dispatchCues().dur} {...base} />
    </>
  );
};
