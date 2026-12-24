import React from "react";
import { AbsoluteFill } from "remotion";
import { ClipName } from "../clips";
import { C, FONT, LATIN, back, ease, mix, span, up, useT } from "../theme";
import { Kinetic, Shine, WIN, WIN_H, Window, glass } from "./Glass";
import { FEATURES, Icon } from "./Panel";
import { LogoIn } from "./Opening";

const WALL: [ClipName, number][] = [["today", 21], ["niti", 35.9], ["cases", 43.4], ["draftedit", 63.4], ["company", 66.8], ["najir", 78], ["law", 90.2], ["notes", 97.4], ["tooldead", 104]];
const S = 0.42;
/** all nine places at once */
export const Wall: React.FC<{ from: number; to: number }> = ({ from, to }) => { const t = useT(); if (t < from || t > to + 0.6) return null; const z = up(t, to, 0.6, ease);
  return <AbsoluteFill style={{ perspective: 1900, opacity: 1 - up(t, to + 0.25, 0.3) }}><div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `translateZ(${z * 900}px) rotateX(${mix(9, 0, up(t, from, 1.2))}deg)` }}>{WALL.map(([c, h], i) => { const col = i % 3, row = Math.floor(i / 3); const p = up(t, from + ((i * 5) % 9) * 0.045, 0.62, back), o = up(t, from + ((i * 5) % 9) * 0.045, 0.18);
    return <div key={c} style={{ position: "absolute", left: 334 + col * 626 - WIN.w / 2, top: 170 + row * 340 - WIN_H / 2, width: WIN.w, height: WIN_H, opacity: o, transform: `translateZ(${(1 - p) * 1300}px) rotateY(${(1 - p) * (col - 1) * 60}deg) scale(${S * 0.84})` }}><Window clip={c} from={0} to={0} hold={h} cursor={false} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: -44, display: "flex", justifyContent: "center" }}><div style={{ display: "flex", alignItems: "center", gap: 24, fontFamily: FONT, fontWeight: 800, fontSize: 98, lineHeight: 1.15, color: "#fff", background: "linear-gradient(145deg, #ff4552, #c60d1a)", borderRadius: 40, padding: "18px 54px 4px", boxShadow: "0 30px 60px -16px rgba(0,4,24,.9)" }}><Icon n={i + 1} s={86} />{FEATURES[i].ne}</div></div></div>; })}</div></AbsoluteFill>; };

/** what to do first, on the two real buttons of the menu */
export const Begin: React.FC = () => { const t = useT(); if (t < 106.9 || t > 114.4) return null; const z = up(t, 113.75, 0.4, ease);
  const card = (n: string, icon: number, at: number, a: string, b: string) => { const p = up(t, at, 0.5, back), o = up(t, at, 0.2), press = t > at && t < at + 0.5 ? 1 - Math.abs(t - at - 0.3) / 0.2 : 0; return <div style={{ position: "relative", marginBottom: 20, padding: "18px 20px 14px", display: "flex", alignItems: "center", gap: 18, ...glass(26), background: "linear-gradient(140deg, rgba(255,255,255,.95), rgba(214,228,255,.86))", opacity: o, transform: `translateX(${(1 - p) * 120}px) scale(${1 - Math.max(0, press) * 0.03})` }}><div style={{ width: 76, height: 76, flex: "none", borderRadius: 22, background: "linear-gradient(145deg, #ff4552, #c60d1a)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon n={icon} s={44} /></div><div style={{ fontFamily: FONT, color: C.navy }}><div style={{ fontWeight: 700, fontSize: 28, lineHeight: 1.2 }}>{a}</div><div style={{ fontWeight: 800, fontSize: 38, lineHeight: 1.2 }}>{b}</div></div><Shine at={at + 0.1} r={26} /><span style={{ position: "absolute", left: -14, top: -18, width: 46, height: 46, borderRadius: 23, background: C.gold, color: C.navy, fontFamily: FONT, fontWeight: 800, fontSize: 28, lineHeight: "49px", textAlign: "center" }}>{n}</span></div>; };
  const go = up(t, 112.1, 0.5, back), g2 = up(t, 113.05, 0.25) - up(t, 113.3, 0.3);
  return <div style={{ position: "absolute", left: 1446, top: 178, width: 434, opacity: 1 - z, transform: `translateX(${z * 80}px)` }}>
    <Kinetic size={64} words={[["अब", 107.08], ["तपाईंको", 107.3], ["पालो", 107.55, C.gold]]} style={{ justifyContent: "flex-start", marginBottom: 26, lineHeight: 1.2 }} />
    {card("१", 6, 108.4, "आफ्नै मुद्दाको", "एउटा नजिर खोज्नुस्")}<div style={{ height: 8 }} />{card("२", 4, 109.9, "वा तयार गर्नुस्", "पहिलो मस्यौदा")}
    <div style={{ position: "relative", marginTop: 34, height: 112, borderRadius: 34, background: "linear-gradient(145deg, #ff4552, #c60d1a)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: 52, paddingTop: 8, color: "#fff", opacity: up(t, 112.1, 0.2), transform: `scale(${mix(0.6, 1, go) - g2 * 0.06})`, boxShadow: `inset 0 2px 0 rgba(255,255,255,.5), 0 0 ${50 + 30 * Math.sin(t * 5)}px rgba(255,60,75,.75)` }}>सुरु गर्नुहोस् →<Shine at={112.5} every={1.1} r={34} /></div>
  </div>; };

export const Finish: React.FC = () => { const t = useT(); if (t < 113.8) return null; return <><LogoIn at={113.95} to={130} w={640} y={-92} />
  <div style={{ position: "absolute", left: 0, right: 0, top: 770, opacity: 1 }}><Kinetic size={86} words={[["Your", 115.12], ["AI-Powered", 115.32, C.gold], ["Legal", 116.2], ["Workspace", 116.52]]} style={{ fontFamily: LATIN, letterSpacing: -2.6 }} />
    <div style={{ marginTop: 26, display: "flex", justifyContent: "center", gap: 20 }}>{FEATURES.map((f, i) => { const p = up(t, 116.75 + i * 0.07, 0.45, back); return <div key={f.n} style={{ width: 78, height: 78, ...glass(24), display: "flex", alignItems: "center", justifyContent: "center", opacity: up(t, 116.75 + i * 0.07, 0.2), transform: `translateY(${(1 - p) * 50 + Math.sin(t * 2 + i * 0.6) * 4}px)` }}><Icon n={f.n} s={42} /></div>; })}</div></div>
  <AbsoluteFill style={{ opacity: span(t, 113.75, 114.6, 0.22, 0.6) * 0.75, background: "radial-gradient(circle at 50% 45%, rgba(255,255,255,.95), rgba(120,165,255,.4) 35%, rgba(0,0,0,0) 70%)" }} /></>; };
