import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { LOGO_SRC } from "../traffic-jam/Chrome";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { Shot } from "./Footage";
import { at, endOf } from "./timing";
import { DemoTag, SpokenLine } from "./ui";

// Ending, made interactive. "महिलाले नेपालमा खुलेर बाँच्न कहिले पाउने?": the question builds word by
// word; on "कहिले" a year counter spins and never lands, and a "सुरक्षा" loading bar stalls. Then
// "यहाँ खुलेर बाँच्ने त अपराधीहरू पो छन् नेपालमा।": two panels, a woman behind a locked window (her
// lock shakes on "खुलेर" and holds) and a hooded figure outside whose lock springs open on
// "अपराधीहरू". Illustrations, no real people. Frames ABSOLUTE.
const NP_DIG = "०१२३४५६७८९";
const np = (n: number) => String(n).replace(/\d/g, (d) => NP_DIG[+d]);

const Lock: React.FC<{ open: number; shake?: number; color: string; size?: number }> = ({ open, shake = 0, color, size = 120 }) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 100 125" style={{ overflow: "visible", transform: `rotate(${shake}deg)` }}>
    <g transform={`translate(${open * 22} ${-open * 18}) rotate(${open * 28} 72 48)`}>
      <path d="M28 55 V36 a22 22 0 0 1 44 0 V55" fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" />
    </g>
    <rect x={14} y={52} width={72} height={62} rx={12} fill={color} />
    <circle cx={50} cy={78} r={8} fill="#0b1222" />
    <rect x={46} y={80} width={8} height={18} rx={3} fill="#0b1222" />
  </svg>
);

const Woman: React.FC = () => (
  <svg width={220} height={300} viewBox="0 0 220 300">
    <path d="M70 70 C70 20 150 20 150 70 C152 110 160 140 168 160 L52 160 C60 140 68 110 70 70 Z" fill="#1a1f2b" />
    <circle cx={110} cy={74} r={36} fill="#2a2f3c" />
    <path d="M60 300 C62 220 70 175 110 168 C150 175 158 220 160 300 Z" fill="#2a2f3c" />
    <path d="M78 176 C96 200 124 200 142 176 L150 190 C128 214 92 214 70 190 Z" fill="#7a1f2b" opacity={0.9} />
  </svg>
);

const Hooded: React.FC<{ stride: number }> = ({ stride }) => (
  <svg width={220} height={330} viewBox="0 0 220 330">
    <path d={`M92 240 L${78 - stride} 326 L${96 - stride} 326 L108 250 Z`} fill="#0a0c12" />
    <path d={`M118 240 L${132 + stride} 326 L${150 + stride} 326 L126 246 Z`} fill="#0a0c12" />
    <path d="M60 250 C60 170 72 130 110 124 C148 130 160 170 160 250 Z" fill="#11141c" />
    <path d="M72 120 C70 50 150 50 148 120 C140 136 80 136 72 120 Z" fill="#11141c" />
    <ellipse cx={110} cy={104} rx={24} ry={22} fill="#05060a" />
  </svg>
);

