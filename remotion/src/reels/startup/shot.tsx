import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease, ramp } from "../traffic-jam/theme";

// A scene that comes in over the last one: one calm move (about half a second), so the eye can follow.
export const IN = 7, KEEP = 7;
export const Shot: React.FC<{ a: number; b: number; how?: "up" | "fade" | "out" | "cut" | "left"; children: React.ReactNode }> = ({ a, b, how = "fade", children }) => {
  const f = useCurrentFrame();
  const i = how === "cut" ? 0 : IN;
  if (f < a - i || f >= b + KEEP) return null;
  const p = how === "cut" ? 1 : ramp(f, a - IN, a + KEEP, ease.inOut);
  const style: React.CSSProperties =
    p >= 1 ? {} : how === "up" ? { transform: `translateY(${(1 - p) * 1920}px)`, boxShadow: "0 -40px 90px rgba(0,0,0,.55)" } : how === "left" ? { transform: `translateX(${(1 - p) * 1080}px)`, boxShadow: "-40px 0 90px rgba(0,0,0,.55)" } : { opacity: Math.min(1, p * 1.25), transform: `scale(${how === "out" ? 1.16 - 0.16 * p : 1.05 - 0.05 * p})` };
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};
