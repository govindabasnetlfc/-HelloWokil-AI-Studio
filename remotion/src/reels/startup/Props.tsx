import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { L } from "./kit";
import { Word } from "./type";

// Shared props of the startup reel: the idea bulb, the fictional लालपुर्जा, frames for real captures, stage light.

// The idea: a glowing filament bulb. Origin = centre of the glass. on 0…1 = light. size = glass diameter in px.
export const Bulb: React.FC<{ id: string; on?: number; size?: number; f?: number }> = ({ id, on = 1, size = 260, f = 0 }) => {
  const k = size / 200, fl = on * (0.94 + 0.06 * Math.sin(f * 0.9) * Math.sin(f * 0.23));
  return (
    <g transform={`scale(${k})`}>
      <defs>
        <radialGradient id={`${id}-au`}><stop offset="0" stopColor="#fff3c4" stopOpacity={0.95} /><stop offset="0.35" stopColor="#ffd447" stopOpacity={0.42} /><stop offset="1" stopColor="#ffb020" stopOpacity={0} /></radialGradient>
        <radialGradient id={`${id}-gl`} cx={0.42} cy={0.36} r={0.72}><stop offset="0" stopColor={on > 0.5 ? "#fffbe6" : "#dfe8f6"} stopOpacity={0.35 + 0.6 * on} /><stop offset="0.55" stopColor={on > 0.5 ? "#ffd447" : "#9db0cc"} stopOpacity={0.2 + 0.6 * on} /><stop offset="1" stopColor={on > 0.5 ? "#f09a1a" : "#5b6c8a"} stopOpacity={0.42 + 0.4 * on} /></radialGradient>
        <linearGradient id={`${id}-cp`} x1={0} x2={1}><stop offset="0" stopColor="#5d6573" /><stop offset="0.35" stopColor="#dfe5ee" /><stop offset="0.6" stopColor="#9aa4b4" /><stop offset="1" stopColor="#434a57" /></linearGradient>
      </defs>
      {fl > 0.02 && <circle r={330} fill={`url(#${id}-au)`} opacity={fl} />}
      {fl > 0.05 && Array.from({ length: 12 }).map((_, i) => { const a = (i / 12) * Math.PI * 2 + 0.13, r0 = 132 + 6 * Math.sin(f / 7 + i), r1 = r0 + (i % 2 ? 26 : 44); return <path key={i} d={`M ${Math.cos(a) * r0} ${Math.sin(a) * r0} L ${Math.cos(a) * r1} ${Math.sin(a) * r1}`} stroke="#ffe08a" strokeWidth={9} strokeLinecap="round" opacity={a > 1.1 && a < 2.1 ? 0 : fl} />; })}
      <path d="M 0 -100 C 58 -100 100 -58 100 -4 C 100 38 74 58 58 84 C 50 97 48 108 46 122 H -46 C -48 108 -50 97 -58 84 C -74 58 -100 38 -100 -4 C -100 -58 -58 -100 0 -100 Z" fill={`url(#${id}-gl)`} stroke={on > 0.5 ? "#ffe9a8" : "#b9c6da"} strokeWidth={5} />
      <path d="M -26 118 L -34 28 C -30 12 -18 12 -14 28 C -10 44 -2 44 0 28 C 2 12 14 12 18 28 C 22 44 30 40 34 28 L 26 118" fill="none" stroke={on > 0.5 ? "#fff6d0" : "#7a879c"} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" style={fl > 0.3 ? { filter: "drop-shadow(0 0 10px #fff2b0)" } : undefined} />
      <path d="M -62 -40 C -54 -64 -38 -76 -20 -82" fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={10} strokeLinecap="round" />
      <path d="M -48 122 H 48 V 138 L 42 144 L 48 150 V 160 L 42 166 L 46 172 L 30 190 H -30 L -46 172 L -42 166 L -48 160 V 150 L -42 144 L -48 138 Z" fill={`url(#${id}-cp)`} stroke="#2b313c" strokeWidth={2} />
      <path d="M -46 143 L 46 137 M -46 165 L 46 159" stroke="#39404d" strokeWidth={5} opacity={0.7} />
      <path d="M -18 190 H 18 L 10 202 H -10 Z" fill="#252b36" />
    </g>
  );
};

// A fictional लालपुर्जा (land certificate): red board, blank grey bars instead of any personal detail, clearly "नमुना".
// Never the government emblem, a real number or a name. Draws in a 640×860 box; scale with w.
export const Lalpurja: React.FC<{ w?: number; id: string; note?: boolean; style?: React.CSSProperties }> = ({ w = 640, id, note = true, style }) => (
  <svg width={w} height={(w * 860) / 640} viewBox="0 0 640 860" style={{ display: "block", overflow: "visible", ...style }}>
    <defs>
      <linearGradient id={`${id}-r`} x1={0} y1={0} x2={1} y2={1}><stop offset="0" stopColor="#ff4a55" /><stop offset="0.45" stopColor="#d3142a" /><stop offset="1" stopColor="#8d0717" /></linearGradient>
      <linearGradient id={`${id}-p`} x1={0} y1={0} x2={0.4} y2={1}><stop offset="0" stopColor="#fffaf0" /><stop offset="1" stopColor="#f0e2c6" /></linearGradient>
    </defs>
    <rect x={8} y={10} width={632} height={850} rx={20} fill="#4d030d" />
    <rect x={0} y={0} width={632} height={850} rx={20} fill={`url(#${id}-r)`} />
    <rect x={18} y={18} width={596} height={814} rx={12} fill="none" stroke="#ffd447" strokeWidth={4} opacity={0.9} />
    <rect x={28} y={28} width={576} height={794} rx={8} fill="none" stroke="#ffd447" strokeWidth={1.6} opacity={0.7} />
    <text x={316} y={118} textAnchor="middle" fontFamily="Mukta" fontWeight={800} fontSize={92} fill="#fff" style={{ paintOrder: "stroke" }} stroke="#7a0412" strokeWidth={6}>लालपुर्जा</text>
    <text x={316} y={186} textAnchor="middle" fontFamily="Mukta" fontWeight={700} fontSize={29} fill="#ffe08a">जग्गाको कागज</text>
    <rect x={56} y={204} width={520} height={560} rx={8} fill={`url(#${id}-p)`} />
    {/* a plot map: neighbouring fields, one marked */}
    <g transform="translate(76 224)">
      <rect width={480} height={232} rx={6} fill="#e4edcf" stroke="#9c8a5e" strokeWidth={2} />
      <path d="M 0 70 L 170 52 L 330 84 L 480 60 M 0 166 L 150 150 L 318 176 L 480 156 M 150 0 L 170 52 L 150 150 L 164 232 M 330 0 L 330 84 L 318 176 L 336 232" fill="none" stroke="#9c8a5e" strokeWidth={3} />
      <path d="M 170 52 L 330 84 L 318 176 L 150 150 Z" fill="#f0263a" fillOpacity={0.28} stroke="#d3142a" strokeWidth={6} strokeLinejoin="round" />
      <path d="M 0 206 C 120 190 220 224 480 196" fill="none" stroke="#7fb2d8" strokeWidth={12} opacity={0.75} />
    </g>
    {["जग्गाधनी", "ठेगाना", "कित्ता नं.", "क्षेत्रफल"].map((t, i) => (
      <g key={t} transform={`translate(78 ${506 + i * 62})`}>
        <text fontFamily="Mukta" fontWeight={700} fontSize={28} fill="#5c3a22">{t}</text>
        <rect x={150} y={-22} width={[300, 250, 130, 180][i]} height={25} rx={6} fill="#c9b48e" opacity={0.75} />
      </g>
    ))}
    <g transform="translate(486 668) rotate(-14)" opacity={0.78}><circle r={62} fill="none" stroke="#b01226" strokeWidth={6} /><circle r={50} fill="none" stroke="#b01226" strokeWidth={2} /><text textAnchor="middle" y={14} fontFamily="Mukta" fontWeight={800} fontSize={40} fill="#b01226">नमुना</text></g>
    {note && <text x={316} y={804} textAnchor="middle" fontFamily="Mukta" fontWeight={700} fontSize={25} fill="#ffe9c0">काल्पनिक नमुना · वास्तविक कागज होइन</text>}
  </svg>
);

// Dark stage with a coloured spotlight, a soft floor and drifting dust: the ground of the illustrated scenes.
// Five different places for the middle of the reel, all moving, so no two chapters look alike.
export type World = "vault" | "court" | "blueprint" | "void" | "split" | "tunnel";
const Floor: React.FC<{ f: number; c: string; top?: number; v?: number }> = ({ f, c, top = 1120, v = 5 }) => (
  <div style={{ position: "absolute", left: -900, right: -900, top, height: 1500, transformOrigin: "50% 0", transform: "perspective(900px) rotateX(66deg)", backgroundImage: `linear-gradient(${c} 3px, transparent 3px), linear-gradient(90deg, ${c} 3px, transparent 3px)`, backgroundSize: "150px 150px", backgroundPosition: `0 ${(f * v) % 150}px`, maskImage: "linear-gradient(180deg, transparent, #000 45%)", WebkitMaskImage: "linear-gradient(180deg, transparent, #000 45%)" }} />
);
export const Backdrop: React.FC<{ world: World; f: number; heat?: number }> = ({ world, f, heat = 1 }) => {
  if (world === "vault") return (
    <AbsoluteFill style={{ background: "radial-gradient(1000px 900px at 50% 34%, #0f6a55 0%, #084338 45%, #03201c 100%)" }}>
      {[-34, -12, 11, 33].map((r, i) => <div key={i} style={{ position: "absolute", left: 420, top: -500, width: 240, height: 2300, transformOrigin: "50% 0", transform: `rotate(${r + 5 * Math.sin(f / 46 + i * 1.7)}deg)`, background: "linear-gradient(180deg, rgba(255,214,110,.26), rgba(255,214,110,0) 78%)" }} />)}
      <Floor f={f} c="rgba(255,212,100,.32)" />
    </AbsoluteFill>
  );
  if (world === "court") return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #3b1030 0%, #26103d 45%, #0d0820 100%)" }}>
      {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", left: -90 + i * 265 + Math.sin(f / 70) * 22 * (i - 2), top: 210, width: 120, height: 1500, background: "repeating-linear-gradient(90deg, rgba(255,222,190,.17) 0 12px, rgba(255,222,190,.05) 12px 24px)", borderTop: "30px solid rgba(255,222,190,.2)", borderBottom: "30px solid rgba(255,222,190,.2)" }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1130, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 640, lineHeight: 1, color: "transparent", WebkitTextStroke: "4px rgba(255,212,120,.17)", transform: `translateX(${Math.sin(f / 50) * 50}px)` }}>४क</div>
      <AbsoluteFill style={{ background: "radial-gradient(900px 1000px at 50% 44%, rgba(255,120,150,.2), transparent 70%)" }} />
    </AbsoluteFill>
  );
  if (world === "blueprint") return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg, #1463d8 0%, #0c46a8 50%, #072c74 100%)" }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.13) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.13) 2px, transparent 2px), linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)", backgroundSize: "180px 180px, 180px 180px, 36px 36px, 36px 36px", backgroundPosition: `${-f * 0.9}px ${f * 0.5}px` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }} fill="none" stroke="#dcebff" strokeWidth={3} opacity={0.34}>
        <g transform={`translate(930 1500) rotate(${f * 0.5})`}><circle r={250} strokeDasharray="26 18" /><circle r={170} /><path d="M -290 0 H 290 M 0 -290 V 290" /></g>
        <g transform={`translate(110 330) rotate(${-f * 0.4})`}><circle r={190} strokeDasharray="14 14" /><path d="M -120 -120 H 120 V 120 H -120 Z" /></g>
      </svg>
    </AbsoluteFill>
  );
  if (world === "void") return (
    <AbsoluteFill style={{ background: "#050507" }}>
      <div style={{ position: "absolute", left: 540 - 900 + Math.sin(f / 34) * 120, top: -260, width: 1800, height: 2000, clipPath: "polygon(47% 0, 53% 0, 92% 100%, 8% 100%)", background: "linear-gradient(180deg, rgba(255,244,214,.36), rgba(255,244,214,.04) 80%)" }} />
      <Floor f={0} c="rgba(255,255,255,.1)" top={1240} />
    </AbsoluteFill>
  );
  if (world === "split") { const x = 540 + 60 * Math.sin(f / 30); return (
    <AbsoluteFill style={{ background: "#0b3f35" }}>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(115deg, rgba(47,224,160,.13) 0 60px, transparent 60px 150px)", backgroundPosition: `${f * 1.4}px 0` }} />
      <AbsoluteFill style={{ clipPath: `polygon(0 ${1130 + (x - 540)}px, 1080px ${900 - (x - 540)}px, 1080px 1920px, 0 1920px)`, background: "linear-gradient(180deg, #5a2408, #2a1005)" }}><AbsoluteFill style={{ background: "repeating-linear-gradient(-65deg, rgba(255,190,70,.12) 0 60px, transparent 60px 150px)" }} /></AbsoluteFill>
    </AbsoluteFill>
  ); }
  return (
    <AbsoluteFill style={{ background: `radial-gradient(900px 1000px at 50% 46%, rgba(${120 + 90 * Math.min(1, heat / 1.6)},14,40,1) 0%, #3a0716 48%, #12030a 100%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: 9 }).map((_, i) => { const t = ((i + (f * (0.012 + 0.012 * heat))) % 9) / 9, r = 60 + t * t * 1500; return <ellipse key={i} cx={540} cy={880} rx={r * 0.8} ry={r} fill="none" stroke="#ff5468" strokeWidth={2 + 9 * t} opacity={0.42 * Math.sin(Math.PI * Math.min(1, t * 1.15))} transform={`rotate(${f * 0.35 + i * 9} 540 880)`} />; })}</svg>
    </AbsoluteFill>
  );
};

export const Stage: React.FC<{ tone?: "red" | "blue" | "green" | "gold" | "grey"; cx?: number; cy?: number; amount?: number; children?: React.ReactNode; grid?: boolean; world?: World }> = ({ tone = "blue", cx = 50, cy = 42, amount = 1, grid = false, world, children }) => {
  const f = useCurrentFrame();
  if (world) return <AbsoluteFill>{children}</AbsoluteFill>; // its Backdrop is drawn by the Shot, behind the turning camera
  const col = { red: "180,24,44", blue: "49,110,220", green: "24,150,110", gold: "214,150,40", grey: "110,124,150" }[tone];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(1100px 1200px at ${cx}% ${cy}%, rgba(${col},${0.42 * amount}), rgba(${col},0) 70%), linear-gradient(180deg, #0a1a36 0%, #071127 55%, #040916 100%)`, overflow: "hidden" }}>
      {grid && <AbsoluteFill style={{ opacity: 0.16, backgroundImage: "linear-gradient(rgba(169,205,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(169,205,255,.5) 1px, transparent 1px)", backgroundSize: "90px 90px", backgroundPosition: `${f * 0.4}px ${f * 0.25}px`, maskImage: "radial-gradient(700px 900px at 50% 45%, #000, transparent)" }} />}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={(rand(i * 3.7) * 1080 + Math.sin(f / 60 + i) * 26) % 1080} cy={(rand(i * 9.1) * 1920 - f * (0.3 + rand(i) * 0.5) + 19200) % 1920} r={1.4 + rand(i * 2.3) * 2.6} fill="#dfeaff" opacity={0.1 + 0.22 * rand(i * 5.9)} />)}
      </svg>
      {children}
    </AbsoluteFill>
  );
};

