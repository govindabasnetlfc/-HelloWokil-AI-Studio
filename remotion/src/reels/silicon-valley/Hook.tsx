import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { A } from "./assets";
import { DataLines, MediaAt, Tag, TechBg, V, has, useShake } from "./kit";
import { at } from "./timing";

// S01 (v3) "सरकारको सपना अर्बौँको Data Center, जनताको सपना खोला तर्न एउटा सानो पुल। बस्!"
// Frame 0 is the owner's pick from Herne Katha (Bidhya Chapagain): children and an adult crossing a
// fast river in a tuin, full screen. Over it floats the government's dream, a glowing data-centre
// "billboard". On "जनताको" the billboard flies away; the source's close shot plays at full width
// (so every face in the basket stays in frame), the words build under it, a gold bridge is drawn on
// "पुल", and "बस्!" lands as a stamp.
export const hookCues = () => ({
  sarkar: at("सरकारको सपना"),
  arbau: at("अर्बौँको"),
  data: at("Data Center"),
  janta: at("जनताको सपना"),
  khola: at("खोला"),
  tarna: at("तर्न"),
  euta: at("एउटा सानो"),
  sano: at("सानो पुल"),
  pul: at("पुल"),
  bas: at("बस्!"),
  end: at("नेपालमा अब") - 4,
});

const CUT = Math.round(3.575 * 30); // the source's own cut from the wide shot to the close shot
const CARD_TOP = 400;
const CARD_H = Math.round((1080 * 1368) / 1900);

