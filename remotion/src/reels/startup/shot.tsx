import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease, ramp } from "../traffic-jam/theme";
import { Backdrop, type World } from "./Props";
import { TypeCtx, type TypeStyle } from "./type";

// Every cut in the reel has its own move, chosen for what the sentence does (the owner: v1's moves all felt alike).
//   dive   through the land paper          cube  the bank turns into the meeting      iris   closes on his face
//   portal the loop opens onto the fields  tear  the picture rips like newsprint      slats  blinds
//   flip   a card turns over               roll  a drum turns upward                  dots   halftone grows
//   crack  splits along a gold seam        crt   the light collapses, screen off      door   the open door widens
//   diag   a gold edge sweeps across       burst out of the answer                    fade   a calm melt
export type How = "cut" | "fade" | "dive" | "cube" | "iris" | "portal" | "tear" | "slats" | "flip" | "roll" | "dots" | "crack" | "crt" | "door" | "diag" | "burst";
export const IN = 9, KEEP = 9;
const ON_TOP: How[] = ["dive", "iris", "tear", "crack", "crt"]; // the old picture stays above the new one
type XY = [number, number];
const TEAR: XY[] = [[0, 1010], [90, 960], [170, 1030], [260, 950], [350, 1000], [450, 930], [540, 985], [640, 915], [740, 965], [840, 890], [930, 945], [1010, 880], [1080, 915]];
const SEAM: XY[] = [[640, 0], [590, 170], [668, 330], [540, 520], [620, 700], [470, 900], [585, 1080], [430, 1290], [530, 1480], [400, 1690], [455, 1920]];
const poly = (p: XY[]) => `polygon(${p.map(([x, y]) => `${x}px ${y}px`).join(",")})`;

const enter = (how: How, p: number, c: XY): React.CSSProperties => {
  const q = 1 - p, r = Math.hypot(1080, 1920);
  switch (how) {
    case "cut": return {};
    case "dive": return { opacity: Math.min(1, p * 2.2), transform: `scale(${0.62 + 0.38 * p})`, transformOrigin: `${c[0]}px ${c[1]}px` };
    case "cube": return { transform: `perspective(2600px) translateZ(-540px) rotateY(${90 * q}deg) translateZ(540px)`, filter: `brightness(${1 - 0.45 * q})`, backfaceVisibility: "hidden" };
    case "roll": return { transform: `perspective(3000px) translateZ(-960px) rotateX(${-90 * q}deg) translateZ(960px)`, filter: `brightness(${1 - 0.45 * q})`, backfaceVisibility: "hidden" };
    case "flip": return { transform: `perspective(2400px) rotateY(${p < 0.5 ? -90 : -180 * q}deg) scale(${1 - 0.16 * Math.sin(Math.PI * p)})`, opacity: p < 0.5 ? 0 : 1 };
    case "portal": case "burst": return { clipPath: `circle(${Math.max(0.1, p * p * r)}px at ${c[0]}px ${c[1]}px)`, transform: `scale(${1.22 - 0.22 * p})`, transformOrigin: `${c[0]}px ${c[1]}px` };
    case "door": return { clipPath: `inset(${c[1] * q}px ${35 * q}px ${695 * q}px ${c[0] * q}px)`, filter: `brightness(${1 + 0.9 * q})`, transform: "none" };
    case "slats": { const w = 180, s = Math.max(0, Math.min(1, p * 1.05)) * w, m = `repeating-linear-gradient(100deg,#000 0 ${s}px,transparent ${s}px ${w}px)`; return p >= 1 ? {} : { WebkitMaskImage: m, maskImage: m, transform: `translateX(${q * 90}px)` }; }
    case "dots": { const m = `radial-gradient(circle at center,#000 ${p * 72}%,transparent ${p * 72 + 1.5}%)`; return p >= 1 ? {} : { WebkitMaskImage: m, maskImage: m, WebkitMaskSize: "108px 108px", maskSize: "108px 108px" }; }
    case "diag": return { clipPath: poly([[1080 - p * 1900, 0], [1080, 0], [1080, 1920], [1080 - p * 1900 + 820, 1920]].map(([x, y]) => [Math.max(-820, x), y] as XY)), transform: `translateX(${q * 120}px)` };
    case "crack": case "tear": case "iris": return { transform: `scale(${1.14 - 0.14 * p})`, filter: `brightness(${0.55 + 0.45 * p})` };
    case "crt": return { opacity: Math.max(0, (p - 0.45) / 0.55) };
    default: return { opacity: Math.min(1, p * 1.25), transform: `scale(${1.05 - 0.05 * p})` };
  }
};
const leave = (how: How, p: number, c: XY): React.CSSProperties => {
  switch (how) {
    case "dive": return { transform: `scale(${1 + 5 * p * p})`, transformOrigin: `${c[0]}px ${c[1]}px`, opacity: 1 - Math.max(0, (p - 0.35) / 0.5), filter: `blur(${p * 10}px)` };
    case "cube": return { transform: `perspective(2600px) translateZ(-540px) rotateY(${-90 * p}deg) translateZ(540px)`, filter: `brightness(${1 - 0.5 * p})`, backfaceVisibility: "hidden" };
    case "roll": return { transform: `perspective(3000px) translateZ(-960px) rotateX(${90 * p}deg) translateZ(960px)`, filter: `brightness(${1 - 0.5 * p})`, backfaceVisibility: "hidden" };
    case "flip": return { transform: `perspective(2400px) rotateY(${Math.min(90, 180 * p)}deg) scale(${1 - 0.16 * Math.sin(Math.PI * p)})`, opacity: p < 0.5 ? 1 : 0 };
    case "iris": return { clipPath: `circle(${Math.max(0, 1 - p) ** 1.5 * 1400}px at ${c[0]}px ${c[1]}px)` };
    case "portal": return { transform: `scale(${1 + 0.9 * p}) rotate(${p * 26}deg)`, transformOrigin: `${c[0]}px ${c[1]}px` };
    case "crt": { const y = Math.max(0.005, 1 - p * 1.7), x = p < 0.6 ? 1 : Math.max(0, 1 - (p - 0.6) / 0.32); return { transform: `scale(${x},${y})`, filter: `brightness(${1 + 2.2 * p})`, opacity: p > 0.94 ? 0 : 1 }; }
    default: return {};
  }
};
// the lit edge of a move
const Edge: React.FC<{ how: How; p: number; c: XY }> = ({ how, p, c }) => {
  if (p <= 0 || p >= 1) return null;
  const o = Math.sin(Math.PI * p);
  if (how === "portal" || how === "burst") return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><circle cx={c[0]} cy={c[1]} r={p * p * Math.hypot(1080, 1920)} fill="none" stroke={how === "burst" ? "#2FE0A0" : "#ffd447"} strokeWidth={16} opacity={o} style={{ filter: "drop-shadow(0 0 22px rgba(255,212,71,.9))" }} /></svg>;
  if (how === "diag") return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d={`M ${1080 - p * 1900} 0 L ${1080 - p * 1900 + 820} 1920`} stroke="#ffd447" strokeWidth={14} opacity={o} style={{ filter: "drop-shadow(0 0 20px rgba(255,212,71,.9))" }} /></svg>;
  if (how === "crack") return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d={"M " + SEAM.map((v) => v.join(" ")).join(" L ")} fill="none" stroke="#ffe08a" strokeWidth={10} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, p / 0.3)} opacity={1 - Math.max(0, (p - 0.45) / 0.3)} style={{ filter: "drop-shadow(0 0 20px rgba(255,200,60,1))" }} /></svg>;
  return null;
};

