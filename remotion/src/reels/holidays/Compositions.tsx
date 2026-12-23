import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "../traffic-jam/theme";
import { HolidaysReel, HolidaysSound } from "./HolidaysReel";
import { HolidaysThumb } from "./Thumb";
import { reelDuration } from "./timing";

export const HolidaysCompositions: React.FC = () => {
  const base = { fps: FPS, width: W, height: H };
  return (
    <>
      <Composition id="HolidaysReel" component={HolidaysReel} durationInFrames={reelDuration()} {...base} />
      <Composition id="HolidaysSound" component={HolidaysSound} durationInFrames={reelDuration()} {...base} />
      <Composition id="HolidayThumb" component={HolidaysThumb} durationInFrames={1} {...base} />
    </>
  );
};
