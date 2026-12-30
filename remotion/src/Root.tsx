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
import { LaunchNajirReel, calculateLaunchNajirMetadata } from "./reels/launch-najir/LaunchNajirReel";
import { LaunchDraftReel, calculateLaunchDraftMetadata } from "./reels/launch-draft/LaunchDraftReel";
import { launchDefaults } from "./reels/launch/kit";
import { LaunchTrailerReel, calculateLaunchTrailerMetadata } from "./reels/launch-trailer/LaunchTrailerReel";
import { LaunchToolsReel, calculateLaunchToolsMetadata } from "./reels/launch-tools/LaunchToolsReel";
import { LaunchCompanyReel, calculateLaunchCompanyMetadata } from "./reels/launch-company/LaunchCompanyReel";
import { LaunchLawsReel, calculateLaunchLawsMetadata } from "./reels/launch-laws/LaunchLawsReel";
import { LaunchResearchReel, calculateLaunchResearchMetadata } from "./reels/launch-research/LaunchResearchReel";
import { LaunchCasesReel, calculateLaunchCasesMetadata } from "./reels/launch-cases/LaunchCasesReel";
import { LaunchNitiReel, calculateLaunchNitiMetadata } from "./reels/launch-niti/LaunchNitiReel";

import { TrafficJamCompositions } from "./reels/traffic-jam/Compositions";
import { WomenSafetyCompositions } from "./reels/women-safety/Compositions";
import { EmergencyResponseCompositions } from "./reels/emergency-response/Compositions";
import { SafeNepalCompositions } from "./reels/safe-nepal/Compositions";
import { HomeMinisterCompositions } from "./reels/home-minister/Compositions";
import { TutorialCompositions } from "./reels/tutorial/TutorialVideo";
import { Tutorial6Compositions } from "./reels/tutorial6/Tutorial6";
import { Tut6ThumbCompositions } from "./reels/tutorial6/Thumb";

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
      <Composition
        id="LaunchNajirReel"
        component={LaunchNajirReel}
        durationInFrames={1662}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateLaunchNajirMetadata}
        defaultProps={{
          timing: { source: "estimate", audio: null, cues: {}, captions: [], speechEndSec: 0 },
          ending: { source: "estimate", audio: null, cues: {}, captions: [], speechEndSec: 0 },
        }}
      />
      <Composition
        id="LaunchDraftReel"
        component={LaunchDraftReel}
        durationInFrames={1790}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateLaunchDraftMetadata}
        defaultProps={launchDefaults}
      />
      <Composition
        id="LaunchTrailerReel"
        component={LaunchTrailerReel}
        durationInFrames={1790}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateLaunchTrailerMetadata}
        defaultProps={launchDefaults}
      />
      <Composition
        id="LaunchToolsReel"
        component={LaunchToolsReel}
        durationInFrames={1790}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateLaunchToolsMetadata}
        defaultProps={launchDefaults}
      />
      <Composition
        id="LaunchCompanyReel"
        component={LaunchCompanyReel}
        durationInFrames={1790}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateLaunchCompanyMetadata}
        defaultProps={launchDefaults}
      />
      <Composition
        id="LaunchLawsReel"
        component={LaunchLawsReel}
        durationInFrames={1790}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateLaunchLawsMetadata}
        defaultProps={launchDefaults}
      />
      <Composition
        id="LaunchResearchReel"
        component={LaunchResearchReel}
        durationInFrames={1790}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateLaunchResearchMetadata}
        defaultProps={launchDefaults}
      />
      <Composition
        id="LaunchCasesReel"
        component={LaunchCasesReel}
        durationInFrames={1790}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateLaunchCasesMetadata}
        defaultProps={launchDefaults}
      />
      <Composition
        id="LaunchNitiReel"
        component={LaunchNitiReel}
        durationInFrames={1790}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateLaunchNitiMetadata}
        defaultProps={launchDefaults}
      />
      <TrafficJamCompositions />
      <WomenSafetyCompositions />
      <EmergencyResponseCompositions />
      <SafeNepalCompositions />
      <HomeMinisterCompositions />
      <TutorialCompositions />
      <Tutorial6Compositions />
      <Tut6ThumbCompositions />
    </>
  );
};