export const Shot: React.FC<{ a: number; b: number; how?: How; exit?: How; at?: XY; exitAt?: XY; type?: TypeStyle; punch?: number[]; sway?: number; world?: World; children: React.ReactNode }> = ({ a, b, how = "fade", exit = "fade", at = [540, 860], exitAt = [540, 860], type = "pop", punch = [], sway = 0, world, children }) => {
  const f = useCurrentFrame();
  if (f < a - (how === "cut" ? 0 : IN) || f >= b + KEEP) return null;
  const p = how === "cut" ? 1 : ramp(f, a - IN, a + KEEP, ease.inOut), x = ramp(f, b - IN, b + KEEP, ease.inOut);
  const top = x > 0 && ON_TOP.includes(exit);
  // the camera: a slow turn in space, and a short push on the words that matter
  const k = punch.reduce((m, q) => (f >= q ? Math.max(m, Math.exp(-(f - q) / 6)) : f >= q - 2 ? Math.max(m, (f - q + 3) / 3) : m), 0);
  const cam: React.CSSProperties = sway || k > 0.004 ? { transform: `perspective(2200px) rotateY(${sway * Math.sin((f - a) / 40)}deg) rotateX(${sway * 0.5 * Math.cos((f - a) / 53)}deg) scale(${1 + 0.05 * k})` } : {};
  const body = <TypeCtx.Provider value={type}>{world && <Backdrop world={world} f={f} heat={0.5 + 1.2 * ramp(f, a, b)} />}<AbsoluteFill style={cam}>{children}</AbsoluteFill></TypeCtx.Provider>;
  const split = x > 0 && x < 1 && (exit === "tear" || exit === "crack");
  const s = split ? Math.max(0, (x - (exit === "crack" ? 0.3 : 0.05)) / 0.7) : 0, line = exit === "tear" ? TEAR : SEAM;
  return (
    <AbsoluteFill style={{ zIndex: top ? 3 : p < 1 ? 2 : 1 }}>
      {split ? (
        exit === "tear" ? (
          [[...line, [1080, 0], [0, 0]] as XY[], [...line, [1080, 1920], [0, 1920]] as XY[]].map((pts, i) => (
            <AbsoluteFill key={i} style={{ transform: `translateY(${(i ? 1 : -1) * s * s * 1250}px) rotate(${(i ? 5 : -7) * s}deg)`, filter: "drop-shadow(0 0 3px #fffdf4) drop-shadow(0 0 5px #fffdf4) drop-shadow(0 22px 30px rgba(0,0,0,.6))" }}><AbsoluteFill style={{ clipPath: poly(pts) }}>{body}</AbsoluteFill></AbsoluteFill>
          ))
        ) : (
          [[...line, [0, 1920], [0, 0]] as XY[], [...line, [1080, 1920], [1080, 0]] as XY[]].map((pts, i) => (
            <AbsoluteFill key={i} style={{ transform: `translateX(${(i ? 1 : -1) * s * s * 760}px) rotate(${(i ? 7 : -7) * s}deg)`, transformOrigin: "50% 100%", filter: "drop-shadow(0 0 16px rgba(255,205,80,.8))" }}><AbsoluteFill style={{ clipPath: poly(pts) }}>{body}</AbsoluteFill></AbsoluteFill>
          ))
        )
      ) : (
        <AbsoluteFill style={x > 0 && exit !== "tear" && exit !== "crack" ? leave(exit, x, exitAt) : p < 1 ? enter(how, p, at) : {}}>{body}</AbsoluteFill>
      )}
      {split && exit === "crack" && <Edge how="crack" p={x} c={exitAt} />}
      {p < 1 && how !== "crack" && <Edge how={how} p={p} c={at} />}
    </AbsoluteFill>
  );
};
