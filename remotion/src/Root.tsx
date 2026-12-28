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
import {
  BirPharmacyReel,
  calculateBirPharmacyMetadata,
} from "./reels/bir-pharmacy/BirPharmacyReel";
import { TrafficJamCompositions } from "./reels/traffic-jam/Compositions";
import { WomenSafetyCompositions } from "./reels/women-safety/Compositions";
import { EmergencyResponseCompositions } from "./reels/emergency-response/Compositions";
import { SafeNepalCompositions } from "./reels/safe-nepal/Compositions";
import { SiliconValleyCompositions } from "./reels/silicon-valley/Compositions";
import { LoadsheddingCompositions } from "./reels/loadshedding/Compositions";
import { IntroductionCompositions } from "./intro/Compositions";
import { Internet4GCompositions } from "./reels/internet-4g/Compositions";
import { HolidaysCompositions } from "./reels/holidays/Compositions";
import { StartupCompositions } from "./reels/startup/Compositions";
import { PhotocopyCompositions } from "./reels/photocopy/Compositions";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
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
        id="BirPharmacyReel"
        component={BirPharmacyReel}
        durationInFrames={1787}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateBirPharmacyMetadata}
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
      <TrafficJamCompositions />
      <WomenSafetyCompositions />
      <EmergencyResponseCompositions />
      <SafeNepalCompositions />
      <SiliconValleyCompositions />
      <LoadsheddingCompositions />
      <Internet4GCompositions />
      <HolidaysCompositions />
      <StartupCompositions />
      <PhotocopyCompositions />
      <IntroductionCompositions />
    </>
  );
};
