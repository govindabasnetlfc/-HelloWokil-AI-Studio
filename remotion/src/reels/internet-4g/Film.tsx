import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { F, clamp, ramp, rand } from "../traffic-jam/theme";
import { HAND } from "../traffic-jam/RigHand";
import { Hero, mixPose, type Pose } from "./HeroRig";
import { askHand, freeHang, phoneHigh, spr } from "./moves";
import { EX, HX, blinkAt, exprAt, speak, type Expr } from "./HeroFace";
import { Bird, Dusk, Houses, Tower, Waves, view, type Cam } from "./Sets";
import { L, Note, Pop, font } from "./kit";
import { WORDS, at, scenes } from "./timing";

// Shared pieces of the short film (speech, signal bubble, railing, plants, the roof), the rooftop CTA and
// the logo outro. The opening itself is in Opening.tsx.

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- speech: mouth shapes from his word timings ----------
const HIS = WORDS.filter((w) => w.c);
export const talk = (f: number, e: Expr): Expr => {
  const t = f / 30;
  const w = HIS.find((x) => t >= x.s - 0.03 && t <= x.e + 0.03);
  if (!w) return e;
  const syl = Math.max(1, Math.round((w.e - w.s) / 0.17));
  const p = (t - w.s) / Math.max(0.08, w.e - w.s);
  const o = 0.22 + 0.62 * Math.abs(Math.sin(p * Math.PI * syl));
  return speak(e, o, /[ोौुूOo]/.test(w.w) ? 0.75 : 0.1);
};

export const REST: Pose = {
  yaw: 0.06, spine: 0, head: 0, headYaw: 0.05,
  armR: [8, -30, 0], armL: [-8, 30, 0],
  handR: HAND.relaxed, handL: { ...HAND.relaxed, side: -1 },
  legR: [2, 0, 0], legL: [-2, 0, 0],
  xR: { k: "rest" }, xL: { k: "rest" },
};

