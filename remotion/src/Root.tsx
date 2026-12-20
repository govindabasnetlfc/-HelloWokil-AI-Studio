import { Composition, Still } from "remotion";
import { MyComposition } from "./Composition";
import { VerticalTest } from "./VerticalTest";
import { BrowserMockupPreview } from "./BrowserMockupPreview";
import { ReelCloseUpPreview } from "./ReelCloseUpPreview";
import { Reel1Opening } from "./Reel1Opening";
import { LOGO_STING_FRAMES, LogoSting } from "./logo/LogoSting";
import {
  MootCourtReel,
  calculateMootCourtMetadata,
} from "./reels/moot-court/MootCourtReel";
import {
  ConstitutionReel,
  calculateConstitutionMetadata,
} from "./reels/constitution-rights/ConstitutionReel";
import {
  ForeignJobFraudReel,
  calculateForeignJobFraudMetadata,
} from "./reels/foreign-job-fraud/ForeignJobFraudReel";
import {
  CricketFanReel,
  calculateCricketFanMetadata,
} from "./reels/cricket-fan-reaction/CricketFanReel";
import {
  Wedding51Reel,
  calculateWedding51Metadata,
} from "./reels/wedding-51/Wedding51Reel";
import { CountdownDay9, DAY9_FRAMES, calculateCountdownDay9Metadata } from "./reels/countdown-day9/CountdownDay9";
import { CountdownDay8, calculateCountdownDay8Metadata } from "./reels/countdown-day8/CountdownDay8";
import { CountdownDay8b, calculateCountdownDay8bMetadata } from "./reels/countdown-day8b/CountdownDay8b";
import { SnookerStress, SNOOKER_FPS, SNOOKER_FRAMES } from "./reels/snooker-stress/SnookerStress";
import { SnookerThumb } from "./reels/snooker-stress/SnookerThumb";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="SnookerStress"
        component={SnookerStress}
        durationInFrames={SNOOKER_FRAMES}
        fps={SNOOKER_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="SnookerThumb"
        component={SnookerThumb}
        durationInFrames={1}
        fps={SNOOKER_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="VerticalTest"
        component={VerticalTest}
        durationInFrames={93}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BrowserMockupPreview"
        component={BrowserMockupPreview}
        durationInFrames={93}
        fps={30}
        width={1080}
        height={1920}
      />
      <Still
        id="ReelCloseUpPreview"
        component={ReelCloseUpPreview}
        width={1080}
        height={1920}
      />
      <Composition
        id="Reel1Opening"
        component={Reel1Opening}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="LogoSting"
        component={LogoSting}
        durationInFrames={LOGO_STING_FRAMES}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={{ background: true, sound: true }}
      />
      <Composition
        id="LogoStingVertical"
        component={LogoSting}
        durationInFrames={LOGO_STING_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ background: true, sound: true }}
      />
      <Composition
        id="LogoStingAlpha"
        component={LogoSting}
        durationInFrames={LOGO_STING_FRAMES}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={{ background: false, sound: false }}
      />
      <Composition
        id="MootCourtReel"
        component={MootCourtReel}
        durationInFrames={1100}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateMootCourtMetadata}
        defaultProps={{
          timing: {
            source: "estimate",
            audio: null,
            cues: {},
            captions: [],
            speechEndSec: 0,
          },
        }}
      />
      <Composition
        id="ConstitutionReel"
        component={ConstitutionReel}
        durationInFrames={1500}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateConstitutionMetadata}
        defaultProps={{
          timing: {
            source: "estimate",
            audio: null,
            cues: {},
            captions: [],
            speechEndSec: 0,
          },
        }}
      />
      <Composition
        id="ForeignJobFraudReel"
        component={ForeignJobFraudReel}
        durationInFrames={1190}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateForeignJobFraudMetadata}
        defaultProps={{
          timing: {
            source: "estimate",
            audio: null,
            cues: {},
            captions: [],
            speechEndSec: 0,
          },
        }}
      />
      <Composition
        id="CricketFanReel"
        component={CricketFanReel}
        durationInFrames={1450}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateCricketFanMetadata}
        defaultProps={{
          timing: {
            source: "estimate",
            audio: null,
            cues: {},
            captions: [],
            speechEndSec: 0,
          },
        }}
      />
      <Composition
        id="Wedding51Reel"
        component={Wedding51Reel}
        durationInFrames={1555}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateWedding51Metadata}
        defaultProps={{
          timing: {
            source: "estimate",
            audio: null,
            cues: {},
            captions: [],
            speechEndSec: 0,
          },
        }}
      />
      <Composition
        id="CountdownDay9"
        component={CountdownDay9}
        durationInFrames={DAY9_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateCountdownDay9Metadata}
        defaultProps={{
          timing: {
            source: "estimate",
            audio: null,
            cues: {},
            captions: [],
            speechEndSec: 0,
          },
        }}
      />
      <Composition
        id="CountdownDay8"
        component={CountdownDay8}
        durationInFrames={1050}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateCountdownDay8Metadata}
        defaultProps={{
          timing: {
            source: "estimate",
            audio: null,
            cues: {},
            captions: [],
            speechEndSec: 0,
          },
        }}
      />
      <Composition
        id="CountdownDay8b"
        component={CountdownDay8b}
        durationInFrames={1560}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateCountdownDay8bMetadata}
        defaultProps={{
          timing: {
            source: "estimate",
            audio: null,
            cues: {},
            captions: [],
            speechEndSec: 0,
          },
        }}
      />
    </>
  );
};
