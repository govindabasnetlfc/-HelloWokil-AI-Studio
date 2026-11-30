import { Video } from "@remotion/media";
import { AbsoluteFill, Solid, staticFile } from "remotion";

// Vertical (9:16) test: the full 16:9 browser recording, centred on a dark
// background. objectFit="contain" keeps the recording's original proportions,
// so it fills the frame width and is letterboxed top and bottom.
export const VerticalTest: React.FC = () => {
  return (
    <AbsoluteFill>
      <Solid
        name="Background"
        width={1080}
        height={1920}
        color="#000000"
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      <Video
        name="Browser recording"
        src={staticFile("browser-test.webm")}
        objectFit="contain"
        muted
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
        }}
      />
    </AbsoluteFill>
  );
};
