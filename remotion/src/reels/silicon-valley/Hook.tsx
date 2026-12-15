import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Flash } from "../traffic-jam/Chrome";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { A } from "./assets";
import { DataLines, MediaAt, Tag, TechBg, V, has, useShake } from "./kit";
import { at } from "./timing";

// S01 (v3.1) "सरकारको सपना अर्बौँको Data Center, जनताको सपना खोला तर्न एउटा सानो पुल। बस्!"
// Part 1, the government's dream: a data-centre aisle full screen (AI-generated stock, labelled) with
// big kinetic type on each spoken word. Transition (v3.1b): the aisle glitches on the end of "Center", then
// cracks along a jagged seam of gold light; the two halves fly apart with sparks and the tuin pushes in from
// behind. Part 2, from "जनताको": the owner's Herne Katha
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
export const Bridge: React.FC<{ p: number; top: number }> = ({ p, top }) => {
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

// Jagged crack across the screen (deterministic), shared by the two halves and the light seam.
const CRACK: [number, number][] = [0, 135, 270, 405, 540, 675, 810, 945, 1080].map((x, i) => [x, 1010 - i * 14 + [0, -46, 38, -30, 52, -40, 28, -50, 0][i]]);
const crackPoly = (top: boolean) => {
  const pts = CRACK.map(([x, y]) => `${x}px ${y}px`).join(", ");
  return top ? `polygon(0px 0px, 1080px 0px, ${[...CRACK].reverse().map(([x, y]) => `${x}px ${y}px`).join(", ")})` : `polygon(${pts}, 1080px 1920px, 0px 1920px)`;
};
const SPARKS = Array.from({ length: 34 }, (_, i) => {
  const r = (n: number) => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
  const seg = Math.floor(r(1) * 8), t = r(2);
  const [x0, y0] = CRACK[seg], [x1, y1] = CRACK[seg + 1];
  return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, vx: (r(3) - 0.5) * 46, vy: (r(4) - 0.5) * 60 - 8, size: 3 + r(5) * 6, life: 10 + r(6) * 10 };
});

