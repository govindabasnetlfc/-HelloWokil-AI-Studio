import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts, glass } from "../brand";
import type { TimedCaption } from "../reels/narration-timing";

// Glass captions (at most two lines). Each word types on at its spoken timestamp,
// the word being spoken is brass (unless accentCurrent is false, for reels that keep a single
// highlight on screen), and a caret follows the newest word.
// Whole words only: Devanagari letters are never split.
export const KaraokeCaptions: React.FC<{ captions: TimedCaption[]; bottom?: number; accentCurrent?: boolean; hidden?: boolean }> = ({
  captions,
  bottom = 200,
  accentCurrent = true,
  hidden = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const current = captions.find((c) => ms >= c.startMs && ms < c.endMs);
  if (!current || hidden) return null;

  const toF = (t: number) => (t / 1000) * fps;
  const start = toF(current.startMs);
  const end = toF(current.endMs);
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const box = Math.min(interpolate(frame, [start, start + 5], [0, 1], clamp), interpolate(frame, [end - 5, end], [1, 0], clamp));

  const words = current.words;
  const spokenUpTo = words ? words.filter((w) => ms >= w.startMs).length - 1 : -1;
  const speaking = words ? ms < words[words.length - 1].endMs : false;
  const caretOn = speaking && Math.floor(frame / 8) % 2 === 0;

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: bottom }}>
      <div
        style={{
          ...glass,
          backgroundColor: "rgba(11, 20, 40, 0.55)",
          borderRadius: 24,
          maxWidth: 940,
          padding: "16px 32px 20px",
          fontFamily: fonts.sans,
          fontWeight: 600,
          fontSize: 46,
          lineHeight: 1.45,
          textAlign: "center",
          textWrap: "balance",
          color: colors.onInk,
          opacity: box,
          translate: `0px ${interpolate(box, [0, 1], [10, 0])}px`,
        }}
      >
        {words
          ? words.map((w, i) => {
              const ws = toF(w.startMs);
              const shown = interpolate(frame, [ws - 1, ws + 3], [0, 1], clamp);
              const isCurrent = ms >= w.startMs && ms < w.endMs + 120;
              return (
                <span key={i}>
                  <span
                    style={{
                      display: "inline-block",
                      opacity: shown,
                      translate: `0px ${interpolate(shown, [0, 1], [8, 0])}px`,
                      color: isCurrent && accentCurrent ? colors.brass : colors.onInk,
                      position: "relative",
                    }}
                  >
                    {w.text}
                    {i === spokenUpTo && caretOn ? (
                      <span
                        style={{
                          position: "absolute",
                          right: -10,
                          top: "18%",
                          height: "64%",
                          width: 4,
                          borderRadius: 2,
                          backgroundColor: colors.brass,
                        }}
                      />
                    ) : null}
                  </span>
                  {i < words.length - 1 ? " " : null}
                </span>
              );
            })
          : current.text}
      </div>
    </AbsoluteFill>
  );
};
