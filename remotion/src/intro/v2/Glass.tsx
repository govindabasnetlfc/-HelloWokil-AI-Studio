import React from "react";
import { AbsoluteFill, Freeze, Img, OffthreadVideo, staticFile } from "remotion";
import { Box, CLIPS, ClipName } from "../clips";
import { C, FONT, FPS, H, LATIN, UI_H, UI_W, W, back, ease, mix, span, up, useNow, useT } from "../theme";

/** the app window: the whole filmed screen, never cropped */
export const WIN = { x: 44, y: 46, w: 1360, bar: 36, r: 20 };
export const K = WIN.w / UI_W; export const WIN_H = Math.round(UI_H * K) + WIN.bar;

// ---------------------------------------------------------------- light behind everything
const SHARDS = Array.from({ length: 11 }, (_, i) => ({ x: (i * 397) % 1920, y: (i * 251) % 1080, s: 70 + ((i * 83) % 190), r: (i * 47) % 90, v: 0.5 + ((i * 7) % 5) / 6, d: 0.35 + ((i * 3) % 4) / 5 }));
export const Backdrop: React.FC<{ pulse?: number[] }> = ({ pulse = [] }) => { const t = useT(), n = useNow(); const hit = Math.max(0, ...pulse.map((p) => (t >= p - 0.35 && t < p + 1.1 ? (t < p ? (t - p + 0.35) / 0.35 : Math.exp(-(t - p) * 3.2)) : 0)));
  const orb = (x: number, y: number, r: number, c: string, a: number, o: number) => <div style={{ position: "absolute", left: x + Math.sin(n * a + o) * 130 - r, top: y + Math.cos(n * a * 0.8 + o) * 90 - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(closest-side, ${c}, rgba(0,0,0,0))` }} />;
  return <AbsoluteFill style={{ background: "linear-gradient(150deg, #050b1d 0%, #0a1a44 48%, #0a1230 100%)", overflow: "hidden" }}>
    {orb(260, 180, 760, `rgba(48,102,255,${0.5 + hit * 0.22})`, 0.31, 0)}{orb(1650, 860, 820, `rgba(227,30,60,${0.26 + hit * 0.16})`, 0.27, 2)}{orb(1500, 130, 620, "rgba(80,150,255,.34)", 0.36, 4)}{orb(520, 1010, 640, `rgba(244,190,90,${0.13 + hit * 0.12})`, 0.23, 1)}
    <div style={{ position: "absolute", left: -400, top: -300, width: 2800, height: 1700, transform: `translateX(${Math.sin(n * 0.16) * 160}px) rotate(-18deg)`, background: "linear-gradient(90deg, rgba(255,255,255,0) 28%, rgba(170,205,255,.07) 34%, rgba(255,255,255,0) 40%, rgba(255,255,255,0) 55%, rgba(170,205,255,.055) 62%, rgba(255,255,255,0) 70%)" }} />
    {SHARDS.map((s, i) => <div key={i} style={{ position: "absolute", left: s.x - s.s / 2, top: ((((s.y - n * 16 * s.v) % (H + 400)) + H + 400) % (H + 400)) - 200, width: s.s, height: s.s, borderRadius: s.s * 0.24, transform: `rotate(${s.r + n * 5 * s.v}deg)`, background: "linear-gradient(135deg, rgba(190,215,255,.13), rgba(255,255,255,.015) 60%)", border: "1.5px solid rgba(200,222,255,.16)", opacity: s.d }} />)}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(2,6,18,.55) 100%)" }} />
  </AbsoluteFill>; };

/** a sheet of frosted glass. Its frost is painted, so it stays light to render */
export const glass = (r = 26, a = 1): React.CSSProperties => ({ borderRadius: r, background: `linear-gradient(140deg, rgba(150,185,255,${0.26 * a}) 0%, rgba(40,72,150,${0.3 * a}) 42%, rgba(22,40,96,${0.42 * a}) 100%)`, boxShadow: `inset 0 1.5px 0 rgba(255,255,255,${0.42 * a}), inset 0 0 0 1.2px rgba(205,224,255,${0.2 * a}), inset 0 -22px 50px -30px rgba(140,180,255,${0.4 * a}), 0 34px 70px -26px rgba(0,4,20,.75)` });
/** a light that runs over a glass sheet once */
export const Shine: React.FC<{ at: number; d?: number; r?: number; every?: number }> = ({ at, d = 0.9, r = 26, every }) => { const t = useT(); const at2 = every && t > at ? at + Math.floor((t - at) / every) * every : at; const p = up(t, at2, d, ease); if (p <= 0 || p >= 1) return null;
  return <div style={{ position: "absolute", inset: 0, borderRadius: r, overflow: "hidden", pointerEvents: "none" }}><div style={{ position: "absolute", top: "-40%", bottom: "-40%", width: "34%", left: `${-50 + p * 170}%`, transform: "rotate(18deg)", background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.42), rgba(255,255,255,0))" }} /></div>; };

// ---------------------------------------------------------------- the filmed app
export const Film: React.FC<{ clip: ClipName; w?: number; hold?: number }> = ({ clip, w = WIN.w, hold }) => { const t = useT(); const m = CLIPS[clip]; const f = Math.min(Math.max(0, hold !== undefined ? Math.round((hold - m.from) * FPS) : Math.round((t - m.from) * FPS)), m.frames - 1);
  return <Freeze frame={f}><OffthreadVideo muted src={staticFile(`introduction/clips/${clip}.mp4`)} style={{ position: "absolute", left: 0, top: 0, width: w, height: (w * UI_H) / UI_W }} /></Freeze>; };

const Cursor: React.FC<{ clip: ClipName; from: number; to: number }> = ({ clip, from, to }) => { const t = useT(); const m = CLIPS[clip]; const f = Math.min(Math.max(0, Math.round((t - m.from) * FPS)), m.frames - 1); const [x, y] = m.cursor[Math.min(f, m.cursor.length - 1)]; const o = span(t, from, to, 0.25, 0.2);
  const press = Math.max(0, ...m.clicks.map((c) => 1 - Math.min(1, Math.abs(f - c) / 5)));
  return <>{m.clicks.map((c) => { const p = (f - c) / 16; return p >= 0 && p <= 1 ? <React.Fragment key={c}><div style={{ position: "absolute", left: m.cursor[Math.min(c, m.cursor.length - 1)][0] * K, top: m.cursor[Math.min(c, m.cursor.length - 1)][1] * K, width: 0, height: 0 }}>{[1, 0.6].map((q) => <div key={q} style={{ position: "absolute", left: -70 * p * q, top: -70 * p * q, width: 140 * p * q, height: 140 * p * q, borderRadius: "50%", border: "4px solid rgba(63,116,255,.9)", background: "rgba(63,116,255,.16)", opacity: 1 - p }} />)}</div></React.Fragment> : null; })}
    <svg width={44} height={52} viewBox="0 0 22 26" style={{ position: "absolute", left: x * K - 5, top: y * K - 4, opacity: o, transform: `scale(${1 - press * 0.2})`, transformOrigin: "10% 10%", filter: "drop-shadow(0 4px 6px rgba(5,12,30,.5))" }}><path d="M2 1.5v19l5-4.6 3.1 7.2 3.3-1.4-3.1-7.1 6.8-.5z" fill="#0b1835" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round" /></svg></>; };

/** whole browser window with the app inside; `children` are drawn in app pixels */
export const Window: React.FC<{ clip: ClipName; from: number; to: number; hold?: number; cursor?: boolean; dim?: number; children?: React.ReactNode }> = ({ clip, from, to, hold, cursor = true, dim = 0, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: WIN.w, height: WIN_H }}>
    <div style={{ position: "absolute", inset: -9, ...glass(WIN.r + 8), background: "linear-gradient(140deg, rgba(190,214,255,.5), rgba(80,120,220,.22) 40%, rgba(150,180,255,.3))", boxShadow: "inset 0 1.5px 0 rgba(255,255,255,.6), 0 50px 110px -30px rgba(0,3,20,.9), 0 0 80px -10px rgba(63,116,255,.35)" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: WIN.r, overflow: "hidden", background: "#f4f5f4" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: WIN.bar, background: "linear-gradient(180deg, #1a2c5c, #13234b)", display: "flex", alignItems: "center" }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c, i) => <div key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c, marginLeft: i ? 9 : 18 }} />)}
        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", fontFamily: LATIN, fontWeight: 600, fontSize: 15, color: "#d7e3ff", background: "rgba(255,255,255,.1)", padding: "3px 26px", borderRadius: 9 }}>app.hellowokil.com</div></div>
      <div style={{ position: "absolute", left: 0, top: WIN.bar, width: WIN.w, height: WIN_H - WIN.bar, overflow: "hidden" }}><Film clip={clip} hold={hold} />{dim > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(6,14,36,${dim})` }} />}</div>
    </div>
    <div style={{ position: "absolute", left: 0, top: WIN.bar, width: WIN.w, height: WIN_H - WIN.bar }}>{children}{cursor && <Cursor clip={clip} from={from} to={to} />}</div>
  </div>);

