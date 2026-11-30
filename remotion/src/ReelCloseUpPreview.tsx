import { Video } from "@remotion/media";
import { AbsoluteFill, Solid, staticFile, useVideoConfig } from "remotion";
import { BrowserMockup } from "./components/BrowserMockup";

// Phone Reel close-up preview (still).
// Shows only the part of the 1280x720 recording around the title:
// x 160..1120, y 180..540 (960x360). The video is scaled uniformly by 31/30
// (1322.67x744) so that region exactly fills the 992x372 page area, and the
// crop* props hide everything outside it. Proportions are unchanged.
export const ReelCloseUpPreview: React.FC = () => {
  const { fps } = useVideoConfig();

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
        name="Browser mockup (close-up)"
        url="localhost/browser-test"
        contentWidth={992}
        aspectRatio={8 / 3}
        style={{
          backgroundColor: "#0a241d",
          borderColor: "#1d4d3f",
          borderWidth: 2,
          borderStyle: "solid",
          borderRadius: 28,
          // Up by half the toolbar's extra height, so the close-up itself is centred.
          translate: "0px -25px",
        }}
      >
        <Video
          name="Browser recording (close-up)"
          src={staticFile("browser-test.webm")}
          // The recording's first frame is a blank page; show it at 2 s.
          trimBefore={2 * fps}
          objectFit="contain"
          muted
          cropLeft={0.125}
          cropRight={0.125}
          cropTop={0.25}
          cropBottom={0.25}
          style={{
            position: "absolute",
            top: -186,
            left: -165.33,
            width: 1322.67,
            height: 744,
          }}
        />
      </BrowserMockup>
    </AbsoluteFill>
  );
};
