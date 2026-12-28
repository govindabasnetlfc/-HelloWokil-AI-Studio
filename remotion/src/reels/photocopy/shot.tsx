import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TypeCtx, ease, ramp, type TypeStyle } from "./kit";

// Every cut has its own move, taken from the story's own objects.
//   scan  a copier's light bar sweeps the new picture in     sheet  the new picture comes out like a printed page
//   fold  the old page folds down                            push   the line moves on: old out left, new in right
//   dive  into a point                                        stack  the old picture is filed away behind the new one
//   doors two office doors open                               flip   a card turns over
//   iris  a round window opens from a point                   fade   a calm melt      cut  a hard cut
export type How = "cut" | "fade" | "scan" | "sheet" | "fold" | "push" | "dive" | "stack" | "doors" | "flip" | "iris";
type XY = [number, number];
const enter = (h: How, p: number, c: XY): React.CSSProperties => {
  const q = 1 - p;
  switch (h) {
    case "scan": return { clipPath: `inset(0 0 ${q * 100}% 0)` };
    case "sheet": return { transform: `translateY(${q * 1920}px) rotate(${q * -3.5}deg)`, boxShadow: "0 -20px 80px rgba(0,0,0,.5)" };
    case "fold": case "doors": return { transform: `scale(${0.9 + 0.1 * p})`, filter: `brightness(${0.5 + 0.5 * p})` };
    case "push": return { transform: `translateX(${q * 1080}px)` };
    case "dive": return { opacity: Math.min(1, p * 1.8), transform: `scale(${0.55 + 0.45 * p})`, transformOrigin: `${c[0]}px ${c[1]}px` };
    case "stack": return { transform: `translateY(${q * 1500}px) scale(${0.94 + 0.06 * p})`, borderRadius: q * 60, overflow: "hidden" };
    case "flip": return { transform: `perspective(2400px) rotateY(${p < 0.5 ? -90 : -180 * q}deg)`, opacity: p < 0.5 ? 0 : 1 };
    case "iris": return { clipPath: `circle(${Math.max(0.1, p * p * 2200)}px at ${c[0]}px ${c[1]}px)` };
    default: return { opacity: Math.min(1, p * 1.2) };
  }
};
const leave = (h: How, p: number, c: XY): React.CSSProperties => {
  switch (h) {
    case "fold": return { transform: `perspective(2200px) rotateX(${-100 * p}deg)`, transformOrigin: "50% 100%", filter: `brightness(${1 - 0.6 * p})`, opacity: p > 0.92 ? 0 : 1 };
    case "push": return { transform: `translateX(${-p * 1080}px)` };
    case "dive": return { transform: `scale(${1 + 4 * p * p})`, transformOrigin: `${c[0]}px ${c[1]}px`, opacity: 1 - Math.max(0, (p - 0.4) / 0.45) };
    case "stack": return { transform: `translateY(${-p * 110}px) scale(${1 - 0.14 * p})`, borderRadius: p * 60, overflow: "hidden", filter: `brightness(${1 - 0.55 * p})` };
    case "flip": return { transform: `perspective(2400px) rotateY(${Math.min(90, 180 * p)}deg)`, opacity: p < 0.5 ? 1 : 0 };
    case "sheet": return { transform: `scale(${1 - 0.06 * p})`, filter: `brightness(${1 - 0.5 * p})` };
    default: return {};
  }
};
export const Shot: React.FC<{ a: number; b: number; how?: How; exit?: How; at?: XY; exitAt?: XY; type?: TypeStyle; punch?: number[]; half?: number; exitHalf?: number; children: React.ReactNode }> = ({ a, b, how = "fade", exit = "fade", at = [540, 900], exitAt = [540, 900], type = "pop", punch = [], half = 8, exitHalf = 8, children }) => {
  const f = useCurrentFrame(), h = how === "cut" ? 0 : half, x0 = exit === "cut" ? 0 : exitHalf;
  if ((h ? f <= a - h : f < a) || f >= b + x0) return null; // at a - h the new picture is still at zero: drawing it would flash for one frame
  const p = h ? ramp(f, a - h, a + h, ease.inOut) : 1, x = x0 ? ramp(f, b - x0, b + x0, ease.inOut) : 0;
  const k = punch.reduce((m, q) => (f >= q ? Math.max(m, Math.exp(-(f - q) / 6)) : f >= q - 2 ? Math.max(m, (f - q + 3) / 3) : m), 0);
  const body = <TypeCtx.Provider value={type}><AbsoluteFill style={k > 0.004 ? { transform: `scale(${1 + 0.045 * k})` } : {}}>{children}</AbsoluteFill></TypeCtx.Provider>;
  const over = x > 0 && (exit === "fold" || exit === "doors" || exit === "dive");
  return (
    <AbsoluteFill style={{ zIndex: over ? 3 : p < 1 ? 2 : 1 }}>
      {x > 0 && exit === "doors" ? [0, 1].map((i) => <AbsoluteFill key={i} style={{ clipPath: i ? "inset(0 0 0 50%)" : "inset(0 50% 0 0)", transform: `perspective(2600px) translateX(${(i ? 1 : -1) * x * 60}px) rotateY(${(i ? 1 : -1) * x * 96}deg)`, transformOrigin: i ? "100% 50%" : "0% 50%", filter: `brightness(${1 - 0.5 * x})`, opacity: x > 0.94 ? 0 : 1 }}>{body}</AbsoluteFill>) : <AbsoluteFill style={x > 0 ? leave(exit, x, exitAt) : p < 1 ? enter(how, p, at) : {}}>{body}</AbsoluteFill>}
      {how === "scan" && p < 1 && <div style={{ position: "absolute", left: -40, right: -40, top: p * 1920 - 70, height: 140, background: "linear-gradient(180deg,rgba(214,255,236,0),rgba(236,255,247,.95) 45%,#fff 50%,rgba(160,255,214,.8) 56%,rgba(120,255,200,0))", boxShadow: "0 0 90px 30px rgba(190,255,228,.5)" }} />}
    </AbsoluteFill>
  );
};
