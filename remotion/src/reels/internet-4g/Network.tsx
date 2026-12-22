import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { L, Pop, Zap, useShake } from "./kit";
import { netCues } from "./NetCues";
import { camAt, pipeGeom, Town } from "./NetTown";
import { farTowerHead } from "./NetPaint";
import { projOf, town, type House } from "./NetWorld";
import { Cabinet } from "./NetCabinet";

// S08a–S08 "आखिर किन?" → blackout → everyone on Mobile Data → same capacity, more users → traffic jam,
// and S09 the tower's battery. Both scenes show the same live town (NetTown.tsx); this file only
// adds the words, labels and the cabinet, each on its spoken frame.

// ---------- cues for the sound track ----------
export const hoodCues = () => {
  const q = netCues();
  return {
    pullOut: q.akhir + 8, // the camera leaves the window
    blackout: q.out, // transformer spark + the wave of windows (about 20 frames)
    wifiOff: q.wifi, // Wi-Fi signs snap off one by one …
    wifiOffEnd: q.band, // … until here
    phonesOn: q.phones, // phone glows wake up, streams start on q.all
    mobileData: q.mobile,
    pipe: q.tower,
    capacity: q.capacity, // clamp hits 6 frames later
    clamp: q.capacity + 6,
    usersPop: q.chalaune + 4, // first phone icon, then one every 1.5 frames
    users: q.users, // "MORE USERS"
    usersBurst: q.ekkasi, // icons double and double again
    overload: q.dherai, // ring full, red
    swoop: q.swoop, // packets fold down into lanes
    morph: q.suru + 14, // packets become vehicles (about 16 frames)
    network: q.network, // horns from here
    traffic: q.traffic,
    jam: q.jam,
    melt: q.jam + 4, // vehicles melt back into packets
  };
};
const drainKeys = () => {
  const q = netCues();
  return [
    { f: q.bTower, v: 100 },
    { f: q.bBattery, v: 70 },
    { f: q.dhanena, v: 40 },
    { f: q.bhane, v: 10 },
    { f: q.dead - 3, v: 0 },
  ];
};
export const batteryCues = () => {
  const q = netCues();
  return {
    pushIn: q.battery,
    cabinetOpen: q.tyasmathi + 7,
    drainStart: q.bTower,
    steps: drainKeys().map((k) => k.f), // 100, 70, 40, 10, 0 %
    lampFlicker: q.dead - 14,
    dead: q.dead, // power-down: lamp, waves, lights
    noService: q.dead + 5,
    farTower: q.dead + 8,
  };
};

const levelAt = (f: number) => {
  // holds on 100/70/40/10/0 with a quick fall between them
  const k = drainKeys();
  let v = 100;
  for (let i = 1; i < k.length; i++) v += (k[i].v - k[i - 1].v) * ramp(f, k[i].f - 7, k[i].f, ease.inOut);
  return Math.max(0, v);
};

// ---------- small pieces ----------
const Tagline: React.FC<{ children: React.ReactNode; from: number; to?: number; spin?: boolean }> = ({ children, from, to = Infinity, spin }) => {
  const f = useCurrentFrame();
  const o = ramp(f, from, from + 8) * (Number.isFinite(to) ? 1 - ramp(f, to - 6, to) : 1);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 44, top: 122, opacity: o, display: "flex", alignItems: "center", gap: 12, padding: "7px 18px 9px", borderRadius: 14, background: "rgba(6,11,24,.66)", border: "1px solid rgba(255,255,255,.2)", color: "#dfe8f8", fontFamily: F.dev, fontWeight: 700, fontSize: 28, whiteSpace: "nowrap" }}>
      {spin ? (
        <svg width={28} height={28} viewBox="-14 -14 28 28">
          <circle r={12} fill="none" stroke={L.yellow} strokeWidth={3} />
          <path d="M0 0 V-8" stroke="#fff" strokeWidth={3} strokeLinecap="round" transform={`rotate(${f * 24})`} />
          <path d="M0 0 V-6" stroke="#fff" strokeWidth={3} strokeLinecap="round" transform={`rotate(${f * 2 + 90})`} />
        </svg>
      ) : null}
      {children}
    </div>
  );
};

const Row: React.FC<{ top: number; gap?: number; children: React.ReactNode }> = ({ top, gap = 26, children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", alignItems: "baseline", gap }}>{children}</div>
);

// soft dark behind the headline band, so type reads over sky and hills
const Scrim: React.FC<{ o?: number; h?: number }> = ({ o = 1, h = 620 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h, opacity: o, background: "linear-gradient(180deg, rgba(5,9,24,.78) 0%, rgba(5,9,24,.5) 45%, rgba(5,9,24,0) 100%)" }} />
);