/** a complete card of the screen, ringed, with its number; the rest steps back a little */
export const Ring: React.FC<{ b: Box; from: number; to: number; n?: number; pad?: number; dim?: number; tone?: string }> = ({ b, from, to, n, pad = 5, dim = 0.27, tone = C.red }) => { const t = useT(); const o = span(t, from, to, 0.28, 0.25); if (o <= 0) return null; const p = up(t, from, 0.5, back);
  const y1 = Math.max(4, b.y - pad), y2 = Math.min(UI_H - 5, b.y + b.h + pad), x1 = Math.max(4, b.x - pad), x2 = Math.min(UI_W - 5, b.x + b.w + pad); const g = (1 - p) * 26;
  const box = { left: x1 * K - g, top: y1 * K - g, width: (x2 - x1) * K + g * 2, height: (y2 - y1) * K + g * 2 };
  return <div style={{ position: "absolute", inset: 0, opacity: o, overflow: "visible" }}>
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: `0 0 ${WIN.r}px ${WIN.r}px` }}><div style={{ position: "absolute", ...box, borderRadius: 18, boxShadow: `0 0 0 2400px rgba(7,16,42,${dim})` }} /></div>
    <div style={{ position: "absolute", ...box, borderRadius: 18, border: `4.5px solid ${tone}`, boxShadow: `0 0 0 5px rgba(255,255,255,.75), 0 0 46px ${tone}99` }} />
    {n !== undefined && <div style={{ position: "absolute", left: box.left - 27, top: box.top - 27, width: 54, height: 54, borderRadius: 27, background: tone, border: "4px solid #fff", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 32, lineHeight: "53px", textAlign: "center", transform: `scale(${p})`, boxShadow: "0 10px 24px -6px rgba(0,0,0,.6)" }}>{"०१२३४५६७८९"[n]}</div>}
  </div>; };