// A browser window for real page captures (light chrome, the true address, no invented buttons).
export const Browser: React.FC<{ url: string; w: number; h: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ url, w, h, children, style }) => (
  <div style={{ position: "absolute", width: w, height: h + 64, borderRadius: 26, overflow: "hidden", background: "#fff", boxShadow: "0 50px 120px -30px rgba(0,0,0,.85), 0 0 0 1.5px rgba(255,255,255,.35)", ...style }}>
    <div style={{ height: 64, background: "#e9edf4", display: "flex", alignItems: "center", gap: 10, padding: "0 20px", borderBottom: "1px solid #cfd6e2" }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} style={{ width: 15, height: 15, borderRadius: 9, background: c }} />)}
      <div style={{ flex: 1, marginLeft: 10, height: 40, borderRadius: 20, background: "#fff", display: "flex", alignItems: "center", padding: "0 18px", fontFamily: F.en, fontWeight: 600, fontSize: 22, color: "#33415c", whiteSpace: "nowrap", overflow: "hidden" }}>{url}</div>
    </div>
    <div style={{ position: "relative", width: w, height: h, overflow: "hidden" }}>{children}</div>
  </div>
);

// A plain dark phone around a real 390×844 app capture. w = screen width in px; children sit in screen px.
export const Phone: React.FC<{ w: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => {
  const h = (w * 844) / 390, b = w * 0.032;
  return (
    <div style={{ position: "absolute", width: w + b * 2, height: h + b * 2, borderRadius: w * 0.135, background: "linear-gradient(145deg,#3a4254,#0c1019 40%,#2a3040)", boxShadow: "0 60px 140px -30px rgba(0,0,0,.9), inset 0 0 0 2px rgba(255,255,255,.18)", ...style }}>
      <div style={{ position: "absolute", left: b, top: b, width: w, height: h, borderRadius: w * 0.105, overflow: "hidden", background: "#f5f6f8" }}>{children}</div>
    </div>
  );
};

// Kinetic line: words pop in on their own spoken frames, on one baseline. `t` may hold a line break.
export const Kinetic: React.FC<{ words: { t: string; at: number; c?: string; s?: number }[]; size: number; out?: number; style?: React.CSSProperties; gap?: number }> = ({ words, size, out = Infinity, style, gap = 0.26 }) => {
  const f = useCurrentFrame();
  if (f < words[0].at || f > out + 9) return null;
  const o = Number.isFinite(out) ? interpolate(f, [out, out + 8], [1, 0], clamp) : 1;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: size * gap, opacity: o, ...style }}>
      {words.map((w, i) => {
        const en = /^[\x00-\x7F\s]+$/.test(w.t);
        return f < w.at ? <span key={i} style={{ fontFamily: en ? F.en : F.dev, fontWeight: 800, fontSize: w.s ?? size, lineHeight: 1.12, whiteSpace: "pre", opacity: 0 }}>{w.t}</span> : <Word key={i} i={i} at={w.at} base={{ fontFamily: en ? F.en : F.dev, fontWeight: 800, fontSize: w.s ?? size, lineHeight: 1.12, color: w.c ?? "#fff", whiteSpace: "pre", display: "inline-block", textShadow: "0 6px 26px rgba(0,0,0,.65), 0 2px 4px rgba(0,0,0,.5)" }}>{w.t}</Word>;
      })}
    </div>
  );
};

