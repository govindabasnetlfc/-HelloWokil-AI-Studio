import { AbsoluteFill, useCurrentFrame } from "remotion";
import { colors, fonts, glass } from "../../brand";
import type { CueFrames } from "../narration-timing";
import { clamp, pop, ramp, rampIO, type Moments } from "./layout";
import { interpolate } from "remotion";

// Scene 1 (hook, from the first frame): "प्रत्येक व्यक्ति", then the line "प्रत्येक नागरिक"
// rises over it. "प्रत्येक" never moves; only the second word changes. Whole words only:
// the outgoing word slides out under a word-sized mask, letters are never split.
const MAIN_TOP = 760;
const LINE_H = 200;
const MAIN_SIZE = 132;

const Row: React.FC<{
  word: "व्यक्ति" | "नागरिक";
  prefixOpacity?: number;
  wordShift?: number; // px the word slides inside its masked cell
  masked?: boolean;
}> = ({ word, prefixOpacity = 1, wordShift = 0, masked = false }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      gap: 34,
      fontFamily: fonts.serif,
      fontWeight: 700,
      fontSize: MAIN_SIZE,
      lineHeight: 1.5,
      height: LINE_H,
    }}
  >
    <span style={{ color: colors.paper, opacity: prefixOpacity }}>प्रत्येक</span>
    {/* Both words share one grid cell, so the cell (and "प्रत्येक") never changes width. */}
    <span style={{ display: "grid", overflow: masked ? "hidden" : "visible", height: LINE_H, alignItems: "center" }}>
      {(["व्यक्ति", "नागरिक"] as const).map((w) => (
        <span
          key={w}
          style={{
            gridArea: "1 / 1",
            color: colors.brass,
            visibility: w === word ? "visible" : "hidden",
            translate: `0px ${w === word ? wordShift : 0}px`,
            textAlign: "left",
          }}
        >
          {w}
        </span>
      ))}
    </span>
  </div>
);

const Chip: React.FC<{ children: React.ReactNode; appear: number }> = ({ children, appear }) => (
  <span
    style={{
      ...glass,
      borderRadius: 22,
      padding: "6px 30px 12px",
      fontFamily: fonts.serif,
      fontWeight: 700,
      fontSize: 62,
      color: colors.paper,
      opacity: Math.min(1, appear * 1.4),
      scale: String(interpolate(appear, [0, 1], [0.85, 1])),
      display: "inline-block",
    }}
  >
    {children}
  </span>
);

export const HookWords: React.FC<{ c: CueFrames; m: Moments }> = ({ c, m }) => {
  const f = useCurrentFrame();
  const kicker = c.hook.words!;
  const same = c.sameMeaning.words!;
  const swapAt = c.hookCitizen.start;
  const rise = rampIO(f, swapAt + 4, swapAt + 16); // line 2 moves up over line 1
  const line2In = ramp(f, swapAt - 2, swapAt + 4);
  const exit = rampIO(f, m.hookOutAt, m.hookOutAt + 12);
  const intro = interpolate(f, [0, 18], [1.04, 1], clamp);

  return (
    <AbsoluteFill style={{ opacity: 1 - exit, translate: `0px ${-60 * exit}px` }}>
      {/* Kicker, word by word with the voice ("हामी" is already on the first frame). */}
      <div
        style={{
          position: "absolute",
          top: MAIN_TOP - 120,
          width: "100%",
          textAlign: "center",
          fontFamily: fonts.sans,
          fontWeight: 600,
          fontSize: 50,
          color: colors.onInk2,
        }}
      >
        {kicker.map((w, i) => (
          <span key={i} style={{ opacity: ramp(f, w.start - 2, w.start + 3), marginRight: 16, display: "inline-block" }}>
            {w.text}
          </span>
        ))}
      </div>

      <div style={{ position: "absolute", top: MAIN_TOP, width: "100%", scale: String(intro) }}>
        {/* Line 1: "प्रत्येक व्यक्ति"; its second word leaves under the mask as line 2 arrives. */}
        <Row word="व्यक्ति" masked wordShift={-LINE_H * rise} />
        {/* Line 2: "प्रत्येक नागरिक" rises from below onto the same baseline. */}
        {f >= swapAt - 2 ? (
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, translate: `0px ${(1 - rise) * (LINE_H + 10)}px`, opacity: line2In }}>
            <Row word="नागरिक" prefixOpacity={1 - ramp(f, swapAt + 10, swapAt + 16)} />
          </div>
        ) : null}
      </div>

      {/* "दुवैको अर्थ उस्तै होला": व्यक्ति = नागरिक ? (the answer is not given here). */}
      <div
        style={{
          position: "absolute",
          top: MAIN_TOP + LINE_H + 110,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 26,
        }}
      >
        <Chip appear={pop(f, same[0].start)}>व्यक्ति</Chip>
        <span
          style={{
            fontFamily: fonts.sans,
            fontWeight: 700,
            fontSize: 84,
            color: colors.brass,
            opacity: ramp(f, same[2].start - 2, same[2].start + 4),
            scale: String(
              interpolate(pop(f, same[2].start), [0, 1], [0.6, 1]) + (f >= m.neqAt ? interpolate(f - m.neqAt, [0, 4, 10], [0, 0.35, 0], clamp) : 0),
            ),
          }}
        >
          {/* "यही एक शब्दले छुट्याउँछ": the voice says the words differ, so = becomes ≠ here. */}
          {f >= m.neqAt ? "≠" : "="}
        </span>
        <Chip appear={pop(f, same[0].start + 4)}>नागरिक</Chip>
        <span
          style={{
            fontFamily: fonts.sans,
            fontWeight: 700,
            fontSize: 84,
            color: colors.brass,
            opacity: ramp(f, same[3].start - 2, same[3].start + 4) * (1 - ramp(f, m.neqAt - 2, m.neqAt + 4)),
            scale: String(interpolate(pop(f, same[3].start), [0, 1], [0.6, 1])),
          }}
        >
          ?
        </span>
      </div>
    </AbsoluteFill>
  );
};