// The government's dream: data-centre aisle with big kinetic type. gl = glitch amount (0–1).
const GovScene: React.FC<{ f: number; c: ReturnType<typeof hookCues>; videoEnd: number; gl: number }> = ({ f, c, videoEnd, gl }) => {
  const cyanGlow = "0 0 40px rgba(52,214,255,.8), 0 0 100px rgba(52,214,255,.35), 0 10px 30px rgba(0,0,0,.6)";
  const push = interpolate(f, [0, c.janta], [1.0, 1.1], clamp);
  const j = gl > 0 ? Math.sin(f * 91.7) : 0; // per-frame jitter
  const rgb = gl > 0 ? `${-14 * gl * (1 + j)}px 0 rgba(255,30,80,.85), ${14 * gl * (1 - j)}px 0 rgba(0,240,255,.85), ` : "";
  return (
    <AbsoluteFill style={{ backgroundColor: V.techBg, overflow: "hidden", transform: gl > 0 ? `translateX(${j * 18 * gl}px)` : undefined, filter: gl > 0 ? `brightness(${1 + 0.5 * gl * Math.sin(f * 2.3)}) saturate(${1 + gl})` : undefined }}>
      <TechBg glow={1.3} />
      {has(A.dcDolly) ? <MediaAt a={0} b={videoEnd} src={A.dcDolly} grade="tech" zoom={[1.0 * push, 1.04 * push]} /> : <MediaAt a={0} b={videoEnd} src={A.dcAisle} grade="tech" zoom={[1.1, 1.2]} />}
      <AbsoluteFill style={{ background: "radial-gradient(80% 55% at 50% 48%, rgba(2,8,20,.15), rgba(2,8,20,.7) 100%)" }} />
      <AbsoluteFill style={{ background: "rgba(20,90,160,.16)", mixBlendMode: "screen" }} />
      <DataLines speed={1.6} opacity={0.55} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 124, color: V.cyanHi, textShadow: `${rgb}0 8px 30px rgba(0,0,0,.7)` }}>
        <Pop f={f} a={0} from0>सरकारको सपना</Pop>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 680, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 220, lineHeight: 1.15 }}>
        <Pop f={f} a={c.arbau - 2} style={{ backgroundImage: "linear-gradient(180deg, #FFF1C9, #E8B954 55%, #B8862F)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 24px rgba(232,185,84,.6)) drop-shadow(0 10px 20px rgba(0,0,0,.6))" }}>
          अर्बौँको
        </Pop>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 990, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 290, lineHeight: 1, letterSpacing: 4, color: "#eafcff", textShadow: `${rgb}${cyanGlow}`, transform: gl > 0 ? `translateX(${-j * 26 * gl}px)` : undefined }}>
        <Pop f={f} a={c.data - 2}>DATA</Pop>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1270, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 222, lineHeight: 1, letterSpacing: 4, color: V.cyan, textShadow: `${rgb}${cyanGlow}`, transform: gl > 0 ? `translateX(${j * 30 * gl}px)` : undefined }}>
        <Pop f={f} a={c.center - 2}>CENTER</Pop>
      </div>
      {/* glitch: scanlines and two torn horizontal slices */}
      {gl > 0 ? (
        <>
          <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.35) 0 2px, transparent 2px 6px)", opacity: gl }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 700 + ((f * 137) % 700), height: 26 + 40 * gl, background: "rgba(0,240,255,.28)", mixBlendMode: "screen", transform: `translateX(${j * 80}px)` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 300 + ((f * 251) % 1200), height: 14 + 30 * gl, background: "rgba(255,30,80,.28)", mixBlendMode: "screen", transform: `translateX(${-j * 60}px)` }} />
        </>
      ) : null}
      <Tag at={-8} top={84} left={36}>AI-निर्मित दृश्य · प्रतिनिधिमूलक</Tag>
    </AbsoluteFill>
  );
};

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const c = hookCues();
  const gov = f < c.janta;
  const bridge = ramp(f, c.pul - 2, c.pul + 18, ease.inOut);
  const stamp = ramp(f, c.bas, c.bas + 7, ease.snap);
  const shake = useShake([c.bas + 2], 14, 10);

  const SPLIT = 14; // frames the two halves take to leave the screen
  if (gov) {
    // the government's dream; the last 6 frames glitch
    return <GovScene f={f} c={c} videoEnd={c.janta + SPLIT} gl={ramp(f, c.janta - 6, c.janta - 1)} />;
  }

  // the people's dream: the tuin over the river, full screen
  const k = f - c.janta;
  const punch = interpolate(k, [0, SPLIT], [1.35, 1.0], { ...clamp, easing: ease.out }) * interpolate(f, [c.janta, c.end], [1.0, 1.06], clamp);
  const lift = interpolate(k, [0, 10], [0.45, 1], clamp);
  const fly = Math.pow(ramp(k, 2, 12, (t) => t), 1.4); // the halves accelerate apart after a 2-frame crack and are gone by frame 12
  const seam = k < 0 ? 0 : interpolate(k, [0, 1, 5, 11], [0, 1, 0.9, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#06101d", overflow: "hidden", transform: `translate(${shake.x}px, ${shake.y}px)` }}>
      <AbsoluteFill style={{ filter: lift < 1 ? `brightness(${lift})` : undefined }}>
        {has(A.uTuin) ? <MediaAt a={c.janta} b={c.end + 8} src={A.uTuin} grade="warm" zoom={[punch, punch]} pos="42% 50%" rate={0.85} /> : null}
      </AbsoluteFill>
      {/* dark bands top and bottom keep the words readable; the basket in the middle stays clear */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,10,20,.82) 0%, rgba(4,10,20,.55) 22%, rgba(4,10,20,0) 34%, rgba(4,10,20,0) 80%, rgba(4,10,20,.55) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 160, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 96, color: V.warm, textShadow: "0 8px 30px rgba(0,0,0,.8)" }}>
        <Pop f={f} a={c.janta + 5}>जनताको सपना</Pop>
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
      <Tag at={c.janta + 8} top={84} left={36}>स्रोत: हेर्ने कथा (विद्या चापागाईं)</Tag>
      {/* the government's dream cracks: two halves fly apart along the seam */}
      {k < SPLIT ? (
        <>
          <AbsoluteFill style={{ clipPath: crackPoly(true), transform: `translate(${-40 * fly}px, ${-1150 * fly}px) rotate(${-7 * fly}deg)`, transformOrigin: "50% 50%" }}>
            <GovScene f={f} c={c} videoEnd={c.janta + SPLIT} gl={0.4 * (1 - fly)} />
          </AbsoluteFill>
          <AbsoluteFill style={{ clipPath: crackPoly(false), transform: `translate(${40 * fly}px, ${1150 * fly}px) rotate(${6 * fly}deg)`, transformOrigin: "50% 50%" }}>
            <GovScene f={f} c={c} videoEnd={c.janta + SPLIT} gl={0.4 * (1 - fly)} />
          </AbsoluteFill>
        </>
      ) : null}
      {seam > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: seam }}>
          <polyline points={CRACK.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="rgba(232,185,84,.55)" strokeWidth={22 + 120 * fly} strokeLinejoin="round" style={{ filter: "blur(14px)" }} />
          <polyline points={CRACK.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#FFF6DA" strokeWidth={6 + 26 * fly} strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 18px #FFE2A0)" }} />
        </svg>
      ) : null}
      {k >= 0 && k < 22
        ? SPARKS.map((p, i) => {
            const t = k;
            if (t > p.life) return null;
            const o = 1 - t / p.life;
            return <div key={i} style={{ position: "absolute", left: p.x + p.vx * t, top: p.y + p.vy * t + 1.6 * t * t, width: p.size, height: p.size, borderRadius: "50%", background: "#FFE2A0", opacity: o, boxShadow: "0 0 12px 3px rgba(232,185,84,.9)" }} />;
          })
        : null}
      <Flash at={c.janta} dur={4} color="#FFE2A0" max={0.45} />
    </AbsoluteFill>
  );
};
