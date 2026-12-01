import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { colors, easeInOut, easeOut, fonts, glass } from "../../brand";
import results from "../../../public/reels/moot-court/search/results.json";
import type { CueFrames } from "../narration-timing";
import { demoMoments } from "./HomepageDemo";

const progress = (frame: number, start: number, duration: number, easing = easeOut) =>
  interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

// Real search results for "अंशबण्डा" (scripts/capture-homepage-search.cjs): each card is a
// real crop of the site's result list. Highlights mark exact phrases of that real text;
// their positions come from the page itself (results.json), not from guesses.
const PX = 3; // result-N.png pixels per CSS px
const SIZES = [
  { w: 937, h: 491 },
  { w: 937, h: 500 },
  { w: 937, h: 426 },
];
const W0 = 700; // image width in the overview
const PAD = 14;
const TOP0 = 330;
const GAP = 22;

const boxesFor = (phrase: string) => {
  const r1 = results.results[0].box;
  const found = results.located.find((l) => l.phrase === phrase);
  return (found?.boxes ?? []).map((b) => ({
    x: (b.x - r1.x) * PX,
    y: (b.y - r1.y) * PX,
    w: b.w * PX,
    h: b.h * PX,
  }));
};
const BASIS = boxesFor("कुनै एउटै मापदण्डको आधारमा");
const FACT = boxesFor("बाध्यात्मक कानूनी व्यवस्था नभई");

// Marker sweep over real text: brightens the phrase and draws a brass underline left to right.
const Marker: React.FC<{ boxes: { x: number; y: number; w: number; h: number }[]; start: number; length: number; frame: number }> = ({
  boxes,
  start,
  length,
  frame,
}) => {
  const total = boxes.reduce((s, b) => s + b.w, 0);
  let before = 0;
  return (
    <>
      {boxes.map((b, i) => {
        const from = start + (before / total) * length;
        const len = Math.max(4, (b.w / total) * length);
        before += b.w;
        const p = progress(frame, from, len, easeInOut);
        const glow = progress(frame, start + length, 8);
        return (
          <div key={i} style={{ position: "absolute", left: b.x - 8, top: b.y - 4, height: b.h + 8, width: (b.w + 16) * p }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 10,
                backgroundColor: "rgba(217, 183, 121, 0.30)",
                mixBlendMode: "screen",
                boxShadow: `0 0 ${24 * glow}px rgba(217, 183, 121, ${0.45 * glow})`,
              }}
            />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: -6, height: 6, borderRadius: 3, backgroundColor: colors.brass }} />
          </div>
        );
      })}
    </>
  );
};

export const ResultsScene: React.FC<{ cues: CueFrames }> = ({ cues }) => {
  const f = useCurrentFrame();
  const { submitAt } = demoMoments(cues);
  const back = progress(f, submitAt + 2, 10);
  const exit = progress(f, cues.twoThings.start - 4, 8, easeInOut);
  const chip = progress(f, submitAt + 4, 12);
  const focus = progress(f, cues.matching.start - 2, 16, easeInOut);

  const basisStart = cues.matching.start + 4;
  const basisLen = Math.max(14, cues.matching.end - cues.matching.start);
  const factStart = cues.found.start + 2;
  const factLen = Math.max(14, cues.found.end - cues.found.start);

  // Overview layout: three cards stacked; then the first one comes forward.
  let y = TOP0;
  const layout = SIZES.map((s) => {
    const h = (s.h * W0) / s.w + 2 * PAD;
    const top = y;
    y += h + GAP;
    return { top, h };
  });

  return (
    <AbsoluteFill style={{ opacity: 1 - exit }}>
      <AbsoluteFill
        style={{ backgroundColor: `rgba(8, 14, 30, ${0.6 * back})`, backdropFilter: `blur(${18 * back}px)` }}
      />
      {/* Query and the real result count, as shown by the site. */}
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div
          style={{
            ...glass,
            position: "absolute",
            top: 210,
            borderRadius: 999,
            padding: "14px 30px 16px",
            display: "flex",
            alignItems: "center",
            gap: 18,
            fontFamily: fonts.sans,
            fontWeight: 600,
            fontSize: 40,
            color: colors.onInk,
            opacity: chip * (1 - focus * 0.15),
            translate: `0px ${(1 - chip) * -30}px`,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ color: colors.brass }}>‘{results.word}’</span>
          <span style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.onInk3 }} />
          <span>{results.count?.text}</span>
        </div>
      </AbsoluteFill>
      {SIZES.map((s, i) => {
        const enter = progress(f, submitAt + 6 + i * 6, 14);
        const isFirst = i === 0;
        // Focus: the first result scales to 1.4x and centres; the others move down and fade.
        const scale = isFirst ? 1 + 0.4 * focus : 1;
        const targetTop = isFirst ? interpolate(focus, [0, 1], [layout[i].top, 560]) : layout[i].top + 420 * focus;
        const fade = isFirst ? 1 : 1 - 0.8 * focus;
        return (
          <div
            key={i}
            style={{
              ...glass,
              position: "absolute",
              left: (1080 - (W0 + 2 * PAD)) / 2,
              top: targetTop,
              width: W0 + 2 * PAD,
              padding: PAD,
              boxSizing: "border-box",
              transformOrigin: "50% 0%",
              scale: scale * interpolate(enter, [0, 1], [0.94, 1]),
              translate: `0px ${(1 - enter) * 140}px`,
              opacity: enter * fade,
              filter: `blur(${(1 - enter) * 10 + (isFirst ? 0 : 4 * focus)}px)`,
              zIndex: isFirst ? 2 : 1,
            }}
          >
            <div style={{ position: "relative", width: W0, height: (s.h * W0) / s.w, overflow: "hidden", borderRadius: 18 }}>
              <div style={{ position: "absolute", left: 0, top: 0, width: s.w, height: s.h, scale: W0 / s.w, transformOrigin: "0 0" }}>
                <Img src={staticFile(`reels/moot-court/search/result-${i + 1}.png`)} style={{ display: "block", width: s.w, height: s.h }} />
                {isFirst ? (
                  <>
                    <Marker boxes={BASIS} start={basisStart} length={basisLen} frame={f} />
                    <Marker boxes={FACT} start={factStart} length={factLen} frame={f} />
                  </>
                ) : null}
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const resultsMoments = (c: CueFrames) => ({
  basisAt: c.matching.start + 4,
  factAt: c.found.start + 2,
});
