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
const TYPING = ["01-empty", "02-typed", "03-typed", "04-typed", "05-typed", "06-typed", "07-typed", "08-typed", "09-typed"];

// Page coordinates (780 px wide page) of the search field and the "खोज्नुहोस्" button centres.
const FIELD = { x: 304, y: 1314 };
const BUTTON = { x: 611, y: 1314 };

// Shared moments, also used for sound effects and the results scene.
export const demoMoments = (c: CueFrames) => {
  const focusAt = Math.min(c.search.end + 2, c.typeWord.start);
  // The quote marks are spoken as silence; keystrokes follow the 8 letters of अंशबण्डा.
  const keys = (c.typeWord.chars ?? []).slice(1, 9);
  const submitAt = Math.min(c.typeCommand.end + 1, c.readJudgment.start - 4);
  return { focusAt, keys, submitAt };
};

const Ripple: React.FC<{ at: number; frame: number; x: number; y: number }> = ({ at, frame, x, y }) => {
  const p = progress(frame, at, 14);
  if (frame < at || p >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 70,
        top: y - 70,
        width: 140,
        height: 140,
        borderRadius: "50%",
        border: `4px solid ${colors.brass}`,
        scale: 0.2 + 0.8 * p,
        opacity: 1 - p,
      }}
    />
  );
};

export const HomepageDemo: React.FC<{ cues: CueFrames }> = ({ cues }) => {
  const f = useCurrentFrame();
  const { focusAt, keys, submitAt } = demoMoments(cues);
  const enter = progress(f, cues.demo.start, 16);

  // Starts slightly smaller (clear of the top-right logo), then zooms to the search box
  // while "नजिर खोजमा" is spoken; ends at the same framing as Reel1Opening.
  const zoomLen = Math.max(cues.search.end - cues.search.start + 6, 27);
  const z = progress(f, cues.search.start - 3, zoomLen, easeInOut);
  const scale = 0.9 + (1.48 - 0.9) * z;

  let shown = -1;
  if (f >= focusAt) shown = 0;
  keys.forEach((k, i) => {
    if (f >= k) shown = i + 1;
  });

  // While the field is focused the site hides its bottom bar, which uncovers the
  // first of its own example results (for "जग्गा खिचोला"). Dim everything outside the
  // search card so that example is not read as a result for "अंशबण्डा".
  const spot = progress(f, focusAt - 8, 8);

  // A fingertip that taps the field, then the "खोज्नुहोस्" button.
  const fingerIn = progress(f, focusAt - 10, 8);
  const toButton = progress(f, submitAt - 10, 8, easeInOut);
  const fingerOut = progress(f, submitAt + 6, 8);
  const fingerX = interpolate(toButton, [0, 1], [FIELD.x, BUTTON.x]);
  const fingerY = interpolate(toButton, [0, 1], [FIELD.y, BUTTON.y]) + 40 * (1 - fingerIn);
  const press = Math.max(1 - Math.abs(f - focusAt) / 3, 1 - Math.abs(f - submitAt) / 3, 0);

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
          transform: `perspective(2200px) rotateX(${(1 - enter) * 12}deg)`,
          scale: interpolate(enter, [0, 1], [0.96, 1]) * scale,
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
            style={{ position: "absolute", left: 0, top: 1250, width: 780, height: 438, opacity: shown === i ? 1 : 0 }}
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
        <div style={{ position: "absolute", left: 0, right: 0, top: 1612, bottom: 0, backgroundColor: colors.ink950, opacity: spot }} />
        <Ripple at={focusAt} frame={f} x={FIELD.x} y={FIELD.y} />
        <Ripple at={submitAt} frame={f} x={BUTTON.x} y={BUTTON.y} />
        <div
          style={{
            position: "absolute",
            left: fingerX - 26,
            top: fingerY - 26,
            width: 52,
            height: 52,
            borderRadius: "50%",
            backgroundColor: "rgba(255, 255, 255, 0.85)",
            border: "3px solid rgba(217, 183, 121, 0.9)",
            boxShadow: "0 8px 22px rgba(4, 10, 24, 0.5)",
            opacity: fingerIn * (1 - fingerOut),
            scale: 1 - 0.18 * press,
          }}
        />
      </BrowserMockup>
    </AbsoluteFill>
  );
};
