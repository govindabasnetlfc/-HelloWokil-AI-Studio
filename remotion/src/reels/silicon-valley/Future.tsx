import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import { A } from "./assets";
import { DataLines, Media, MediaAt, Tag, TechBg, V, has } from "./kit";
import { at, scenes } from "./timing";
import { GovChat } from "./Chat";

// S13 "सरकार, देशको future बनाउँदै गर्दा हाम्रो present पनि अलिकति सहज बनाइदिनुस् न।"
// FUTURE (glass, cyan) above PRESENT (Kathmandu street, warm); on "सहज" the seam dissolves and the
// two words meet: "FUTURE पनि · PRESENT पनि".
export const futureCues = () => {
  const s = scenes();
  return {
    from: s.future,
    to: s.rocket,
    sarkar: at("सरकार, देशको"),
    desh: at("देशको"),
    future: at("future"),
    present: at("present"),
    sahaj: at("सहज बनाइदिनुस्"),
    na: at("बनाइदिनुस्"),
  };
};

export const Future: React.FC = () => {
  const f = useCurrentFrame();
  const c = futureCues();
  const open = ramp(f, c.desh - 4, c.desh + 12, ease.inOut);
  const merge = ramp(f, c.sahaj - 4, c.sahaj + 16, ease.inOut);
  const fut = ramp(f, c.future, c.future + 9, ease.snap);
  const pre = ramp(f, c.present, c.present + 9, ease.snap);
  const seam = 960;
  return (
    <AbsoluteFill style={{ background: V.techBg, overflow: "hidden" }}>
      {/* PRESENT (bottom) */}
      <AbsoluteFill style={{ clipPath: `inset(${(seam * (1 - merge)) * open + (1 - open) * 1920}px 0 0 0)` }}>
        <MediaAt a={c.from} b={c.to} src={A.ktmRoad} grade="warm" zoom={[1.15, 1.25]} fallback={<AbsoluteFill style={{ background: "#c7a77a" }} />} />
        <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(40,24,8,${0.35 + merge * 0.3}) 0%, rgba(30,18,6,.55) 100%)` }} />
      </AbsoluteFill>
      {/* FUTURE (top) */}
      <AbsoluteFill style={{ clipPath: `inset(0 0 ${(1920 - seam) * open * (1 - merge) + merge * 1920}px 0)` }}>
        <TechBg glow={1.2} />
        <MediaAt a={c.from} b={c.to} src={A.uCampus} grade="cool" zoom={[1.15, 1.25]} panY={[-40, 40]} from={6.4} fallback={<Media src={A.svAerial} grade="tech" zoom={[1.1, 1.2]} dur={c.to - c.from} />} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,8,20,.4), rgba(2,8,20,.65))" }} />
        <DataLines speed={1} opacity={0.6} seed={11} />
        {has(A.uCampus) ? <Tag at={c.from + 2} top={84} left={36}>प्रतिनिधिमूलक दृश्य</Tag> : null}
      </AbsoluteFill>
      {merge > 0 ? <AbsoluteFill style={{ background: `radial-gradient(70% 40% at 50% 50%, rgba(232,185,84,${0.25 * merge}), rgba(0,0,0,0) 70%)` }} /> : null}
      {open > 0 && merge < 1 ? (
        <div style={{ position: "absolute", left: 0, top: seam - 4, height: 8, width: 1080 * open, background: `linear-gradient(90deg, ${V.cyan}, #fff 50%, ${V.amber})`, boxShadow: `0 0 24px ${V.cyan}`, opacity: 1 - merge }} />
      ) : null}

      <GovChat at={c.sarkar - 4} out={c.present - 8} top={770} words={[["सरकार,", c.sarkar], ["🙏", c.sarkar + 10]]} seen={c.sarkar + 14} typing={[c.sarkar + 18, c.future + 14]} ghost={c.future + 16} />

      {/* the two words: apart, then together */}
      {fut > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: interpolate(merge, [0, 1], [520, 700]), textAlign: "center", opacity: Math.min(1, fut * 1.5), transform: `scale(${interpolate(fut, [0, 1], [1.4, 1])})` }}>
          <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 170, letterSpacing: 2, color: "#eafcff", textShadow: "0 0 40px rgba(52,214,255,.75)" }}>FUTURE</span>
          {merge > 0 ? <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 96, color: V.cyanHi, opacity: merge }}> पनि</span> : null}
        </div>
      ) : null}
      {pre > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: interpolate(merge, [0, 1], [1230, 960]), textAlign: "center", opacity: Math.min(1, pre * 1.5), transform: `scale(${interpolate(pre, [0, 1], [1.4, 1])})` }}>
          <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 170, letterSpacing: 2, color: "#fff4e2", textShadow: "0 0 30px rgba(255,150,60,.6), 0 10px 30px rgba(0,0,0,.6)" }}>PRESENT</span>
          {merge > 0 ? <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 96, color: V.amber, opacity: merge }}> पनि</span> : null}
        </div>
      ) : null}
      {merge > 0.3 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 890, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 70, color: "#FFE2A0", opacity: ramp(f, c.sahaj + 4, c.sahaj + 14) }}>+</div>
      ) : null}
    </AbsoluteFill>
  );
};
