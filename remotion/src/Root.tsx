import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { VerticalTest } from "./VerticalTest";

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
    </>
  );
};
