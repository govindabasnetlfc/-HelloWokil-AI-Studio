import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Flash } from "../traffic-jam/Chrome";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { A } from "./assets";
import { DataLines, MediaAt, Tag, TechBg, V, has, useShake } from "./kit";
import { at } from "./timing";

// S01 (v3.1) "सरकारको सपना अर्बौँको Data Center, जनताको सपना खोला तर्न एउटा सानो पुल। बस्!"
// Part 1, the government's dream: a data-centre aisle full screen (AI-generated stock, labelled) with
// big kinetic type on each spoken word. Part 2, from "जनताको": a flash cut to the owner's Herne Katha
// clip, the tuin over the river full screen and clearly visible (wide shot only, played at 0.85× so the source's close shot never comes in); the words sit in the top band over
// the river, a gold bridge is drawn on "पुल" over the water below the basket, and "बस्!" lands
// beside "सानो पुल" as a stamp.
export const hookCues = () => ({
  sarkar: at("सरकारको सपना"),
  arbau: at("अर्बौँको"),
  data: at("Data Center"),
  center: at("Center"),
  janta: at("जनताको सपना"),
  khola: at("खोला"),
  tarna: at("तर्न"),
  euta: at("एउटा सानो"),
  sano: at("सानो पुल"),
  pul: at("पुल"),
  bas: at("बस्!"),
  end: at("नेपालमा अब") - 4,
});

