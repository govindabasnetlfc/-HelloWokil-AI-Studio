import { Composition, Still } from "remotion";
import { MyComposition } from "./Composition";
import { VerticalTest } from "./VerticalTest";
import { BrowserMockupPreview } from "./BrowserMockupPreview";
import { ReelCloseUpPreview } from "./ReelCloseUpPreview";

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
    </>
  );
};