export const Ending: React.FC<{ from: number; end: number }> = ({ from, end }) => {
  const f = useCurrentFrame();
  const q = at("महिलाले नेपालमा");
  const kahile = at("कहिले");
  const last = at("यहाँ खुलेर");
  const khuler = at("खुलेर बाँच्ने");
  const apr = at("अपराधीहरू");
  const cut = last - 6;
  const inP = ramp(f, from, from + 10);
  const qOut = interpolate(f, [cut - 6, cut], [1, 0], clamp);
  const fadeBlack = interpolate(f, [end - 12, end], [0, 1], clamp);
  // part 1: spinning years and a stalled loading bar
  const spin = ramp(f, kahile - 2, kahile + 6);
  const yr = 2083 + Math.floor(Math.max(0, f - kahile) * 0.9);
  const qMark = ramp(f, at("पाउने?") + 4, at("पाउने?") + 10);
  const load = Math.min(0.12, ramp(f, q, q + 20) * 0.12) + 0.006 * Math.sin(f / 3);
  // part 2: the two panels
  const pIn = ramp(f, cut, cut + 10, ease.out);
  const shake = f >= khuler - 2 && f < khuler + 14 ? Math.sin((f - khuler) * 1.6) * 9 * (1 - (f - khuler) / 14) : 0;
  const pop = ramp(f, apr - 1, apr + 8, ease.out);
  const burst = interpolate(f, [apr, apr + 14], [0, 1], clamp);
  const walk = Math.max(0, f - apr);
  const jus = ramp(f, endOf("छन्") + 4, endOf("छन्") + 14, ease.out);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {f < cut + 2 && (
        <AbsoluteFill style={{ opacity: inP * qOut }}>
          <Sequence from={from} layout="none">
            <Shot name="kathmandu-night-street-lights-crowd-from-behind" from={4.6} dur={cut - from} rate={0.8} zoom={[1.08, 1.14]} grade="contrast(1.06) saturate(.6) brightness(.5)" />
          </Sequence>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,5,11,.7), rgba(2,5,11,.35) 40%, rgba(2,5,11,.8))" }} />
          <div style={{ position: "absolute", left: 70, right: 70, top: 300 }}>
            <SpokenLine words={[["महिलाले", at("महिलाले नेपालमा")], ["नेपालमा", at("नेपालमा खुलेर")]]} size={84} weight={800} />
            <div style={{ height: 8 }} />
            <SpokenLine words={[["खुलेर", at("खुलेर बाँच्न")], ["बाँच्न", at("बाँच्न कहिले")], ["कहिले", at("कहिले")], ["पाउने?", at("पाउने?")]]} size={84} weight={800} color={C.goldHi} />
          </div>
          {/* the year counter that never lands */}
          <div style={{ position: "absolute", left: 140, right: 140, top: 720, padding: "34px 40px 38px", borderRadius: 36, background: "linear-gradient(160deg, rgba(255,255,255,.14), rgba(255,255,255,.05))", backdropFilter: "blur(18px)", border: "1.5px solid rgba(255,255,255,.22)", textAlign: "center", opacity: spin, transform: `scale(${0.92 + 0.08 * spin})` }}>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 34, color: C.text }}>सुरक्षित भएर बाँच्न पाउने साल</div>
            <div style={{ position: "relative", height: 170, overflow: "hidden", marginTop: 10 }}>
              {[-1, 0, 1].map((k) => {
                const sub = (f * 0.9) % 1;
                return (
                  <div key={k} style={{ position: "absolute", left: 0, right: 0, top: 10 + (k + sub) * 150, fontFamily: F.dev, fontWeight: 800, fontSize: 150, lineHeight: 1, color: k === 0 ? "#fff" : "rgba(255,255,255,.25)", filter: `blur(${k === 0 ? 1.5 : 3}px)`, opacity: 1 - qMark }}>
                    {np(yr - k)}
                  </div>
                );
              })}
              <div style={{ position: "absolute", left: 0, right: 0, top: 10, fontFamily: F.dev, fontWeight: 800, fontSize: 150, lineHeight: 1, color: C.goldHi, opacity: qMark, transform: `scale(${1.3 - 0.3 * qMark})` }}>?</div>
            </div>
            <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: C.textDim, whiteSpace: "nowrap" }}>सुरक्षा</div>
              <div style={{ flex: 1, height: 18, borderRadius: 9, background: "rgba(255,255,255,.12)", overflow: "hidden" }}>
                <div style={{ width: `${load * 100}%`, height: "100%", borderRadius: 9, background: "#ff8a80" }} />
              </div>
              <div style={{ width: 30, height: 30, borderRadius: "50%", border: "4px solid rgba(255,255,255,.2)", borderTopColor: C.goldHi, transform: `rotate(${f * 14}deg)` }} />
            </div>
            <div style={{ marginTop: 10, fontFamily: F.dev, fontWeight: 600, fontSize: 26, color: C.textDim, textAlign: "left" }}>लोड हुँदैछ…</div>
          </div>
        </AbsoluteFill>
      )}
      {f >= cut - 2 && (
        <AbsoluteFill style={{ opacity: ramp(f, cut - 2, cut + 6), background: `radial-gradient(90% 60% at 50% 55%, #121a2e, ${C.ink950} 80%)` }}>
          <div style={{ position: "absolute", left: 70, right: 70, top: 260 }}>
            <SpokenLine words={[["यहाँ", at("यहाँ खुलेर")], ["खुलेर", at("खुलेर बाँच्ने")], ["बाँच्ने", at("बाँच्ने त")], ["त", at("त अपराधीहरू")]]} size={80} weight={800} />
            <div style={{ height: 6 }} />
            <SpokenLine words={[["अपराधीहरू", at("अपराधीहरू")], ["पो", at("पो छन्")], ["छन्", at("छन् नेपालमा।")], ["नेपालमा।", endOf("छन्")]]} size={80} weight={800} color="#ff8a80" />
          </div>
          {/* two panels */}
          {[0, 1].map((i) => {
            const left = i === 0;
            const d = left ? 0 : 5;
            const pi = ramp(f, cut + d, cut + d + 10, ease.out);
            return (
              <div key={i} style={{ position: "absolute", left: left ? 60 : 560, top: 720, width: 460, height: 720, borderRadius: 30, overflow: "hidden", opacity: pIn * pi, transform: `translateY(${(1 - pi) * 50}px)`, background: left ? "linear-gradient(180deg, #1b2235, #0d1220)" : "linear-gradient(180deg, #0e1424, #1a1410)", border: `2px solid ${left ? "rgba(255,138,128,.55)" : "rgba(232,185,84,.55)"}`, boxShadow: "0 40px 90px -30px rgba(0,0,0,.85)" }}>
                {left ? (
                  <>
                    {/* window with bars, her inside */}
                    <div style={{ position: "absolute", left: 60, top: 70, width: 340, height: 420, borderRadius: 12, background: "radial-gradient(70% 60% at 50% 40%, #e9c27a, #8a5a2a)", overflow: "hidden" }}>
                      <div style={{ position: "absolute", left: 60, top: 120 }}><Woman /></div>
                      {[0, 1, 2, 3].map((k) => <div key={k} style={{ position: "absolute", left: 30 + k * 90, top: 0, width: 12, height: 420, background: "#2a2f3c" }} />)}
                    </div>
                    <div style={{ position: "absolute", left: 170, top: 400 }}><Lock open={0} shake={shake} color="#ff8a80" size={120} /></div>
                  </>
                ) : (
                  <>
                    {/* street, lamp, the hooded figure walking free */}
                    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 200, background: "#151a24" }} />
                    <div style={{ position: "absolute", left: 340, top: 60, width: 10, height: 460, background: "#2a2f3c" }} />
                    <div style={{ position: "absolute", left: 300, top: 40, width: 90, height: 36, borderRadius: 18, background: "#ffe2a0", boxShadow: "0 0 80px 30px rgba(255,226,160,.35)" }} />
                    <div style={{ position: "absolute", left: 40 + walk * 2.2, top: 230 }}><Hooded stride={Math.sin(walk / 3) * 14 * Math.min(1, walk / 4)} /></div>
                    <div style={{ position: "absolute", left: 300, top: 400, transform: `scale(${1 + 0.15 * Math.sin(burst * Math.PI)})` }}><Lock open={pop} color={C.goldHi} size={120} /></div>
                    {burst > 0 && burst < 1 && (
                      <div style={{ position: "absolute", left: 360 - 90, top: 470 - 90, width: 180, height: 180, borderRadius: "50%", border: `4px solid ${C.goldHi}`, opacity: 1 - burst, transform: `scale(${0.4 + burst * 1.4})` }} />
                    )}
                  </>
                )}
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 40, color: left ? "#ff8a80" : C.goldHi }}>
                  {left ? "महिला · ताला भित्र" : "अपराधी · खुलेआम"}
                </div>
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1462, textAlign: "center", fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: C.textDim, opacity: pIn }}>चित्र प्रतीकात्मक</div>
          {/* the user's line: Justice for Aakriti Shah, after the last word */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1530, display: "flex", justifyContent: "center", opacity: jus, transform: `translateY(${(1 - jus) * 30}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "16px 34px 18px 18px", borderRadius: 999, background: "rgba(6,11,24,.75)", border: `2px solid ${C.goldHi}`, boxShadow: "0 0 50px rgba(232,185,84,.25)" }}>
              <Img src={staticFile("reels/women-safety/photos/aakriti.jpg")} style={{ width: 84, height: 84, borderRadius: "50%", objectFit: "cover", objectPosition: "50% 25%", filter: "grayscale(1)", border: "3px solid #fff" }} />
              <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 52, letterSpacing: -1, color: C.goldHi }}>Justice for Aakriti Shah</div>
            </div>
          </div>
        </AbsoluteFill>
      )}
      {f < cut + 2 && (
        <div style={{ position: "absolute", left: 44, top: 1700, opacity: qOut }}>
          <DemoTag at={from + 6}>काठमाडौं · फाइल फुटेज (Pexels)</DemoTag>
        </div>
      )}
      <AbsoluteFill style={{ background: "#000", opacity: fadeBlack }} />
    </AbsoluteFill>
  );
};

// Silent logo reveal after the half-second of silence.
export const LogoReveal: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 2, fps, config: { damping: 18, stiffness: 120 } });
  const sweep = interpolate(f, [6, 40], [-30, 130], clamp);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(80% 50% at 50% 46%, rgba(32,53,102,.85), ${C.ink950} 75%)`, opacity: ramp(f, 0, 8, ease.out) }}>
      <AbsoluteFill style={{ background: `linear-gradient(115deg, rgba(232,185,84,0) ${sweep - 12}%, rgba(255,226,160,.14) ${sweep}%, rgba(232,185,84,0) ${sweep + 12}%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center" }}>
        <Img src={LOGO_SRC} style={{ width: 520, height: "auto", opacity: Math.min(1, s * 1.4), transform: `scale(${0.86 + 0.14 * s})`, filter: "drop-shadow(0 24px 50px rgba(0,0,0,.55))" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: ramp(f, 8, 18), transform: `translateY(${(1 - ramp(f, 8, 20, ease.out)) * 24}px)` }}>
        <Img src={staticFile("reels/women-safety/photos/aakriti.jpg")} style={{ width: 150, height: 150, borderRadius: "50%", objectFit: "cover", objectPosition: "50% 25%", filter: "grayscale(1)", border: `4px solid ${C.goldHi}` }} />
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 64, letterSpacing: -1, color: C.goldHi }}>Justice for Aakriti Shah</div>
      </div>
    </AbsoluteFill>
  );
};
