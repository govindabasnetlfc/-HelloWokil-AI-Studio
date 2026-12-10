import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { Shot } from "./Footage";
import { at } from "./timing";
import { DemoTag, SpokenLine } from "./ui";
import { HOOK_ORDER, HookCases } from "./HookCases";

// Opening: the user's four symbolic recordings, cut to the quote (crying woman → "Unknown" messages at
// "blackmail" → a tear at "डर" → a woman walking, then a man behind her at "पछ्याइराको"), voice from
// frame 1. Cuts in hook-symbolic-recordings.mp4: 58, 112, 155, 172 (fitted to take-final2). The threat is shown as typed words, not as a chat. At "headline" the footage freezes and
// only "headline कुर्नुपर्ने हो?" stays, big. Frames are absolute (this scene starts at 0).
const w = (phrase: string, nth = 1): [string, number] => [phrase.split(" ").pop()!, at(phrase, nth)];

export const Hook: React.FC<{ end: number }> = ({ end }) => {
  const f = useCurrentFrame();
  const dar = at("डर");
  const bhanda = at("भन्दा");
  const head = at("headline");
  const frz = ramp(f, head - 2, head + 6, ease.out);
  const quoteOut = interpolate(f, [bhanda - 4, bhanda + 4], [1, 0], clamp);
  // five real cases land on "भन्दा · उनको · serious · उनकै · मृत्युको"
  const times = HOOK_ORDER.map((h) => at(h.word) - 2);
  const caseDim = ramp(f, bhanda - 4, bhanda + 6);
  const allOut = interpolate(f, [head - 3, head + 3], [1, 0], clamp);
  const darkDar = interpolate(f, [dar - 4, dar + 20], [0, 0.18], clamp);
  const bigIn = ramp(f, head, head + 9, ease.out);
  const bigOut = interpolate(f, [end - 9, end], [1, 0], clamp);
  const bigUp = interpolate(f, [end - 9, end], [0, -120], { ...clamp, easing: ease.in });
  return (
    <AbsoluteFill style={{ background: C.ink950 }}>
      <AbsoluteFill style={{ filter: `saturate(${1 - 0.85 * frz}) brightness(${1 - 0.25 * frz})` }}>
        <Shot name="hook-symbolic-recordings" dur={head} zoom={[1.0, 1.06]} freezeAt={head} grade="contrast(1.05) saturate(.9) brightness(.9)" />
      </AbsoluteFill>
      {/* readability: dark top and middle band */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,5,11,.78) 0%, rgba(2,5,11,.6) 30%, rgba(2,5,11,.28) 52%, rgba(2,5,11,.22) 82%, rgba(2,5,11,.55) 100%)" }} />
      <AbsoluteFill style={{ background: "#02050b", opacity: darkDar + 0.5 * frz }} />

      {/* a soft flash on each cut of the recordings */}
      <AbsoluteFill style={{ background: "#fff", opacity: [58, 112, 155, 172].reduce((m, c) => Math.max(m, interpolate(f, [c - 1, c, c + 4], [0, 0.22, 0], clamp)), 0) }} />
      <div style={{ position: "absolute", left: 44, top: 1740, opacity: quoteOut }}>
        <DemoTag at={4}>प्रतीकात्मक भिडियो · घटनाको दृश्य होइन</DemoTag>
      </div>
      <AbsoluteFill style={{ background: "#02050b", opacity: 0.45 * caseDim }} />
      <HookCases times={times} freeze={head} out={end} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 300, opacity: allOut * quoteOut }}>
        <SpokenLine words={[w("नेपालमा"), w("एउटी"), w("महिलाले")]} size={62} weight={700} color={C.text} />
      </div>

      {/* the threat, as she would say it: no chat bubbles, no names */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 470, opacity: allOut * quoteOut }}>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 150, lineHeight: 0.6, color: C.gold, opacity: ramp(f, 46, 56), marginBottom: 6 }}>“</div>
        <SpokenLine words={[["मलाई", at("मलाई")], w("blackmail"), w("गरिरहेको"), w("छ,")]} size={74} align="left" lh={1.3} />
        <div style={{ height: 14 }} />
        <SpokenLine words={[w("मलाई", 2), w("डर"), w("लागिराको"), w("छ,", 2)]} size={74} align="left" lh={1.3} color={C.goldHi} />
        <div style={{ height: 14 }} />
        <SpokenLine words={[w("कोही"), w("व्यक्ति"), w("पछ्याइराको"), ["छ”", at("छ", 3)]]} size={74} align="left" lh={1.3} />
      </div>

      <div style={{ position: "absolute", left: 70, right: 70, top: 1290, opacity: allOut }}>
        <SpokenLine words={[w("भन्दा"), w("उनको"), w("कुरा"), w("serious"), w("हुन")]} size={66} weight={700} />
        <div style={{ height: 10 }} />
        <SpokenLine words={[w("उनकै"), w("मृत्युको")]} size={66} weight={700} color={C.text} />
      </div>

      {/* freeze: only the question */}
      {f >= head - 1 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1180, textAlign: "center", opacity: bigIn * bigOut, transform: `translateY(${(1 - bigIn) * 30 + bigUp}px)` }}>
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 168, letterSpacing: -4, color: C.goldHi, textShadow: "0 10px 50px rgba(0,0,0,.6)" }}>headline</div>
          <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 124, lineHeight: 1.15, color: "#fff", opacity: ramp(f, at("कुर्नुपर्ने") - 1, at("कुर्नुपर्ने") + 8), textShadow: "0 10px 50px rgba(0,0,0,.6)" }}>
            कुर्नुपर्ने हो?
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
