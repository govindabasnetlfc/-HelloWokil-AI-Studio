import React from "react";
import { Composition, useCurrentFrame } from "remotion";
import { Intro } from "./Intro";
import { CAPTIONS, CaptionBox } from "./components/Labels";
import { DURATION, FPS, H, W, useFonts } from "./theme";

/** one caption per frame on a transparent background: laid over the finished video, so it is rendered only once */
const CaptionStrip: React.FC = () => { useFonts(); return <CaptionBox text={CAPTIONS[useCurrentFrame()].text} />; };

export const IntroductionCompositions: React.FC = () => <>
  <Composition id="HelloWokilIntroduction" component={Intro} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{ subtitles: false, sound: true }} />
  <Composition id="HelloWokilIntroductionSubtitles" component={Intro} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{ subtitles: true, sound: true }} />
  <Composition id="HelloWokilIntroductionCaptions" component={CaptionStrip} durationInFrames={CAPTIONS.length} fps={FPS} width={W} height={H} />
</>;
