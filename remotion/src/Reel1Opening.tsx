import {
  AbsoluteFill,
  Easing,
  Img,
  Solid,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BrowserMockup } from "./components/BrowserMockup";

// Reel 1 opening shot (5 s): the real hellowokil.com homepage on a phone,
// then a smooth zoom to the "नजिर खोज" search box.
//
// Source: hellowokil-home-mobile.png, a Playwright capture of the signed-out
// homepage at 390x844 CSS px (deviceScaleFactor 3, reduced motion).
// It is shown at 780x1688 (2 px per CSS px), so its proportions are unchanged.
//
// Zoom target: the search card from its top (CSS y 572.9) to just below the
// search field (CSS y ~700), centred at CSS (195, 636.5). In the mockup that
// point is at 12 + 2*195 = 402 px, 62 + 2*636.5 = 1335 px (transformOrigin).
// The mockup starts at (138, 79), so the point starts at (540, 1414). The zoom
// (1.48x) and translate move it to (540, 1140): the whole search card stays in
// frame (about 28 px side margins) and the mockup's bottom edge ends ~150 px
// above the frame bottom instead of leaving a large empty area.
export const Reel1Opening: React.FC = () => {
  const frame = useCurrentFrame();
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
        name="Homepage mockup"
        url="hellowokil.com"
        contentWidth={780}
        aspectRatio={390 / 844}
        style={{
          backgroundColor: "#0a241d",
          borderColor: "#1d4d3f",
          borderWidth: 2,
          borderStyle: "solid",
          borderRadius: 28,
          transformOrigin: "402px 1335px",
          scale: interpolate(frame, [1.2 * fps, 3.7 * fps], [1, 1.48], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.65, 0, 0.35, 1),
            output: "perceptual-scale",
          }),
          translate: interpolate(
            frame,
            [1.2 * fps, 3.7 * fps],
            ["0px 0px", "0px -274px"],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.65, 0, 0.35, 1),
            },
          ),
        }}
      >
        <Img
          name="Homepage (mobile)"
          src={staticFile("hellowokil-home-mobile.png")}
          style={{ display: "block", width: "100%", height: "100%" }}
        />
      </BrowserMockup>
    </AbsoluteFill>
  );
};
