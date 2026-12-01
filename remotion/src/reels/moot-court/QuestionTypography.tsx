import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { colors, easeInOut, easeOut, fonts } from "../../brand";
import type { CueFrames } from "../narration-timing";

const progress = (frame: number, start: number, duration: number, easing = easeOut) =>
  interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

// The big question. Opening: the whole question is readable from frame 0, and
// "कुन प्रकरणले" grows big and bold when it is spoken. Ending: "कुन प्रकरण?" returns
// in the same type and position, then moves up when the note is mentioned.
const BIG_Y = 772; // centre of the big phrase, shared by opening and ending
const BIG_SIZE = 150;

const Line: React.FC<{ y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, children, style }) => (
  <div
    style={{
      position: "absolute",
      left: 60,
      right: 60,
      top: y,
      translate: "0px -50%",
      textAlign: "center",
      fontFamily: fonts.serif,
      lineHeight: 1.35,
      ...style,
    }}
  >
    {children}
  </div>
);

const BigPhrase: React.FC<{ text: string; size: number; weight: number; color: string; underline: number }> = ({
  text,
  size,
  weight,
  color,
  underline,
}) => (
  <span style={{ position: "relative", display: "inline-block", fontSize: size, fontWeight: weight, color }}>
    {text}
    <span
      style={{
        position: "absolute",
        left: 0,
        bottom: size * 0.02,
        height: Math.max(6, size * 0.055),
        width: `${underline * 100}%`,
        borderRadius: 6,
        backgroundColor: colors.brass,
      }}
    />
  </span>
);

// A word that is faintly visible from the start and lights up when it is spoken.
const LitWord: React.FC<{ text: string; at: number; frame: number; always?: boolean }> = ({ text, at, frame, always }) => {
  const lit = always ? 1 : progress(frame, at - 1, 6);
  return (
    <span
      style={{
        display: "inline-block",
        opacity: 0.24 + 0.76 * lit,
        translate: `0px ${(1 - lit) * 8}px`,
        filter: `blur(${(1 - lit) * 1.5}px)`,
      }}
    >
      {text}
    </span>
  );
};

export const OpeningQuestion: React.FC<{ cues: CueFrames }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const grow = progress(frame, cues.kunPrakaranle.start - 2, 12);
  const underline = progress(frame, cues.kunPrakaranle.start + 8, 14);
  const exit = progress(frame, cues.caseName.start - 2, 10, easeInOut);
  // Words of the spoken question: तपाईंको तर्कलाई फैसलाको | कुन प्रकरणले | आधार दिन्छ?
  const w = cues.question.words ?? [];
  const word = (i: number, always = false) => (
    <LitWord text={w[i]?.text ?? ""} at={w[i]?.start ?? 0} frame={frame} always={always} />
  );

  return (
    <AbsoluteFill style={{ opacity: 1 - exit, translate: `0px ${-50 * exit}px` }}>
      <Line y={interpolate(grow, [0, 1], [630, 556])} style={{ fontSize: 64, fontWeight: 600, color: colors.onInk }}>
        {word(0, true)} {word(1, true)} {word(2)}
      </Line>
      <Line y={interpolate(grow, [0, 1], [720, BIG_Y])} style={{ opacity: 0.24 + 0.76 * grow }}>
        <BigPhrase
          text="कुन प्रकरणले"
          size={interpolate(grow, [0, 1], [64, BIG_SIZE])}
          weight={interpolate(grow, [0, 1], [600, 700])}
          color={interpolateColors(grow, [0, 1], [colors.onInk, colors.brass])}
          underline={underline}
        />
      </Line>
      <Line y={interpolate(grow, [0, 1], [810, 984])} style={{ fontSize: 64, fontWeight: 600, color: colors.onInk }}>
        {word(5)} {word(6)}
      </Line>
    </AbsoluteFill>
  );
};

export const EndingQuestion: React.FC<{ cues: CueFrames }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const enter = progress(frame, cues.finalQuestion.start - 2, 12);
  const underline = progress(frame, cues.finalQuestion.start + 6, 12);
  const up = progress(frame, cues.lookAtNote.start, 16, easeInOut);

  return (
    <AbsoluteFill style={{ opacity: enter }}>
      <Line y={interpolate(up, [0, 1], [BIG_Y, 420])} style={{ scale: interpolate(enter, [0, 1], [0.92, 1]) }}>
        <BigPhrase
          text="कुन प्रकरण?"
          size={interpolate(up, [0, 1], [BIG_SIZE, 96])}
          weight={700}
          color={colors.brass}
          underline={underline}
        />
      </Line>
    </AbsoluteFill>
  );
};
