import React from "react";
import { Img, staticFile } from "remotion";
import { C, FONT, back, ease, easeOut, mix, span, up, useT } from "../theme";
import { Shine } from "./Glass";

/** a full A4 page: the app's own words, set in court style by scripts/introduction/papers.cjs */
export const Page: React.FC<{ src: string; h: number; children?: React.ReactNode; shine?: number }> = ({ src, h, children, shine }) => <div style={{ position: "absolute", left: 0, top: 0, width: (h * 794) / 1123, height: h, borderRadius: 7, overflow: "hidden", background: "#fffefb", boxShadow: "0 0 0 1.5px rgba(255,255,255,.95), 0 0 0 9px rgba(170,200,255,.2), 0 50px 100px -24px rgba(0,3,20,.95), 0 0 80px rgba(90,140,255,.4)" }}><Img src={staticFile(`introduction/papers/${src}.jpg`)} style={{ width: "100%", height: "100%", display: "block" }} />{children}{shine !== undefined && <Shine at={shine} d={1.1} r={7} />}</div>;

type Place = { x: number; y: number; r?: number; ry?: number; s?: number; z?: number };
/** a page that travels: it comes out of the window at `at`, goes from place to place, and leaves at `to` */
export const Sheet: React.FC<{ src: string; h: number; at: number; to: number; steps: [number, Place][]; from?: Place; write?: [number, number]; shine?: number; z?: number; marks?: React.ReactNode }> = ({ src, h, at, to, steps, from = { x: 700, y: 640, r: 0, ry: 50, s: 0.35, z: -500 }, write, shine, z = 0, marks }) => { const t = useT(); if (t < at || t > to + 0.45) return null;
  const f = (q?: Place) => ({ x: q?.x ?? 0, y: q?.y ?? 0, r: q?.r ?? 0, ry: q?.ry ?? 0, s: q?.s ?? 1, z: q?.z ?? 0 }); let c = f(from); for (const [a, q] of steps) { const p = up(t, a, 0.7, easeOut), k = f(q); (Object.keys(c) as (keyof typeof c)[]).forEach((i) => (c[i] = mix(c[i], k[i], p))); }
  const out = up(t, to, 0.42, ease), w = (h * 794) / 1123; const wr = write ? Math.min(1, Math.max(0, (t - write[0]) / (write[1] - write[0]))) : 1;
  return <div style={{ position: "absolute", left: c.x - w / 2, top: c.y - h / 2 + Math.sin(t * 1.4 + z) * 4, width: w, height: h, zIndex: z, opacity: up(t, at, 0.2) * (1 - out), transform: `translateZ(${c.z}px) translateX(${-out * 220}px) rotateY(${c.ry - out * 40}deg) rotateZ(${c.r}deg) scale(${c.s * (1 - out * 0.25)})` }}>
    <Page src={src} h={h} shine={shine}>{wr < 1 && <><div style={{ position: "absolute", left: 0, right: 0, top: `${wr * 100}%`, bottom: 0, background: "#fffefb" }} /><div style={{ position: "absolute", left: 0, right: 0, top: `calc(${wr * 100}% - 70px)`, height: 70, background: "linear-gradient(180deg, rgba(63,116,255,0), rgba(63,116,255,.34))", borderBottom: "4px solid #3f74ff", boxShadow: "0 6px 34px rgba(63,116,255,.9)" }} /></>}{marks}</Page></div>; };

/** name of a document or a note next to it */
export const Tag: React.FC<{ x: number; y: number; from: number; to: number; size?: number; tone?: "red" | "white" | "gold"; children: React.ReactNode }> = ({ x, y, from, to, size = 40, tone = "red", children }) => { const t = useT(); const o = span(t, from, to, 0.2, 0.25); if (o <= 0) return null; const p = up(t, from, 0.45, back);
  const bg = { red: "linear-gradient(145deg, #ff4552, #c60d1a)", white: "linear-gradient(145deg, #ffffff, #dbe7ff)", gold: "linear-gradient(145deg, #ffe3a3, #eab14a)" }[tone];
  return <div style={{ position: "absolute", left: x, top: y, zIndex: 40, opacity: o, transform: `translate(-50%, -50%) scale(${mix(0.6, 1, p)})`, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.2, color: tone === "red" ? "#fff" : C.navy, background: bg, padding: `${size * 0.26}px ${size * 0.7}px ${size * 0.14}px`, borderRadius: size * 0.5, whiteSpace: "nowrap", boxShadow: "inset 0 2px 0 rgba(255,255,255,.5), 0 24px 50px -14px rgba(0,4,24,.9)" }}>{children}<Shine at={from + 0.1} d={0.7} r={size * 0.5} /></div>; };
export const Scene3D: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", inset: 0, perspective: 2200, perspectiveOrigin: "38% 48%" }}><div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>{children}</div></div>;
