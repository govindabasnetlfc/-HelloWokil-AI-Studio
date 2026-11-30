import { Video } from "@remotion/media";
import { AbsoluteFill, Solid, staticFile } from "remotion";
import { BrowserMockup } from "./components/BrowserMockup";

// Preview of the reusable BrowserMockup with the browser test recording.
// The page area is 992x558 (16:9), so the 1280x720 recording fits exactly:
// centred, uncropped and with its original proportions.
export const BrowserMockupPreview: React.FC = () => {
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Solid
        name="Background"
        width={1080}
        height={1920}
        color="#050807"
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      <BrowserMockup
        name="Browser mockup"
        url="localhost/browser-test"
        contentWidth={992}
        style={{
          backgroundColor: "#0a241d",
          borderColor: "#1d4d3f",
          borderWidth: 2,
          borderStyle: "solid",
          borderRadius: 28,
          // Up by half the toolbar's extra height, so the recording itself is centred.
          translate: "0px -25px",
        }}
      >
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
      </BrowserMockup>
    </AbsoluteFill>
  );
};
