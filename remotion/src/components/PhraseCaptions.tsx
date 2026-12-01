import type { Caption } from "@remotion/captions";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "../brand";

// Phrase-level captions (at most two lines), timed from the narration.
// Shown above the bottom of the frame; scenes keep their key UI above y = 1530.
export const PhraseCaptions: React.FC<{ captions: Caption[]; bottom?: number }> = ({
  captions,
  bottom = 200,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const current = captions.find((c) => ms >= c.startMs && ms < c.endMs);
  if (!current) return null;

  const start = (current.startMs / 1000) * fps;
  const end = (current.endMs / 1000) * fps;
  const opacity = Math.min(
    interpolate(frame, [start, start + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(frame, [end - 4, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: bottom }}>
      <div
        style={{
          maxWidth: 920,
          padding: "14px 30px 18px",
          borderRadius: 20,
          backgroundColor: "rgba(11, 20, 40, 0.84)",
          border: "1px solid rgba(217, 183, 121, 0.28)",
          color: colors.onInk,
          fontFamily: fonts.sans,
          fontWeight: 600,
          fontSize: 46,
          lineHeight: 1.45,
          textAlign: "center",
          textWrap: "balance",
          opacity,
          translate: `0px ${interpolate(opacity, [0, 1], [8, 0])}px`,
        }}
      >
        {current.text}
      </div>
    </AbsoluteFill>
  );
};