/** the same complete card, lifted off the screen and held closer to the eye */
export const Lift: React.FC<{ clip: ClipName; b: Box; from: number; to: number; z: number; /** centre of the lifted card, in app px */ cx: number; cy: number; pad?: number; hold?: number; tilt?: number }> = ({ clip, b, from, to, z, cx, cy, pad = 6, hold, tilt = 0 }) => { const t = useT(); const o = span(t, from, to, 0.2, 0.22); if (o <= 0) return null; const p = up(t, from, 0.6, back), q = up(t, to - 0.3, 0.3, ease);
  const y1 = Math.max(0, b.y - pad), y2 = Math.min(UI_H, b.y + b.h + pad), x1 = Math.max(0, b.x - pad), x2 = Math.min(UI_W, b.x + b.w + pad), w = x2 - x1, h = y2 - y1; const s = mix(1, z, p - q * 0.25); const X = mix(x1 + w / 2, cx, p), Y = mix(y1 + h / 2, cy, p) + Math.sin(t * 1.6) * 2.5;
  return <div style={{ position: "absolute", inset: 0, opacity: o, perspective: 1800 }}><div style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, background: "rgba(7,16,42,.44)", borderRadius: `0 0 ${WIN.r}px ${WIN.r}px` }} />
    <div style={{ position: "absolute", left: (X - (w * s) / 2) * K, top: (Y - (h * s) / 2) * K, width: w * s * K, height: h * s * K, borderRadius: 20, overflow: "hidden", transform: `rotateY(${tilt * (1 - p * 0.75)}deg)`, boxShadow: `0 0 0 4px rgba(255,255,255,.9), 0 0 0 9px rgba(120,165,255,.45), 0 44px 90px -20px rgba(0,5,25,.85), 0 0 70px rgba(63,116,255,.5)`, background: "#fff" }}>
      <div style={{ position: "absolute", left: -x1 * s * K, top: -y1 * s * K }}><Film clip={clip} w={UI_W * K * s} hold={hold} /></div><Shine at={from + 0.15} r={20} /></div></div>; };

/** official artwork, no box; `edge` adds the thin white line that keeps it readable on the dark ground */
export const Logo: React.FC<{ w: number; style?: React.CSSProperties }> = ({ w, style }) => <Img src={staticFile("brand/hello-wokil-logo-light-edge.png")} style={{ width: w, height: (w * 883) / 1405, ...style }} />;

/** words that arrive one after the other on the moment they are spoken */
export const Kinetic: React.FC<{ words: [string, number, string?][]; size: number; out?: number; style?: React.CSSProperties; gap?: number; weight?: number }> = ({ words, size, out = 999, style, gap = 0.26, weight = 800 }) => { const t = useT(); const z = 1 - up(t, out - 0.3, 0.3, ease); if (z <= 0) return null;
  return <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * gap}px`, fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.32, color: "#fff", opacity: z, textShadow: "0 8px 40px rgba(0,5,30,.7)", ...style }}>
    {words.map(([w, at, c], i) => { const p = up(t, at - 0.06, 0.42, back), o = up(t, at - 0.06, 0.16); return <span key={i} style={{ display: "inline-block", opacity: o, transform: `translateY(${(1 - p) * size * 0.55}px) scale(${mix(0.72, 1, p)})`, color: c }}>{w}</span>; })}</div>; };
export { W };
