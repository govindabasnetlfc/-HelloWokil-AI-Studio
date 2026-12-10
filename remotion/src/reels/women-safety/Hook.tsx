import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { Shot } from "./Footage";
import { at } from "./timing";
import { DemoTag, SpokenLine } from "./ui";
import { HOOK_ORDER, HookCases } from "./HookCases";

// Opening: the user's four symbolic recordings (hook-rec-*.mp4), cut on the spoken words: a crying
// woman → "Unknown" messages at "blackmail" → a tear at "डर" → a woman walking at "कोही"; at
// "पछ्याइराको" the frame splits, her on top and a man walking behind on the same path below, both at
// once; from "भन्दा" the man fills the frame under the cases. At "headline" the footage freezes and
// only "headline कुर्नुपर्ने हो?" stays, big. Frames are absolute (this scene starts at 0).
const hookCuts = () => {
  const c1 = at("मलाई") + 4;
  const c2 = at("मलाई", 2) + 4;
  const c3 = at("कोही") + 2;
  const split = at("पछ्याइराको") - 2;
  const join = at("भन्दा") + 2;
  return { c1, c2, c3, split, join };
};

const GRADE = "contrast(1.05) saturate(.9) brightness(.9)";
// two framed cards side by side in the lower half: her walking, and the man behind her on the same path
const FollowCard: React.FC<{ f: number; at: number; out: number; x: number; label: string; children: React.ReactNode }> = ({ f, at: a, out, x, label, children }) => {
  const i = ramp(f, a, a + 9, ease.out);
  const o = 1 - ramp(f, out, out + 8, ease.in);
  return (
    <div style={{ position: "absolute", left: x, top: 960, width: 470, opacity: i * o, transform: `translateY(${(1 - i) * 60}px) scale(${0.94 + 0.06 * i})` }}>
      <div style={{ position: "relative", width: 470, height: 700, borderRadius: 18, overflow: "hidden", border: "3px solid rgba(232,185,84,.85)", boxShadow: "0 30px 80px -20px rgba(0,0,0,.9)", background: "#05070a" }}>{children}</div>
      <div style={{ marginTop: 14, fontFamily: F.dev, fontWeight: 700, fontSize: 38, color: C.goldHi, textAlign: "center" }}>{label}</div>
    </div>
  );
};

const HookRecordings: React.FC<{ head: number }> = ({ head }) => {
  const f = useCurrentFrame();
  const { c1, c2, c3, split, join } = hookCuts();
  const bgBlur = ramp(f, split, split + 8) * (1 - ramp(f, join, join + 8));
  return (
    <AbsoluteFill>
      {f < c1 && <Shot name="hook-rec-1-crying" dur={c1} zoom={[1.0, 1.05]} grade={GRADE} />}
      {f >= c1 && f < c2 && (
        <Sequence from={c1} layout="none">
          <Shot name="hook-rec-2-messages" dur={c2 - c1} zoom={[1.0, 1.06]} grade={GRADE} />
        </Sequence>
      )}
      {f >= c2 && f < c3 && (
        <Sequence from={c2} layout="none">
          <Shot name="hook-rec-3-tear" dur={c3 - c2} zoom={[1.0, 1.06]} grade={GRADE} />
        </Sequence>
      )}
      {/* her, full frame from "कोही"; blurred behind the cards during the split */}
      {f >= c3 && f < join + 9 && (
        <AbsoluteFill style={{ filter: `blur(${14 * bgBlur}px) brightness(${1 - 0.45 * bgBlur})` }}>
          <Sequence from={c3} layout="none">
            <Shot name="hook-rec-4-woman-walking" dur={join - c3} rate={0.88} zoom={[1.0, 1.05]} grade={GRADE} />
          </Sequence>
        </AbsoluteFill>
      )}
      {/* from "भन्दा": the man behind fills the frame (under the cases), frozen at "headline" */}
      {f >= join && (
        <AbsoluteFill style={{ opacity: ramp(f, join, join + 9) }}>
          <Sequence from={split} layout="none">
            <Shot name="hook-rec-5-man-behind" dur={head - split} freezeAt={head - split} zoom={[1.2, 1.3]} pan={[-120, -40]} grade={GRADE} />
          </Sequence>
        </AbsoluteFill>
      )}
      {f >= split && f < join + 9 && (
        <>
          <FollowCard f={f} at={split} out={join} x={50} label="उनी">
            <Sequence from={c3} layout="none">
              <Shot name="hook-rec-4-woman-walking" dur={join - c3} rate={0.88} zoom={[1.35, 1.45]} panY={[60, 40]} grade={GRADE} />
            </Sequence>
          </FollowCard>
          <FollowCard f={f} at={split + 5} out={join} x={560} label="पछाडि कोही">
            <Sequence from={split} layout="none">
              <Shot name="hook-rec-5-man-behind" dur={join - split + 9} zoom={[1.8, 1.65]} pan={[-238, -180]} panY={[-252, -240]} objectPosition="50% 70%" grade="contrast(1.12) saturate(.9) brightness(1.15)" />
            </Sequence>
          </FollowCard>
        </>
      )}
    </AbsoluteFill>
  );
};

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
        <HookRecordings head={head} />
      </AbsoluteFill>
      {/* readability: dark top and middle band */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,5,11,.78) 0%, rgba(2,5,11,.6) 30%, rgba(2,5,11,.28) 52%, rgba(2,5,11,.22) 82%, rgba(2,5,11,.55) 100%)" }} />
      <AbsoluteFill style={{ background: "#02050b", opacity: darkDar + 0.5 * frz }} />

      {/* a soft flash on each cut of the recordings */}
      <AbsoluteFill style={{ background: "#fff", opacity: [hookCuts().c1, hookCuts().c2, hookCuts().c3].reduce((m, c) => Math.max(m, interpolate(f, [c - 1, c, c + 4], [0, 0.22, 0], clamp)), 0) }} />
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