const Pop: React.FC<{ f: number; a: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ f, a, children, style }) => {
  const p = ramp(f, a, a + 8, ease.snap);
  if (f < a) return null;
  return (
    <span style={{ display: "inline-block", opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 26}px) scale(${interpolate(p, [0, 1], [1.3, 1])})`, ...style }}>
      {children}
    </span>
  );
};

// Gold line drawing of a small suspension bridge (symbol, not a real place).
const Bridge: React.FC<{ p: number }> = ({ p }) => {
  const hangers = Array.from({ length: 21 }, (_, i) => 90 + i * 45);
  const cableY = (x: number) => {
    // two towers at 300 and 780; sag between, lower ends at the banks
    if (x < 300) return interpolate(x, [60, 300], [150, 40]);
    if (x > 780) return interpolate(x, [780, 1020], [40, 150]);
    const t = (x - 540) / 240;
    return 40 + 70 * (1 - t * t);
  };
  const cable = Array.from({ length: 97 }, (_, i) => 60 + i * 10).map((x, i) => `${i ? "L" : "M"} ${x} ${cableY(x)}`).join(" ");
  const dash = { strokeDasharray: 1, strokeDashoffset: 1 - p };
  return (
    <svg width={1080} height={200} viewBox="0 0 1080 200" style={{ position: "absolute", left: 0, top: 1500, filter: "drop-shadow(0 0 14px rgba(232,185,84,.7))" }}>
      <path d="M 40 170 L 1040 170" stroke="#FFE2A0" strokeWidth={8} strokeLinecap="round" pathLength={1} style={dash} fill="none" />
      <path d="M 300 175 L 300 30 M 780 175 L 780 30" stroke="#E8B954" strokeWidth={10} strokeLinecap="round" pathLength={1} style={dash} fill="none" />
      <path d={cable} stroke="#E8B954" strokeWidth={5} fill="none" pathLength={1} style={dash} />
      {hangers.map((x, i) => {
        const hp = ramp(p, i / 26, i / 26 + 0.3);
        return hp > 0 ? <path key={x} d={`M ${x} ${cableY(x)} L ${x} ${cableY(x) + (170 - cableY(x)) * hp}`} stroke="#B8862F" strokeWidth={3} /> : null;
      })}
      {/* water under it */}
      <path d={`M 0 192 ${Array.from({ length: 28 }, (_, i) => `q 20 ${i % 2 ? 8 : -8} 40 0`).join(" ")}`} stroke="rgba(156,239,255,.5)" strokeWidth={3} fill="none" pathLength={1} style={dash} />
    </svg>
  );
};

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const c = hookCues();
  const wide = f < CUT;
  const away = ramp(f, c.janta - 4, c.janta + 7, ease.in); // the billboard flies off
  const bridge = ramp(f, c.pul - 2, c.pul + 18, ease.inOut);
  const stamp = ramp(f, c.bas, c.bas + 7, ease.snap);
  const shake = useShake([c.bas + 2], 14, 10);
  const push = interpolate(f, [0, CUT], [1.0, 1.08], clamp);
  const cyanGlow = "0 0 36px rgba(52,214,255,.75), 0 0 80px rgba(52,214,255,.3)";

  return (
    <AbsoluteFill style={{ backgroundColor: "#06101d", overflow: "hidden", transform: `translate(${shake.x}px, ${shake.y}px)` }}>
      {/* the people's reality: the tuin over the river */}
      {has(A.uTuin) ? (
        <>
          <MediaAt a={0} b={CUT} src={A.uTuin} grade="warm" zoom={[1.0 * push, 1.02 * push]} pos="42% 50%" />
          <MediaAt a={CUT} b={c.end + 8} src={A.uTuin} grade="warm" zoom={[1.25, 1.3]} from={3.575} blur={26} />
        </>
      ) : null}
      <AbsoluteFill style={{ background: wide ? "linear-gradient(180deg, rgba(4,10,20,.55) 0%, rgba(4,10,20,.05) 40%, rgba(4,10,20,.1) 75%, rgba(4,10,20,.55) 100%)" : "rgba(4,10,20,.45)" }} />
      {!wide && has(A.uTuin) ? (
        <div style={{ position: "absolute", left: 0, width: 1080, top: CARD_TOP, height: CARD_H, overflow: "hidden", boxShadow: "0 0 0 2px rgba(232,185,84,.6), 0 30px 70px rgba(0,0,0,.6)" }}>
          <MediaAt a={CUT} b={c.end + 8} src={A.uTuin} grade="warm" zoom={[1.0, 1.05]} from={3.575} />
        </div>
      ) : null}

      {/* the government's dream: a glowing data-centre billboard */}
      {away < 1 ? (
        <div style={{ position: "absolute", left: 70, top: 150, width: 940, height: 560, borderRadius: 34, overflow: "hidden", border: "2px solid rgba(156,239,255,.6)", boxShadow: "0 0 50px rgba(52,214,255,.45), 0 40px 90px rgba(0,0,0,.6)", transform: `translateY(${-away * 900}px) scale(${1 - away * 0.25}) rotate(${-away * 5}deg)`, opacity: 1 - away * 0.3 }}>
          <TechBg glow={1.2} />
          {has(A.dcAisle) ? <MediaAt a={0} b={c.janta + 14} src={A.dcAisle} grade="tech" zoom={[1.1, 1.2]} /> : null}
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,8,20,.75) 0%, rgba(2,8,20,.35) 45%, rgba(2,8,20,.8) 100%)" }} />
          <DataLines speed={1.4} opacity={0.5} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 36, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 60, color: V.cyanHi, textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>सरकारको सपना</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 100, lineHeight: 1.1 }}>
            <Pop f={f} a={c.arbau - 2} style={{ backgroundImage: "linear-gradient(180deg, #FFE2A0, #E8B954 60%, #B8862F)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 18px rgba(232,185,84,.55))" }}>
              अर्बौँको
            </Pop>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 128, letterSpacing: 2, color: "#eafcff", textShadow: cyanGlow, whiteSpace: "nowrap" }}>
            <Pop f={f} a={c.data - 2}>DATA CENTER</Pop>
          </div>
          <div style={{ position: "absolute", left: 24, bottom: 20, padding: "4px 12px 6px", borderRadius: 10, background: "rgba(6,11,24,.62)", border: "1px solid rgba(255,255,255,.2)", color: "#C9D3E6", fontFamily: F.dev, fontWeight: 600, fontSize: 20 }}>प्रतिनिधिमूलक दृश्य</div>
        </div>
      ) : null}

      {/* the people's dream */}
      {f >= c.janta + 6 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 255, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 84, color: V.warm, textShadow: "0 8px 30px rgba(0,0,0,.75)" }}>
          <Pop f={f} a={c.janta + 6}>जनताको सपना</Pop>
        </div>
      ) : null}
      {!wide ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: CARD_TOP + CARD_H + 30, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 70, color: "#fff", textShadow: "0 8px 26px rgba(0,0,0,.7)", display: "flex", justifyContent: "center", gap: 20 }}>
            <Pop f={f} a={c.khola}>खोला</Pop>
            <Pop f={f} a={c.tarna}>तर्न</Pop>
            <Pop f={f} a={c.euta}>एउटा</Pop>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: CARD_TOP + CARD_H + 122, display: "flex", justifyContent: "center" }}>
            <Pop f={f} a={c.sano} style={{ padding: "4px 30px 14px", background: V.yellow, borderRadius: 16, transform: "rotate(-2deg)", fontFamily: F.dev, fontWeight: 800, fontSize: 80, color: "#2a1a05", boxShadow: "0 14px 34px rgba(0,0,0,.5)" }}>
              सानो {f >= c.pul ? "पुल" : ""}
            </Pop>
          </div>
          {bridge > 0 ? <Bridge p={bridge} /> : null}
        </>
      ) : null}

      {/* "बस्!" */}
      {stamp > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1700, display: "flex", justifyContent: "center", opacity: Math.min(1, stamp * 1.6) }}>
          <div style={{ padding: "0 44px 16px", borderRadius: 22, border: "8px solid #ff5a4f", color: "#ff5a4f", background: "rgba(20,4,6,.55)", fontFamily: F.dev, fontWeight: 800, fontSize: 130, lineHeight: 1.15, transform: `rotate(-6deg) scale(${interpolate(stamp, [0, 1], [1.8, 1])})`, textShadow: "0 0 24px rgba(255,90,79,.5)" }}>
            बस्!
          </div>
        </div>
      ) : null}

      <Tag at={-8} top={84} left={36}>स्रोत: हेर्ने कथा (विद्या चापागाईं)</Tag>
    </AbsoluteFill>
  );
};