export const Spin: React.FC<{ f: number; r: number; color?: string; w?: number }> = ({ f, r, color = "#fff", w = 9 }) => (
  <g transform={`rotate(${f * 11})`}>
    <circle r={r} fill="none" stroke={color} strokeWidth={w} opacity={0.22} />
    <path d={`M 0 ${-r} A ${r} ${r} 0 0 1 ${r} 0`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
  </g>
);

// The honest joke of the whole film: full 4G bars, and a spinner that never lands.
export const SignalBubble: React.FC<{ x: number; y: number; at: number; f: number; s?: number }> = ({ x, y, at: a, f, s = 1 }) => {
  const p = spring({ frame: f - a, fps: 30, config: { damping: 12, stiffness: 200 } });
  if (f < a) return null;
  return (
    <div style={{ position: "absolute", left: x - 135, top: y - 80, width: 270, transform: `scale(${p * s}) translateY(${Math.sin(f / 8) * 5}px)`, padding: "18px 24px", borderRadius: 30, background: "rgba(6,13,30,.8)", border: "2px solid rgba(169,205,255,.35)", backdropFilter: "blur(14px)", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 20px 50px rgba(0,0,0,.45)" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 52 }}>
        {[18, 28, 39, 52].map((h) => <div key={h} style={{ width: 11, height: h, borderRadius: 3, background: L.green }} />)}
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 44, lineHeight: "50px", color: "#fff", marginLeft: 8 }}>4G</div>
      </div>
      <svg width={62} height={62} viewBox="-31 -31 62 62"><Spin f={f} r={22} w={7} color={L.yellow} /></svg>
    </div>
  );
};

// ---------- S03: the balcony ----------
export const Rail: React.FC<{ x0: number; x1: number; y: number; h: number }> = ({ x0, x1, y, h }) => (
  <g>
    {Array.from({ length: Math.floor((x1 - x0) / 46) }).map((_, i) => <rect key={i} x={x0 + i * 46} y={y} width={9} height={h} fill={i % 6 === 0 ? "#39445f" : "#55617f"} />)}
    <rect x={x0} y={y - 16} width={x1 - x0} height={22} rx={8} fill="#6d7a99" />
    <rect x={x0} y={y - 14} width={x1 - x0} height={5} rx={2} fill="#dfe8fa" opacity={0.5} />
    <rect x={x0} y={y + h - 14} width={x1 - x0} height={14} fill="#39445f" />
  </g>
);
export const FgPlant: React.FC<{ x: number; f: number; s: number; seed: number }> = ({ x, f, s, seed }) => (
  <g transform={`translate(${x} 1930) scale(${s})`} opacity={0.96}>
    {Array.from({ length: 9 }).map((_, i) => {
      const a = ((-60 + i * 15 + Math.sin(f / 19 + i + seed) * 4) * Math.PI) / 180;
      const len = 190 + rand(i * 2.1 + seed) * 130;
      const tx = Math.sin(a) * len, ty = -Math.cos(a) * len;
      return <path key={i} d={`M -9 0 Q ${tx * 0.45 - 30} ${ty * 0.6} ${tx} ${ty} Q ${tx * 0.55 + 34} ${ty * 0.55} 9 0 Z`} fill={i % 2 ? "#17324a" : "#1d3f55"} />;
    })}
  </g>
);

export const FgLeaves: React.FC<{ f: number }> = ({ f }) => (
  <g transform="translate(0 -106)">{Array.from({ length: 9 }).map((_, i) => { const a = ((-64 + i * 16 + Math.sin(f / 17 + i) * 3) * Math.PI) / 180; const l = 120 + rand(i + 4) * 80; return <path key={i} d={`M -5 0 Q ${Math.sin(a) * l * 0.4 - 16} ${-Math.cos(a) * l * 0.6} ${Math.sin(a) * l} ${-Math.cos(a) * l} Q ${Math.sin(a) * l * 0.5 + 18} ${-Math.cos(a) * l * 0.5} 5 0 Z`} fill={i % 2 ? "#3f7d4a" : "#2f6238"} />; })}</g>
);

// ---------- S04: the roof ----------
export const RoofWorld: React.FC<{ f: number; cam: Cam; id: string; dawn?: number; lights?: number; tower?: { x: number; y: number; h: number }; towerOn?: number; waves?: boolean; children?: React.ReactNode; warm?: number }> = ({ f, cam, id, dawn = 0.62, lights = 0.05, tower = { x: 800, y: 1392, h: 1010 }, towerOn = 1, waves = true, children, warm = 0 }) => (
  <g>
    <Dusk f={f} id={`${id}d`} cam={cam} dawn={dawn} lights={lights} dy={40} />
    <Bird f={f} x={200 + ((f * 3.1) % 900)} y={330 + Math.sin(f / 13) * 26} s={1.1} /><Bird f={f + 9} x={150 + ((f * 3.1) % 900)} y={372 + Math.sin(f / 13) * 26} s={0.8} />
    <g transform={view(cam, 0.36)}><Houses f={f} seed={63} y={1330} n={15} w={150} h={[150, 330]} lights={lights} x0={-520} k={0.5} /></g>
    <g transform={view(cam, 0.6)}>
      <Houses f={f} seed={81} y={1470} n={12} w={220} h={[170, 400]} lights={lights} x0={-620} k={0.34} />
      <g fill="none" stroke="#121a30" strokeWidth={4}><path d="M -500 900 Q 300 1040 1700 850" /><path d="M -500 930 Q 420 1090 1700 890" strokeWidth={3} /></g>
    </g>
    <g transform={view(cam, 0.8)}>
      <g transform={`translate(${tower.x} ${tower.y})`}>
        <Tower f={f} h={tower.h} id={`${id}t`} on={towerOn} />
        {waves && <g transform={`translate(0 ${-tower.h * 0.86})`}><Waves f={f} r={270} color="#7fb6ff" o={0.8 * towerOn} /></g>}
      </g>
      <Houses f={f} seed={95} y={1520} n={4} w={250} h={[96, 190]} lights={lights} x0={560} k={0.24} />
    </g>
    <g transform={view(cam, 1)}>
      {/* parapet, floor, tank, solar heater, washing */}
      <path d="M -900 1330 H 2000 V 1470 H -900 Z" fill="#a2543a" />
      {Array.from({ length: 5 }).map((_, r) => <path key={r} d={`M -900 ${1352 + r * 25} H 2000`} stroke="#7c3b28" strokeWidth={3} opacity={0.7} />)}
      <path d="M -900 1318 H 2000 V 1342 H -900 Z" fill="#e6d8bf" />
      <path d="M -900 1470 H 2000 V 2700 H -900 Z" fill="#8d8a92" />
      <path d="M -900 1470 H 2000 V 1490 H -900 Z" fill="#5f5b67" opacity={0.6} />
      {[1560, 1680, 1850].map((y) => <path key={y} d={`M -900 ${y} H 2000`} stroke="#6c6873" strokeWidth={3} opacity={0.5} />)}
      {[-600, -240, 160, 560, 980, 1400].map((x) => <path key={x} d={`M ${540 + (x - 540) * 0.82} 1470 L ${540 + (x - 540) * 1.5} 2200`} stroke="#6c6873" strokeWidth={3} opacity={0.4} />)}
      <g transform="translate(-60 1500)">
        <path d="M -70 0 V -130 M 70 0 V -130 M -70 -60 H 70" stroke="#59606f" strokeWidth={13} />
        <rect x={-100} y={-360} width={200} height={234} rx={26} fill="#15171f" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M -100 ${-316 + i * 48} H 100`} stroke="#2f3442" strokeWidth={6} />)}
        <rect x={-52} y={-388} width={104} height={32} rx={10} fill="#23262f" /><path d="M -84 -340 V -150" stroke="#fff" strokeWidth={8} opacity={0.12} />
      </g>
      <g transform="translate(1010 1530)"><path d="M -62 0 L -72 -92 H 72 L 62 0 Z" fill="#b5653f" /><g transform="translate(0 14) scale(.86)"><FgLeaves f={f} /></g></g>
      {children}
    </g>
    {warm > 0 && <rect width={1080} height={1920} fill="#ffb867" opacity={0.12 * warm} style={{ mixBlendMode: "screen" }} />}
  </g>
);

// ---------- CTA: the roof at night, and the power comes back ----------
export const ctaCues = () => {
  const s = scenes();
  return {
    a: s.cta,
    ntc: at("NTC चल्छ"),
    ncell: at("कि Ncell"),
    both: at("कि दुवै"),
    power: at("बत्ती आउने"),
    area: at("Area सहित"),
    comment: at("Comment गर्नुस्"),
    hw: at("अनि HelloWokil"),
    follow: at("Follow गर्नुस्"),
    end: s.outro,
  };
};
const TYPED = "तपाईंको Area + NTC / Ncell";
export const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const c = ctaCues();
  const pw = ramp(f, c.power, c.power + 16, (t) => t);
  const flick = f < c.power ? 0 : [0.7, 0.2, 0.9, 0.5][f - c.power] ?? 1;
  const cam: Cam = { x: 560 + Math.sin(f / 30) * 8, y: 960, z: 1.05 + 0.05 * ramp(f, c.a, c.end, (t) => t) };
  const e = exprAt(f, [[0, HX.flat], [c.both, HX.puzzled, 6], [c.power + 4, EX.startle, 4], [c.power + 16, HX.happy, 7]]);
  const joy = ramp(f, c.power + 12, c.power + 22);
  const opt = (a: number, k: string, t: string, col: string, i: number) => {
    const p = spring({ frame: f - a, fps: 30, config: { damping: 14, stiffness: 190 } });
    return (
      <div key={k} style={{ display: "flex", alignItems: "center", gap: 26, height: 128, borderRadius: 34, padding: "0 30px", background: "rgba(8,18,42,.72)", border: `3px solid ${col}`, backdropFilter: "blur(16px)", opacity: f < a ? 0 : 1, transform: `perspective(1200px) translateX(${(1 - p) * (i % 2 ? 320 : -320)}px) rotateY(${(1 - p) * 30}deg) scale(${1 + 0.05 * Math.exp(-Math.max(0, f - a - 6) / 5)})`, boxShadow: `0 18px 50px rgba(0,0,0,.4), 0 0 ${26 + 10 * Math.sin(f / 6)}px ${col}55` }}>
        <span style={{ width: 80, height: 80, borderRadius: 24, background: col, color: "#06203b", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 52 }}>{k}</span>
        <span style={{ fontFamily: font(t), fontWeight: 800, fontSize: 62, color: "#fff", whiteSpace: "nowrap" }}>{t}</span>
      </div>
    );
  };
  const typed = Math.floor(interpolate(f, [c.area, c.comment + 4], [0, TYPED.length], clamp));
  const box = spring({ frame: f - (c.area - 6), fps: 30, config: { damping: 15, stiffness: 180 } });
  const fol = spring({ frame: f - (c.hw - 2), fps: 30, config: { damping: 14, stiffness: 180 } });
  const done = f >= c.follow + 5;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs><linearGradient id="ctad" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#050b18" stopOpacity={0.7} /><stop offset="0.6" stopColor="#050b18" stopOpacity={0.1} /><stop offset="1" stopColor="#050b18" stopOpacity={0.35} /></linearGradient></defs>
        <RoofWorld f={f} cam={cam} id="ct" dawn={0.12} lights={0.03 + 0.97 * flick * pw} tower={{ x: 210, y: 1392, h: 830 }} warm={pw}>
          {/* fairy lights along the parapet come on with the mains */}
          <path d="M -300 1240 Q 60 1330 420 1240 T 1140 1240 T 1800 1240" fill="none" stroke="#1a2036" strokeWidth={5} />
          {Array.from({ length: 24 }).map((_, i) => { const x = -240 + i * 72; return <g key={i} transform={`translate(${x} ${1262 + 26 * Math.sin((i * 72) / 115)})`}><circle r={24} fill="#ffcf7e" opacity={0.3 * flick * pw} /><circle r={9} fill={pw * flick > 0.4 ? "#ffe9b0" : "#3a4258"} /></g>; })}
          <g transform={`translate(660 ${1716 - 16 * Math.abs(Math.sin((f - c.power) / 7)) * joy * (1 - ramp(f, c.power + 46, c.power + 60))}) scale(1.62)`}>
            <Hero id="cth" f={f} e={{ ...e, gx: lerp(-0.2, -0.1, joy), gy: lerp(0.35, -0.25, joy) * (1 - ramp(f, c.area, c.area + 8)), lid: e.lid * blinkAt(f, 15, c.a) }} buds light={pw > 0.5 ? -1 : 1} rim={pw > 0.5 ? "#ffd08a" : "#7fb2ff"} glow={0.3 * (1 - pw) + 0.1}
              pose={{ ...REST, yaw: -0.1, headYaw: -0.12, head: Math.sin(f / 18) * 1.6, nod: lerp(4, 0, pw), spine: Math.sin(f / 26), ...phoneHigh(f, (k) => 0.35 * Math.sin((k - c.power) / 4.2) * joy, spr(f, c.power + 11, 11, 150) - spr(f, c.area - 4, 16, 110), -322), ...(f < c.power ? askHand(f, c.ncell - 4, c.power - 2) : freeHang(f)), shoulderUp: 6 * joy }} hairLag={Math.sin(f / 8) * 3} />
          </g>
        </RoofWorld>
        <rect width={1080} height={1920} fill="url(#ctad)" />
        {pw > 0 && f < c.power + 44 && (
          <g transform="translate(960 1104) scale(0.8)" opacity={1 - ramp(f, c.power + 36, c.power + 44)}>
            {[0, 1, 2].map((i) => <path key={i} d={`M ${-34 - i * 26} ${-12 - i * 24} A ${46 + i * 36} ${46 + i * 36} 0 0 1 ${34 + i * 26} ${-12 - i * 24}`} fill="none" stroke={L.green} strokeWidth={15} strokeLinecap="round" opacity={ramp(f, c.power + 8 + i * 4, c.power + 12 + i * 4)} />)}
            <circle cy={18} r={13} fill={L.green} />
          </g>
        )}
      </svg>
      <div style={{ position: "absolute", left: 60, right: 250, top: 236, fontFamily: F.dev, fontWeight: 800, fontSize: 82, lineHeight: 1.12, color: "#fff", textShadow: "0 8px 34px rgba(0,0,0,.7)" }}>
        <Pop text="तपाईंको Area मा" at={c.a + 3} size={78} color={L.yellow} style={{ textAlign: "left" }} />
        <Pop text="कुन चल्छ?" at={c.a + 24} size={112} style={{ textAlign: "left" }} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 486, display: "flex", flexDirection: "column", gap: 20 }}>
        {opt(c.ntc, "A", "NTC", L.cyanHi, 0)}
        {opt(c.ncell, "B", "Ncell", L.yellow, 1)}
        {opt(c.both, "C", "बत्ती आएपछि दुवै!", L.green, 2)}
      </div>
      {f >= c.area - 6 && f < c.hw + 4 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1404, height: 130, borderRadius: 65, background: "#fff", display: "flex", alignItems: "center", padding: "0 22px 0 44px", gap: 20, boxShadow: "0 26px 70px rgba(0,0,0,.55)", opacity: 1 - ramp(f, c.hw - 4, c.hw + 3), transform: `translateY(${(1 - box) * 220}px)` }}>
          <span style={{ flex: 1, fontFamily: F.dev, fontWeight: 700, fontSize: 50, color: "#0b1a35", whiteSpace: "nowrap" }}>{TYPED.slice(0, typed)}<span style={{ opacity: f % 14 < 8 ? 1 : 0, color: L.cyan }}>|</span></span>
          <span style={{ width: 92, height: 92, borderRadius: 46, background: L.cyan, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${f > c.comment + 6 ? 1 + 0.18 * Math.exp(-(f - c.comment - 6) / 4) : 1})` }}><svg width={48} height={48} viewBox="0 0 48 48"><path d="M 5 7 L 45 24 L 5 41 L 11 26 L 28 24 L 11 22 Z" fill="#fff" /></svg></span>
        </div>
      )}
      {f >= c.hw - 2 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1384, height: 158, borderRadius: 44, background: "rgba(8,18,42,.86)", border: "2px solid rgba(169,205,255,.4)", backdropFilter: "blur(18px)", display: "flex", alignItems: "center", padding: "0 32px", gap: 26, transform: `translateY(${(1 - fol) * 240}px)`, boxShadow: "0 26px 70px rgba(0,0,0,.55)" }}>
          <Img src={staticFile("brand/hello-wokil-logo.png")} style={{ width: 128, filter: "drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff)" }} />
          <span style={{ flex: 1, fontFamily: F.en, fontWeight: 800, fontSize: 56, color: "#fff" }}>HelloWokil</span>
          <span style={{ borderRadius: 26, padding: "20px 38px 22px", background: done ? L.green : L.cyan, color: done ? "#06203b" : "#fff", fontFamily: F.en, fontWeight: 800, fontSize: 44, transform: `scale(${f >= c.follow ? 1 - 0.14 * Math.sin(Math.min(1, (f - c.follow) / 9) * Math.PI) : 1})` }}>{done ? "Following ✓" : "Follow"}</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- outro ----------
