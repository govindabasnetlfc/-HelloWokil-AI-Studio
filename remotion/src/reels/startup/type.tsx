import React, { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";
import { ease, ramp } from "../traffic-jam/theme";

// How the big words arrive. Each scene has its own way (set on its Shot), so the type never feels the same twice.
// Whole words only: Devanagari must never be cut into letters.
export type TypeStyle = "pop" | "slam" | "flip" | "rise" | "swing" | "wipe" | "echo" | "blur";
export const TypeCtx = createContext<TypeStyle>("pop");

export const Word: React.FC<{ at: number; base: React.CSSProperties; children: string; i?: number }> = ({ at, base, children, i = 0 }) => {
  const f = useCurrentFrame(), st = useContext(TypeCtx), p = ramp(f, at, at + 8, ease.snap), l = ramp(f, at, at + 11, ease.out), k = f - at, o = Math.min(1, p * 1.7);
  const b: React.CSSProperties = { ...base, position: "relative" };
  switch (st) {
    case "slam": { const h = ramp(f, at, at + 5, ease.in), j = k >= 5 ? Math.exp(-(k - 5) / 3.2) : 0; return <span style={{ ...b, opacity: Math.min(1, h * 2), filter: h < 1 ? `blur(${(1 - h) * 12}px)` : undefined, transform: `translate(${Math.sin(k * 2.6) * 9 * j}px,${Math.cos(k * 3.1) * 7 * j}px) scale(${2.5 - 1.5 * h + 0.05 * j})` }}>{children}</span>; }
    case "flip": return <span style={{ ...b, opacity: o, transformOrigin: "50% 100%", transform: `perspective(700px) rotateX(${(1 - p) * -96}deg)` }}>{children}</span>;
    case "rise": return <span style={{ ...b, clipPath: `inset(-30% -12% ${l < 1 ? -30 + (1 - l) * 135 : -30}% -12%)`, transform: `translateY(${(1 - l) * 84}%) rotate(${(1 - l) * 5}deg)` }}>{children}</span>;
    case "swing": { const w = k >= 0 ? Math.exp(-k / 6) * Math.cos(k * 0.62) : 1; return <span style={{ ...b, opacity: Math.min(1, k / 3), transformOrigin: "50% -60%", transform: `rotate(${(i % 2 ? 1 : -1) * 24 * w}deg) translateY(${-50 * Math.exp(-Math.max(0, k) / 3)}px)` }}>{children}</span>; }
    case "wipe": return <span style={{ ...b }}><span style={{ display: "inline-block", clipPath: `inset(-30% ${(1 - l) * 104 - 4}% -30% -4%)` }}>{children}</span>{l > 0 && l < 1 && <span style={{ position: "absolute", top: "6%", bottom: "10%", left: `${l * 100}%`, width: 14, borderRadius: 7, background: "#ffd447", boxShadow: "0 0 26px 6px rgba(255,212,71,.75)" }} />}</span>;
    case "echo": return <span style={{ ...b, opacity: o, transform: `scale(${1.3 - 0.3 * p})` }}>{k < 26 && [1, 2, 3].map((n) => <span key={n} aria-hidden style={{ position: "absolute", left: 0, top: 0, color: "transparent", WebkitTextStroke: `3px ${base.color ?? "#fff"}`, textShadow: "none", opacity: Math.max(0, 0.6 - n * 0.13) * (1 - ramp(f, at + 8, at + 25)), transform: `translateY(${n * 34 * (1 - Math.exp(-Math.max(0, k) / 6))}px) scale(${1 - n * 0.03})` }}>{children}</span>)}<span style={{ position: "relative" }}>{children}</span></span>;
    case "blur": return <span style={{ ...b, opacity: l, filter: l < 1 ? `blur(${(1 - l) * 16}px)` : undefined, transform: `scale(${0.66 + 0.34 * l})` }}>{children}</span>;
    default: return <span style={{ ...b, opacity: o, transform: `translateY(${(1 - p) * 46}px) scale(${1.25 - 0.25 * p})` }}>{children}</span>;
  }
};
