import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { FPS, H, W, useTrafficFonts } from "../traffic-jam/theme";
import { EmergencyResponseReel, reelDuration } from "./EmergencyResponseReel";
import { Cover } from "./Cover";
import { Thumb } from "./Thumb";
import { NotebookCam } from "./Notebook";

const Fonts: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useTrafficFonts();
  return <AbsoluteFill style={{ backgroundColor: "#060b18" }}>{children}</AbsoluteFill>;
};
const NotebookDebug: React.FC = () => (
  <Fonts>
    <NotebookCam keys={[{ f: 0, cx: 745, cy: 930, s: 0.7, rot: 0 }]} debug />
  </Fonts>
);

export const EmergencyResponseCompositions: React.FC = () => {
  const base = { fps: FPS, width: W, height: H };
  return (
    <>
      <Composition id="EmergencyResponseReel" component={EmergencyResponseReel} durationInFrames={reelDuration()} {...base} />
      <Composition id="ERCover" component={Cover} durationInFrames={60} {...base} />
      <Composition id="ERThumb" component={Thumb} durationInFrames={60} {...base} />
      <Composition id="ERNotebookDebug" component={NotebookDebug} durationInFrames={1} {...base} />
    </>
  );
};