const Pop: React.FC<{ f: number; a: number; children: React.ReactNode; style?: React.CSSProperties; from0?: boolean }> = ({ f, a, children, style, from0 }) => {
  const p = from0 ? 1 : ramp(f, a, a + 8, ease.snap);
  if (!from0 && f < a) return null;
  return (
    <span style={{ display: "inline-block", opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 30}px) scale(${interpolate(p, [0, 1], [1.35, 1])})`, filter: `blur(${(1 - p) * 6}px)`, ...style }}>
      {children}
    </span>
  );
};

// Gold line drawing of a small suspension bridge (a symbol, not a real place).
const Bridge: React.FC<{ p: number; top: number }> = ({ p, top }) => {
  const hangers = Array.from({ length: 21 }, (_, i) => 90 + i * 45);
  const cableY = (x: number) => {
    if (x < 300) return interpolate(x, [60, 300], [150, 40]);
    if (x > 780) return interpolate(x, [780, 1020], [40, 150]);
    const t = (x - 540) / 240;
    return 40 + 70 * (1 - t * t);
  };
  const cable = Array.from({ length: 97 }, (_, i) => 60 + i * 10).map((x, i) => `${i ? "L" : "M"} ${x} ${cableY(x)}`).join(" ");
  const dash = { strokeDasharray: 1, strokeDashoffset: 1 - p };
  return (
    <svg width={1080} height={200} viewBox="0 0 1080 200" style={{ position: "absolute", left: 0, top, filter: "drop-shadow(0 0 14px rgba(232,185,84,.8)) drop-shadow(0 4px 10px rgba(0,0,0,.6))" }}>
      <path d="M 40 170 L 1040 170" stroke="#FFE2A0" strokeWidth={9} strokeLinecap="round" pathLength={1} style={dash} fill="none" />
      <path d="M 300 175 L 300 30 M 780 175 L 780 30" stroke="#E8B954" strokeWidth={11} strokeLinecap="round" pathLength={1} style={dash} fill="none" />
      <path d={cable} stroke="#E8B954" strokeWidth={6} fill="none" pathLength={1} style={dash} />
      {hangers.map((x, i) => {
        const hp = ramp(p, i / 26, i / 26 + 0.3);
        return hp > 0 ? <path key={x} d={`M ${x} ${cableY(x)} L ${x} ${cableY(x) + (170 - cableY(x)) * hp}`} stroke="#E8B954" strokeWidth={3.5} /> : null;
      })}
    </svg>
  );
};

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const c = hookCues();
  const gov = f < c.janta;
  const bridge = ramp(f, c.pul - 2, c.pul + 18, ease.inOut);
  const stamp = ramp(f, c.bas, c.bas + 7, ease.snap);
  const shake = useShake([c.bas + 2], 14, 10);
  const cyanGlow = "0 0 40px rgba(52,214,255,.8), 0 0 100px rgba(52,214,255,.35), 0 10px 30px rgba(0,0,0,.6)";

  if (gov) {
    // the government's dream
    const push = interpolate(f, [0, c.janta], [1.0, 1.1], clamp);
    return (
      <AbsoluteFill style={{ backgroundColor: V.techBg, overflow: "hidden" }}>
        <TechBg glow={1.3} />
        {has(A.dcDolly) ? <MediaAt a={0} b={c.janta} src={A.dcDolly} grade="tech" zoom={[1.0 * push, 1.04 * push]} /> : <MediaAt a={0} b={c.janta} src={A.dcAisle} grade="tech" zoom={[1.1, 1.2]} />}
        <AbsoluteFill style={{ background: "radial-gradient(80% 55% at 50% 48%, rgba(2,8,20,.15), rgba(2,8,20,.7) 100%)" }} />
        <AbsoluteFill style={{ background: "rgba(20,90,160,.16)", mixBlendMode: "screen" }} />
        <DataLines speed={1.6} opacity={0.55} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 124, color: V.cyanHi, textShadow: "0 8px 30px rgba(0,0,0,.7)" }}>
          <Pop f={f} a={0} from0>सरकारको सपना</Pop>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 680, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 220, lineHeight: 1.15 }}>
          <Pop f={f} a={c.arbau - 2} style={{ backgroundImage: "linear-gradient(180deg, #FFF1C9, #E8B954 55%, #B8862F)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 24px rgba(232,185,84,.6)) drop-shadow(0 10px 20px rgba(0,0,0,.6))" }}>
            अर्बौँको
          </Pop>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 990, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 290, lineHeight: 1, letterSpacing: 4, color: "#eafcff", textShadow: cyanGlow }}>
          <Pop f={f} a={c.data - 2}>DATA</Pop>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1270, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 222, lineHeight: 1, letterSpacing: 4, color: V.cyan, textShadow: cyanGlow }}>
          <Pop f={f} a={c.center - 2}>CENTER</Pop>
        </div>
        <Tag at={-8} top={84} left={36}>AI-निर्मित दृश्य · प्रतिनिधिमूलक</Tag>
      </AbsoluteFill>
    );
  }

  // the people's dream: the tuin over the river, full screen
  const k = f - c.janta;
  const punch = interpolate(k, [0, 8], [1.12, 1.0], { ...clamp, easing: ease.out }) * interpolate(f, [c.janta, c.end], [1.0, 1.06], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#06101d", overflow: "hidden", transform: `translate(${shake.x}px, ${shake.y}px)` }}>
      {has(A.uTuin) ? <MediaAt a={c.janta} b={c.end + 8} src={A.uTuin} grade="warm" zoom={[punch, punch]} pos="42% 50%" rate={0.85} /> : null}
      {/* dark bands top and bottom keep the words readable; the basket in the middle stays clear */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,10,20,.82) 0%, rgba(4,10,20,.55) 22%, rgba(4,10,20,0) 34%, rgba(4,10,20,0) 80%, rgba(4,10,20,.55) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 160, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 96, color: V.warm, textShadow: "0 8px 30px rgba(0,0,0,.8)" }}>
        <Pop f={f} a={c.janta}>जनताको सपना</Pop>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 76, color: "#fff", textShadow: "0 8px 26px rgba(0,0,0,.8)", display: "flex", justifyContent: "center", gap: 22 }}>
        <Pop f={f} a={c.khola}>खोला</Pop>
        <Pop f={f} a={c.tarna}>तर्न</Pop>
        <Pop f={f} a={c.euta}>एउटा</Pop>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center", alignItems: "center", gap: 36 }}>
        <Pop f={f} a={c.sano} style={{ padding: "4px 32px 14px", background: V.yellow, borderRadius: 16, transform: "rotate(-2deg)", fontFamily: F.dev, fontWeight: 800, fontSize: 88, color: "#2a1a05", boxShadow: "0 14px 34px rgba(0,0,0,.5)" }}>
          सानो {f >= c.pul ? "पुल" : ""}
        </Pop>
        {stamp > 0 ? (
          <div style={{ padding: "0 34px 12px", borderRadius: 20, border: "7px solid #ff5a4f", color: "#ff5a4f", background: "rgba(20,4,6,.6)", fontFamily: F.dev, fontWeight: 800, fontSize: 104, lineHeight: 1.15, opacity: Math.min(1, stamp * 1.6), transform: `rotate(-8deg) scale(${interpolate(stamp, [0, 1], [1.8, 1])})`, textShadow: "0 0 24px rgba(255,90,79,.5)" }}>
            बस्!
          </div>
        ) : null}
      </div>
      {/* the bridge they ask for, drawn over the water under the basket */}
      {bridge > 0 ? <Bridge p={bridge} top={1690} /> : null}
      <Flash at={c.janta} dur={8} max={0.7} />
      <Tag at={c.janta} top={84} left={36}>स्रोत: हेर्ने कथा (विद्या चापागाईं)</Tag>
    </AbsoluteFill>
  );
};