const PhoneGlyph: React.FC<{ s: number; on?: string; x?: boolean }> = ({ s, on = "#8fc2ff", x }) => (
  <svg width={s * 0.6} height={s} viewBox="0 0 36 60">
    <rect x={1.5} y={1.5} width={33} height={57} rx={8} fill="#0b1530" stroke="#e8f1ff" strokeWidth={3} />
    <rect x={6} y={8} width={24} height={39} rx={2.5} fill={on} />
    <rect x={13} y={51} width={10} height={3} rx={1.5} fill="#e8f1ff" />
    {x ? <path d="M11 19 L25 35 M25 19 L11 35" stroke="#fff" strokeWidth={5} strokeLinecap="round" /> : (
      <g fill="#fff">
        <rect x={9.5} y={33} width={3.6} height={6} rx={1} />
        <rect x={14.6} y={28} width={3.6} height={11} rx={1} />
        <rect x={19.7} y={22} width={3.6} height={17} rx={1} opacity={0.55} />
      </g>
    )}
  </svg>
);

const SameCapacity: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const q = netCues();
  if (f < q.capacity || f > q.swoop + 14) return null;
  const g = pipeGeom(projOf(camAt(f)));
  const s = spring({ frame: f - q.capacity, fps, config: { damping: 13, stiffness: 210, mass: 0.7 } });
  const out = 1 - ramp(f, q.swoop + 2, q.swoop + 11);
  const lock = spring({ frame: f - q.uhi, fps, config: { damping: 9, stiffness: 260, mass: 0.6 } });
  const y = g.mid[1] - 92, x1 = g.mid[0] - g.r - 34;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, s * 1.4) * out }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M${x1} ${g.mid[1]} H${x1 - 40 * s}`} stroke={L.green} strokeWidth={5} strokeLinecap="round" />
        <circle cx={x1} cy={g.mid[1]} r={7} fill={L.green} />
      </svg>
      <div style={{ position: "absolute", left: 44, width: Math.max(300, x1 - 40 - 44), top: y, transformOrigin: "100% 50%", transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`, padding: "20px 24px 22px", borderRadius: 26, background: "rgba(8,18,42,.72)", border: `2.5px solid ${L.green}`, boxShadow: "0 24px 60px -24px rgba(0,0,0,.9), 0 0 40px -8px rgba(55,233,176,.55)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width={56} height={70} viewBox="0 0 56 70" style={{ overflow: "visible", flex: "none" }}>
            <path d="M14 34 V20 a14 14 0 0 1 28 0 V34" fill="none" stroke="#dffcf2" strokeWidth={7} strokeLinecap="round" transform={`translate(0 ${-9 * (1 - lock)}) rotate(${-14 * (1 - lock)} 42 34)`} />
            <rect x={4} y={31} width={48} height={37} rx={9} fill={L.green} />
            <circle cx={28} cy={47} r={5} fill="#063126" />
            <rect x={26} y={48} width={4} height={11} rx={2} fill="#063126" />
          </svg>
          <div style={{ fontFamily: F.en, fontWeight: 800, color: "#fff", lineHeight: 1.02, letterSpacing: -1 }}>
            <div style={{ fontSize: 50, color: L.green }}>SAME</div>
            <div style={{ fontSize: 50 }}>CAPACITY</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const COLS = 16, ROWS = 3;
