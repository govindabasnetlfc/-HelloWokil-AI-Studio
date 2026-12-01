import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { colors, easeInOut, easeOut } from "../../brand";
import { BrowserMockup } from "../../components/BrowserMockup";
import type { CueFrames } from "../narration-timing";

const progress = (frame: number, start: number, duration: number, easing = easeOut) =>
  interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

// Real capture only: the homepage screenshot (as in Reel1Opening) and the
// keystroke-by-keystroke strip from scripts/capture-homepage-typing.cjs.
// Each strip replaces the screenshot from 1875 px down (page y 1250 at 780 px wide);
// above that line the captures are pixel-identical.
const TYPING = [
  "01-empty",
  "02-typed",
  "03-typed",
  "04-typed",
  "05-typed",
  "06-typed",
  "07-typed",
  "08-typed",
  "09-typed",
];

export const HomepageDemo: React.FC<{ cues: CueFrames }> = ({ cues }) => {
  const f = useCurrentFrame();
  const enter = progress(f, cues.demo.start, 10);

  // Zoom to the search box while "नजिर खोजमा" is spoken (same move as Reel1Opening).
  const zoomLen = Math.max(cues.search.end - cues.search.start + 6, 27);
  const z = progress(f, cues.search.start - 3, zoomLen, easeInOut);

  // Field is tapped and cleared after "खोजमा", then one keystroke per step while "‘अंशबण्डा’" is spoken.
  const typeStart = cues.typeWord.start;
  const typeLen = Math.max(cues.typeWord.end - typeStart, 16);
  const focusAt = Math.min(cues.search.end + 2, typeStart);
  let shown = -1;
  if (f >= focusAt) shown = 0;
  if (f >= typeStart) shown = Math.min(8, 1 + Math.floor(((f - typeStart) / typeLen) * 8));

  // While the field is focused the site hides its bottom bar, which uncovers the
  // first of its own example results (for "जग्गा खिचोला"). Dim everything outside the
  // search card so that example is not read as a result for "अंशबण्डा".
  // Fully dark by the frame the field is focused (that is when the bar disappears).
  const spot = progress(f, focusAt - 8, 8);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <BrowserMockup
        name="HelloWokil homepage"
        url="hellowokil.com"
        contentWidth={780}
        aspectRatio={390 / 844}
        style={{
          backgroundColor: colors.ink900,
          borderColor: "rgba(217, 183, 121, 0.35)",
          borderWidth: 2,
          borderStyle: "solid",
          borderRadius: 28,
          transformOrigin: "402px 1335px",
          scale: interpolate(enter, [0, 1], [0.97, 1]) * (1 + 0.48 * z),
          translate: `0px ${-274 * z}px`,
        }}
      >
        <Img
          name="Homepage (mobile)"
          src={staticFile("hellowokil-home-mobile.png")}
          style={{ display: "block", width: "100%", height: "100%" }}
        />
        {TYPING.map((name, i) => (
          <Img
            key={name}
            src={staticFile(`reels/moot-court/typing/${name}.png`)}
            style={{
              position: "absolute",
              left: 0,
              top: 1250,
              width: 780,
              height: 438,
              opacity: shown === i ? 1 : 0,
            }}
          />
        ))}
        {/* Spotlight hole: the search card from its top (CSS y 573) to below the last example chip (CSS y 802). */}
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 1142,
            width: 700,
            height: 462,
            borderRadius: 52,
            boxShadow: `0 0 0 2400px rgba(11, 20, 40, ${0.95 * spot})`,
          }}
        />
        {/* Below the hole the example result would still be faintly legible: cover it fully. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1612,
            bottom: 0,
            backgroundColor: colors.ink950,
            opacity: spot,
          }}
        />
      </BrowserMockup>
    </AbsoluteFill>
  );
};
