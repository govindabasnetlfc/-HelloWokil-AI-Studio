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
import { MultimodalReel } from "./reels/zoteva-multimodal/MultimodalReel";
import { DURATION_FRAMES as ZOTEVA_MULTIMODAL_FRAMES } from "./reels/zoteva-multimodal/timeline";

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
        id="ZotevaMultimodal"
        component={MultimodalReel}
        durationInFrames={ZOTEVA_MULTIMODAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ muteVoice: false }}
      />
    </>
  );
};