const MoreUsers: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const q = netCues();
  if (f < q.chalaune + 2 || f > q.swoop + 14) return null;
  const s = spring({ frame: f - q.chalaune - 2, fps, config: { damping: 15, stiffness: 190, mass: 0.8 } });
  const out = ramp(f, q.swoop - 1, q.swoop + 11, ease.in);
  const N = COLS * ROWS + 16;
  // the first row walks in with "चलाउने मान्छे", then it doubles and doubles again on "एक्कासि धेरै"
  const born = (i: number) => (i < COLS ? q.chalaune + 4 + i * 1.5 : q.ekkasi + Math.log2((i + 1) / COLS) * 6.5 + rand(i) * 2);
  const alarm = ramp(f, q.ekkasi, q.dherai + 4);
  const edge = alarm < 0.5 ? L.yellow : L.red;
  const sh = f > q.ekkasi ? Math.sin(f * 2.3) * 3 * alarm : 0;
  return (
    <div style={{ position: "absolute", left: 50, width: 980, top: 1212, height: 336, opacity: Math.min(1, s * 1.5) * (1 - out), transform: `translate(${sh}px, ${(1 - s) * 120 + out * 160}px)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "rgba(8,16,40,.74)", border: `2.5px solid ${edge}`, boxShadow: `0 30px 80px -30px rgba(0,0,0,.9), 0 0 50px -10px ${edge}` }} />
      <div style={{ position: "absolute", left: 32, top: 16, display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 58, letterSpacing: -1, color: edge }}>
          <span style={{ opacity: ramp(f, q.users, q.users + 4) }}>MORE USERS</span>
        </span>
      </div>
      <svg width={64} height={64} viewBox="-32 -32 64 64" style={{ position: "absolute", right: 30, top: 20, opacity: ramp(f, q.ekkasi, q.ekkasi + 6), transform: `translateY(${-6 * Math.abs(Math.sin(f * 0.4))}px)` }}>
        <path d="M0 26 V-20 M-20 0 L0 -22 L20 0" stroke={edge} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
      {/* waiting places, so the tray never looks empty */}
      <svg width={980} height={336} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: COLS * ROWS }).map((_, i) => (
          <rect key={i} x={34 + (i % COLS) * 57.6} y={96 + Math.floor(i / COLS) * 78} width={38} height={66} rx={9} fill="rgba(143,194,255,.05)" stroke="rgba(169,205,255,.2)" strokeWidth={2} />
        ))}
      </svg>
      {Array.from({ length: N }).map((_, i) => {
        const b = born(i);
        if (f < b) return null;
        const p = spring({ frame: f - b, fps, config: { damping: 11, stiffness: 240, mass: 0.55 } });
        const over = i >= COLS * ROWS;
        const c = i % COLS, r = Math.floor(i / COLS);
        const o = i - COLS * ROWS;
        // the last ones no longer fit: they spill over the top edge
        const x = over ? 60 + o * 57 + rand(i * 3) * 22 : 32 + c * 57.6;
        const y = over ? -44 - rand(i * 7) * 62 : 94 + r * 78;
        const from = over ? 60 : 40;
        const live = 0.5 + 0.5 * Math.sin(f * 0.35 + i * 1.7);
        const col = alarm > 0.3 && live > 1 - alarm * 0.7 ? "#ff8a80" : "#8fc2ff";
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y + (1 - p) * from, transform: `scale(${0.3 + 0.7 * p}) rotate(${over ? (rand(i * 5) - 0.5) * 36 : (1 - p) * 20}deg)`, opacity: Math.min(1, p * 1.6) }}>
            <PhoneGlyph s={70} on={col} />
          </div>
        );
      })}
    </div>
  );
};

const JamTitle: React.FC = () => {
  const f = useCurrentFrame();
  const q = netCues();
  const end = q.battery + 8;
  if (f < q.network || f > end + 8) return null;
  const out = 1 - ramp(f, end, end + 8);
  const word = (text: string, at: number, size: number, color: string, from: number) => {
    if (f < at) return <span style={{ fontSize: size, fontFamily: F.en, fontWeight: 800, opacity: 0, letterSpacing: -3 }}>{text}</span>;
    // each word brakes in like a car: overshoot, dip, stop
    const p = ramp(f, at, at + 7, ease.out);
    const brake = f - at > 5 ? Math.sin(Math.min(1, (f - at - 5) / 8) * Math.PI) * -5 : 0;
    return (
      <span style={{ display: "inline-block", fontFamily: F.en, fontWeight: 800, fontSize: size, letterSpacing: -3, lineHeight: 1, color, transform: `translateX(${(1 - p) * from}px) skewX(${(1 - p) * -18 + brake}deg)`, opacity: Math.min(1, p * 1.7), filter: p < 0.97 ? `blur(${(1 - p) * 12}px)` : undefined, textShadow: `0 6px 0 rgba(4,8,22,.55), 0 14px 40px rgba(0,0,0,.65), 0 0 60px ${color === "#fff" ? "rgba(49,133,255,.55)" : "rgba(255,65,77,.65)"}` }}>
        {text}
      </span>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out }}>
      <div style={{ position: "absolute", left: 60, top: 214 }}>{word("NETWORK", q.network, 104, "#fff", -320)}</div>
      <div style={{ position: "absolute", left: 60, top: 316, display: "flex", gap: 30 }}>
        {word("TRAFFIC", q.traffic, 138, L.yellow, -500)}
        {word("JAM!", q.jam, 138, L.red, 90)}
      </div>
      {f >= q.network + 5 ? (
        <div style={{ position: "absolute", left: 610, top: 238, opacity: ramp(f, q.network + 5, q.network + 11), padding: "7px 20px 10px", borderRadius: 14, background: "rgba(8,16,40,.72)", border: "2px solid rgba(169,205,255,.55)", color: "#dbe9ff", fontFamily: F.en, fontWeight: 700, fontSize: 36, letterSpacing: -0.5, whiteSpace: "nowrap" }}>
          Network Congestion
        </div>
      ) : null}
    </div>
  );
};

const LoadTag: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const f = useCurrentFrame();
  const o = ramp(f, from, from + 8) * (1 - ramp(f, to - 6, to));
  if (o <= 0) return null;
  const P = projOf(camAt(f));
  const h = P.p(0, 0, 500);
  const R = Math.max(96, Math.min(178, P.scaleAt(0, 0, 492) * 72));
  return (
    <div style={{ position: "absolute", left: h[0] + R + 30, top: h[1] - R * 0.72, opacity: o, padding: "4px 16px 7px", borderRadius: 12, background: "rgba(8,16,40,.7)", border: "1.5px solid rgba(169,205,255,.4)", color: "#e6f0ff", fontFamily: F.en, fontWeight: 700, fontSize: 34, whiteSpace: "nowrap" }}>
      Tower load
    </div>
  );
};

// ---------- S08 ----------
export const Hood: React.FC = () => {
  const f = useCurrentFrame();
  const q = netCues();
  const sh = useShake([q.out, q.capacity + 6, q.traffic, q.jam], 12, 9);
  const jamPulse = f > q.suru + 14 ? 0.5 + 0.5 * Math.sin(f * 0.55) : 0;
  const scrim = Math.max(1 - ramp(f, q.ma + 8, q.tower + 10), ramp(f, q.network - 6, q.network + 4));
  return (
    <AbsoluteFill style={{ background: L.navy, overflow: "hidden" }}>
      <Town f={f} style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(1.012)` }} />
      <Scrim o={scrim} />
      {f > q.suru + 14 ? <AbsoluteFill style={{ background: "radial-gradient(75% 60% at 50% 55%, rgba(0,0,0,0) 55%, rgba(255,40,56,.42) 100%)", opacity: ramp(f, q.suru + 14, q.network) * (0.55 + 0.45 * jamPulse) }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(90% 70% at 50% 48%, rgba(0,0,0,0) 60%, rgba(3,6,18,.55) 100%)" }} />
      <Zap at={q.out} color="#cfe6ff" max={0.32} dur={5} />

      <Row top={222}>
        <Pop text="आखिर" at={q.akhir} out={q.whyEnd - 4} size={132} />
        <Pop text="किन?" at={q.kina} out={q.whyEnd - 4} size={168} color={L.yellow} glow="rgba(255,190,60,.45)" />
      </Row>
      <Row top={222}>
        <Pop text="बत्ती" at={q.batti} out={q.wifi - 8} size={140} />
        <Pop text="गयो!" at={q.out} out={q.wifi - 8} size={160} color={L.yellow} glow="rgba(255,190,60,.5)" flickerOut />
      </Row>
      <Row top={236}>
        <WifiWord />
        <Pop text="बन्द" at={q.band} out={q.all - 4} size={140} color={L.red} glow="rgba(255,65,77,.5)" />
      </Row>
      <Row top={236} gap={20}>
        <Pop text="सबै" at={q.all} out={q.tower + 4} size={104} />
        <Pop text="Mobile Data" at={q.mobile} out={q.tower + 4} size={112} color="#9ecbff" glow="rgba(49,133,255,.75)" />
        <Pop text="मा!" at={q.ma} out={q.tower + 4} size={104} />
      </Row>
      <LoadTag from={q.tower + 14} to={q.swoop + 4} />
      <SameCapacity />
      <MoreUsers />
      <JamTitle />
      <Tagline from={q.whyEnd}>उदाहरणका लागि · illustration</Tagline>
    </AbsoluteFill>
  );
};

const WifiWord: React.FC = () => {
  const f = useCurrentFrame();
  const q = netCues();
  if (f < q.wifi || f > q.all + 6) return null;
  const cut = ramp(f, q.band, q.band + 6, ease.inOut);
  return (
    <div style={{ position: "relative" }}>
      <Pop text="Wi-Fi" at={q.wifi} out={q.all - 4} size={140} color={cut > 0.5 ? "#a9b6d0" : L.green} glow={cut > 0.5 ? undefined : "rgba(55,233,176,.55)"} />
      <div style={{ position: "absolute", left: "-4%", top: "56%", width: `${108 * cut}%`, height: 13, borderRadius: 7, background: L.red, transform: "rotate(-5deg)", boxShadow: "0 0 22px rgba(255,65,77,.8)", opacity: 1 - ramp(f, q.all - 4, q.all + 4) }} />
    </div>
  );
};

// ---------- S09 ----------
// four homes left and right of the tower, chosen once by where they stand in the frame
let NS: { h: House; d: number }[] | null = null;
const noServiceHouses = () => {
  if (NS) return NS;
  const P = projOf(camAt(netCues().dead + 10));
  const spots: [number, number, number][] = [[220, 700, 0], [838, 760, 3], [250, 922, 6], [812, 948, 9]];
  NS = spots.map(([x, y, d]) => {
    let h = town().houses[0], bd = 1e9;
    for (const o of town().houses) {
      const p = P.p(o.x, o.y, o.h + 10);
      const k = Math.hypot(p[0] - x, p[1] - y);
      if (k < bd) {
        bd = k;
        h = o;
      }
    }
    return { h, d };
  });
  return NS;
};

const NoService: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const q = netCues();
  if (f < q.dead + 3) return null;
  const P = projOf(camAt(f));
  return (
    <>
      {noServiceHouses().map(({ h, d }, i) => {
        const at = q.dead + 4 + d;
        if (f < at) return null;
        const p = P.p(h.x, h.y, h.h + 10);
        const s = spring({ frame: f - at, fps, config: { damping: 11, stiffness: 230, mass: 0.6 } });
        const flip = f - at < 4;
        return (
          <div key={i} style={{ position: "absolute", left: p[0], top: p[1], transform: `translate(-50%, -100%) scale(${0.4 + 0.6 * s})`, transformOrigin: "50% 100%", opacity: Math.min(1, s * 1.6), display: "flex", alignItems: "center", gap: 12, padding: "9px 18px 11px 12px", borderRadius: 18, background: "rgba(24,8,20,.84)", border: `2.5px solid ${L.red}`, boxShadow: "0 16px 40px -14px rgba(0,0,0,.9)", whiteSpace: "nowrap" }}>
            <PhoneGlyph s={50} on={flip ? "#8fc2ff" : "#c22a3a"} x={!flip} />
            <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 35, letterSpacing: -0.5, color: "#fff" }}>No Service</span>
          </div>
        );
      })}
    </>
  );
};