// A speech bubble (illustrated dialogue). tail = where the tail points.
export const Bubble: React.FC<{ at: number; out?: number; x: number; y: number; w?: number; tail?: "bl" | "br" | "tl" | "tr"; tone?: "white" | "red" | "gold"; size?: number; children: React.ReactNode }> = ({ at, out = Infinity, x, y, w, tail = "bl", tone = "white", size = 58, children }) => {
  const f = useCurrentFrame();
  if (f < at || f > out + 7) return null;
  const p = ramp(f, at, at + 9, ease.snap), o = Number.isFinite(out) ? interpolate(f, [out, out + 6], [1, 0], clamp) : 1;
  const c = { white: ["#ffffff", L.ink], red: ["#e3182c", "#ffffff"], gold: ["#ffd447", L.ink] }[tone];
  const right = tail.endsWith("r"), top = tail.startsWith("t");
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: o * Math.min(1, p * 2), transform: `scale(${0.6 + 0.4 * p})`, transformOrigin: `${right ? "85%" : "15%"} ${top ? "0%" : "100%"}` }}>
      <div style={{ padding: `${size * 0.32}px ${size * 0.62}px ${size * 0.4}px`, borderRadius: size * 0.6, background: c[0], color: c[1], fontFamily: F.dev, fontWeight: 800, fontSize: size, lineHeight: 1.2, textAlign: "center", boxShadow: "0 24px 60px -18px rgba(0,0,0,.7)" }}>{children}</div>
      <svg width={60} height={46} viewBox="0 0 60 46" style={{ position: "absolute", [right ? "right" : "left"]: "14%", [top ? "top" : "bottom"]: -40, transform: `scale(${right ? -1 : 1}, ${top ? -1 : 1})` }}><path d="M 6 0 H 54 C 40 14 22 34 2 44 C 12 28 12 14 6 0 Z" fill={c[0]} /></svg>
    </div>
  );
};