const FEATURES = ["नजिर खोज", "Legal Research", "Legal Drafting", "Case Management"];
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const a = scenes().outro;
  const logo = spring({ frame: f - a, fps: 30, config: { damping: 13, stiffness: 170 } });
  const sh = interpolate(f, [a + 10, a + 34], [-60, 160], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(760px 620px at 50% 30%, rgba(49,133,255,.42), rgba(0,0,0,0)), linear-gradient(180deg,#0b1f42,#050b18)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(540 560)">{[0, 1, 2, 3].map((i) => { const p = ((f - a) / 40 + i / 4) % 1; return <circle key={i} r={210 + p * 520} fill="none" stroke={L.cyan} strokeWidth={5 * (1 - p)} opacity={0.5 * (1 - p)} />; })}</g>
      </svg>
      <div style={{ position: "absolute", left: 270, top: 330, width: 540, transform: `scale(${0.7 + 0.3 * logo})`, opacity: Math.min(1, logo * 1.6) }}>
        <Img src={staticFile("brand/hello-wokil-logo.png")} style={{ width: "100%", filter: "drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff) drop-shadow(0 0 30px rgba(169,205,255,.5))" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${sh - 14}%, rgba(255,255,255,.75) ${sh}%, transparent ${sh + 14}%)`, WebkitMaskImage: `url(${staticFile("brand/hello-wokil-logo.png")})`, WebkitMaskSize: "100% 100%", maskImage: `url(${staticFile("brand/hello-wokil-logo.png")})`, maskSize: "100% 100%" }} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 800, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {FEATURES.map((t, i) => {
          const p = spring({ frame: f - (a + 7 + i * 4), fps: 30, config: { damping: 13, stiffness: 210 } });
          return <div key={t} style={{ height: 118, borderRadius: 32, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,.08)", border: "2px solid rgba(169,205,255,.4)", color: "#fff", fontFamily: font(t), fontWeight: 800, fontSize: 44, whiteSpace: "nowrap", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px)` }}>{t}</div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1120, display: "flex", flexDirection: "column", gap: 24 }}>
        {[["7 Days Free Trial", L.yellow, "#0b1a35"], ["Book a Free Demo", "transparent", "#fff"]].map(([t, bg, fg], i) => {
          const p = spring({ frame: f - (a + 24 + i * 6), fps: 30, config: { damping: 11, stiffness: 220 } });
          return <div key={t} style={{ height: 130, borderRadius: 40, display: "flex", alignItems: "center", justifyContent: "center", background: bg, border: i ? "3px solid rgba(255,255,255,.7)" : "none", color: fg, fontFamily: F.en, fontWeight: 800, fontSize: 60, transform: `scale(${f < a + 24 + i * 6 ? 0 : p})`, boxShadow: i ? "none" : "0 0 60px rgba(255,212,71,.45)" }}>{t}</div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1470, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 80, color: "#fff", opacity: ramp(f, a + 32, a + 42), textShadow: "0 0 36px rgba(49,133,255,.8)" }}>hellowokil.com</div>
    </AbsoluteFill>
  );
};
void Note; void mixPose;