const FarTag: React.FC = () => {
  const f = useCurrentFrame();
  const q = netCues();
  const o = ramp(f, q.dead + 9, q.dead + 15);
  if (o <= 0) return null;
  const p = farTowerHead(projOf(camAt(f)));
  return (
    <div style={{ position: "absolute", left: Math.min(p[0] + 20, 1036), top: p[1] - 82, transform: "translateX(-100%)", opacity: o, display: "flex", alignItems: "flex-end", gap: 12, padding: "5px 16px 9px", borderRadius: 14, background: "rgba(8,16,40,.78)", border: "1.5px solid rgba(169,205,255,.5)", color: "#e6f0ff", fontFamily: F.dev, fontWeight: 700, fontSize: 34, whiteSpace: "nowrap" }}>
      टाढाको Tower
      <svg width={42} height={34} viewBox="0 0 42 34" style={{ marginBottom: 6 }}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 11} y={24 - i * 8} width={8} height={10 + i * 8} rx={2} fill={i === 0 ? (Math.sin(f * 0.6) > -0.4 ? L.yellow : "#5b678a") : "#4a5678"} />
        ))}
      </svg>
    </div>
  );
};

const KeyLines: React.FC = () => {
  const f = useCurrentFrame();
  const q = netCues();
  const line = (at: number, a: string, b: string, col: string) => {
    const p = ramp(f, at, at + 9, ease.snap);
    return (
      <div style={{ opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * -60}px)`, display: "flex", alignItems: "baseline", gap: 14, fontSize: 47, lineHeight: 1.42, fontWeight: 800, whiteSpace: "nowrap" }}>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: col, alignSelf: "center", boxShadow: `0 0 16px ${col}` }} />
        <span style={{ fontFamily: F.en, color: col, letterSpacing: -1 }}>{a}</span>
        <span style={{ color: "#fff" }}>=</span>
        <span style={{ fontFamily: F.dev, color: "#fff" }}>{b}</span>
      </div>
    );
  };
  if (f < q.bBattery - 2) return null;
  return (
    <div style={{ position: "absolute", left: 56, top: 206, padding: "8px 30px 12px 24px", borderRadius: 26, background: "rgba(8,16,40,.72)", border: "1.5px solid rgba(169,205,255,.3)", opacity: ramp(f, q.bBattery - 2, q.bBattery + 5) }}>
      {line(q.bBattery, "Battery Backup", "Tower चलाउने", L.yellow)}
      {line(q.dhanena, "Capacity", "धेरै जनालाई धान्ने", L.green)}
    </div>
  );
};

export const Battery: React.FC = () => {
  const f = useCurrentFrame();
  const q = netCues();
  const sh = useShake([q.dead], 14, 9);
  const o0 = q.tyasmathi + 7;
  const grow = ramp(f, o0, o0 + 13, ease.snap);
  const flap = ramp(f, o0 + 8, o0 + 20, ease.inOut);
  const lv = levelAt(f);
  const alive = f < q.dead - 14 ? 1 : f < q.dead ? 0.62 + 0.38 * Math.abs(Math.sin(f * 1.9)) : [0.8, 0.15, 0.6, 0.05, 0.25, 0][Math.min(5, f - q.dead)];
  // the cabinet grows out of the real shelter at the tower's foot
  const P = projOf(camAt(f));
  const sp = P.p(62, 52, 16);
  const X = 60, Y = 982, W = 960, H = 560;
  const cx = sp[0] + (X + W / 2 - sp[0]) * grow, cy = sp[1] + (Y + H / 2 - sp[1]) * grow;
  const sc = 0.06 + 0.94 * grow;
  const drift = Math.sin(f * 0.045) * 5;
  const mast = P.p(0, 0, 150);
  return (
    <AbsoluteFill style={{ background: L.navy, overflow: "hidden" }}>
      <Town f={f} style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(1.012)` }} />
      <Scrim o={Math.max(1 - ramp(f, q.battery + 8, q.battery + 18), ramp(f, q.bBattery - 6, q.bBattery + 4))} h={560} />
      <AbsoluteFill style={{ background: "radial-gradient(90% 70% at 50% 42%, rgba(0,0,0,0) 55%, rgba(3,6,18,.6) 100%)" }} />
      {f >= q.dead ? <AbsoluteFill style={{ background: "#02040d", opacity: interpolate(f, [q.dead, q.dead + 2, q.dead + 14], [0, 0.5, 0.08], clamp) }} /> : null}
      {grow > 0.01 ? (
        <>
          {/* the feed from the cabinet up the mast */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path d={`M${X + 60} ${Y - 14} L${sp[0] - 34} ${sp[1] - 26} M${X + W - 60} ${Y - 14} L${sp[0] + 40} ${sp[1] - 26}`} stroke="#cfe3ff" strokeWidth={2.5} strokeDasharray="4 10" opacity={0.5 * grow} />
            {[0, 1].map((k) => (
              <path key={k} d={`M${X + 806} ${Y - 20} C${X + 800} ${Y - 90} ${mast[0] + 60} ${mast[1] + 40} ${mast[0] + 6} ${mast[1]}`} fill="none" stroke={k ? "#fff" : alive > 0.05 ? "#37E9B0" : "#3d4a66"} strokeWidth={k ? 4 : 9} strokeDasharray={k ? "14 24" : undefined} strokeDashoffset={-f * 5} strokeLinecap="round" opacity={grow * (k ? alive : 0.9)} />
            ))}
          </svg>
          <div style={{ position: "absolute", left: cx - W / 2, top: cy - H / 2 + drift * grow, width: W, height: H, transform: `perspective(1600px) scale(${sc}) rotateY(${(1 - grow) * -30 + Math.sin(f * 0.03) * 1.6}deg) rotateX(${2 + Math.cos(f * 0.04) * 1.1}deg)`, filter: "drop-shadow(0 34px 50px rgba(0,0,0,.6))" }}>
            <Cabinet f={f} level={lv} shown={ramp(f, q.bTower - 2, q.bTower + 5)} alive={alive} flap={flap} />
          </div>
        </>
      ) : null}
      <NoService />
      <FarTag />
      <KeyLines />
      <JamTitle />
      <Tagline from={q.tyasmathi} spin>सरल time-lapse · वास्तविक समय होइन</Tagline>
    </AbsoluteFill>
  );
};
