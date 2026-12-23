import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import { Glow, sp } from "../internet-4g/EvParts";
import { L, Motes, Note, Pop } from "./kit";
import { scenes } from "./timing";
import { AppDoc, BusPark, Counter, HillRoad, HotelGuest, LeafWipe, Room, after, camAt, legTo } from "./CitSets";
import { Bag, EX, Employee, FIST, Folder, HAND, HX, STAND, Villager, blinkAt, exprAt, type Pose } from "./People";

export { Bill, billCues } from "./CitBill";
export { Bank, School, bankCues, schoolCues } from "./CitLimits";

// S10: one man, one signature, four extra days in the city. A small film in five shots:
// hill road → he gets off → the counter → the calendar → the hotel room.
export const citizenCues = () => {
  const a = scenes().citizen, w = (p: string) => after(p, a);
  return {
    a,
    bus: w("अब गाउँबाट"), // the bus comes down
    off: w("आज काठमाडौं") - 5, // cut to the bus park: he steps down
    arrive: w("आएको मान्छेको"), // both feet on the ground, chip "बुधबार"
    desk: w("एउटा Signature") - 5, // counter
    sign: w("Signature बाँकी"), // the form comes up, empty line
    miss: w("बाँकी रह्यो"), // red ring + stamp
    cal: w("काम सोमबार") - 4, // calendar
    mon: w("सोमबार मात्रै"), // Monday turns mint
    red: [w("मात्रै हुने"), w("हुने भयो"), w("भयो भने"), w("भने चार") + 3], // बिही, शुक्र, शनि, आइत
    hotel: w("चार दिन") - 3, // hotel room
    day: [w("चार दिन"), w("दिन काठमाडौंमै"), w("काठमाडौंमै बस्नुपर्‍यो"), w("बस्नुपर्‍यो")], // दिन १ … ४
    end: scenes().bill,
  };
};
type Cues = ReturnType<typeof citizenCues>;

// One shot of the film, melting in over the last one.
const Cut: React.FC<{ a: number; b: number; melt?: number; children: React.ReactNode }> = ({ a, b, melt = 8, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <AbsoluteFill style={{ opacity: melt ? ramp(f, a, a + melt, ease.inOut) : 1 }}>{children}</AbsoluteFill>;
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>;

// बुध → हस्ताक्षर बाँकी → ४ बिदा → सोम, lit as the story reaches each stop
const Line: React.FC<{ f: number; c: Cues }> = ({ f, c }) => {
  const on = [c.arrive, c.miss, c.red[3], c.mon];
  const S = [
    { t: "बुध", x: 0, w: 150, bg: L.yellow, fg: L.ink },
    { t: "हस्ताक्षर बाँकी", x: 206, w: 330, bg: L.red, fg: "#fff" },
    { t: "४ बिदा", x: 592, w: 190, bg: L.red, fg: "#fff" },
    { t: "सोम", x: 838, w: 146, bg: L.green, fg: "#04281c" },
  ];
  const p = sp(f, c.off + 8, { damping: 16, stiffness: 150 });
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 48, top: 244, width: 984, height: 78, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * -40}px)` }}>
      {S.slice(1).map((s, i) => {
        const x0 = S[i].x + S[i].w, q = ramp(f, on[i + 1] - 8, on[i + 1]);
        return <div key={i} style={{ position: "absolute", left: x0, width: s.x - x0, top: 35, height: 8, background: "rgba(9,23,47,.55)" }}><div style={{ width: `${q * 100}%`, height: 8, background: "#fff" }} /></div>;
      })}
      {S.map((s, i) => {
        const q = sp(f, on[i], { damping: 11, stiffness: 240 }), lit = f >= on[i];
        return (
          <div key={s.t} style={{ position: "absolute", left: s.x, width: s.w, height: 78, borderRadius: 39, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 40, lineHeight: 1, paddingTop: 5, boxSizing: "border-box", whiteSpace: "nowrap", background: lit ? s.bg : "#22314f", color: lit ? s.fg : "#c9d6ea", border: lit ? "3px solid rgba(255,255,255,.85)" : "2px solid rgba(201,214,234,.5)", transform: `scale(${lit ? 1.22 - 0.22 * q : 1})`, boxShadow: lit ? `0 8px 30px ${s.bg}88` : "0 8px 24px rgba(0,0,0,.35)" }}>{s.t}</div>
        );
      })}
    </div>
  );
};

// ---------- shot 2: he gets off ----------
const Arrive: React.FC<{ f: number; c: Cues }> = ({ f, c }) => {
  const t0 = c.off + 1; // the right foot reaches down, then the left follows
  const K = 1.34, floor = 1500, step = 160 / K;
  const r = ramp(f, t0, t0 + 11, ease.inOut), l = ramp(f, t0 + 10, t0 + 22, ease.inOut), done = ramp(f, t0 + 20, t0 + 32, ease.inOut);
  const drop = step * (0.62 * ramp(f, t0 + 1, t0 + 13, ease.inOut) + 0.38 * ramp(f, t0 + 11, t0 + 23, ease.inOut)); // hips
  const X = 415 + 86 * ramp(f, t0, t0 + 24, ease.inOut);
  const hipY = floor - 383 * K - step * K + drop * K + 3 * Math.sin(Math.min(1, done) * Math.PI);
  const ank = (p: number, lift: number) => (floor - step * K * (1 - p) - hipY) / K - lift * Math.sin(p * Math.PI);
  const swing = Math.sin((f - t0) / 5) * 7 * Math.exp(-Math.max(0, f - t0 - 22) / 14);
  const e = exprAt(f, [[0, EX.neutral], [t0 + 20, { ...HX.talk, gx: 0.6, gy: -0.5 }, 9]]);
  const cam = camAt(f, [[c.off, 440, 880, 1.12], [c.off + 28, 560, 850, 1.02], [c.desk + 8, 560, 775, 1.22]]);
  const pose: Pose = {
    ...STAND,
    yaw: 0.22,
    headYaw: 0.1 + 0.42 * ramp(f, t0 + 16, t0 + 34, ease.inOut),
    head: -2 + 3 * ramp(f, t0 + 16, t0 + 34),
    nod: 9 * (1 - ramp(f, t0 + 10, t0 + 22, ease.inOut)),
    spine: 2.4 * Math.sin(Math.min(1, (f - t0) / 22) * Math.PI * 2) * (1 - done),
    ...legTo("R", -6, ank(r, 10)),
    ...legTo("L", 6, ank(l, 16)),
    xR: undefined, handR: { ...HAND.relaxed, curl: [0.2, 0.22, 0.28, 0.3] }, ikR: [16, -84, 1], foreR: [0.78, 0.86], handAbsR: -78,
    xL: undefined, handL: { ...FIST, side: -1 }, armL: [-17 - swing * 0.25, 13, 0],
  };
  return (
    <Svg>
      <g transform={cam.t}>
        <BusPark f={f} part="back" />
        <BusPark f={f} part="bus" />
        <ellipse cx={X + 10} cy={floor + 26} rx={170} ry={20} fill="#2a2115" opacity={0.35 * r} />
        <g transform={`translate(${X} ${hipY}) scale(${K})`}>
          <Villager id="ar" f={f} e={{ ...e, lid: e.lid * blinkAt(f, 5, c.off) }} pose={pose} light={1} flat
            lap={<g transform="translate(-4 -98) rotate(-4)"><Folder id="arf" /></g>} hangL={<Bag id="arb" w={166} swing={swing} />} />
        </g>
      </g>
      <LeafWipe f={f} at={c.off + 2} />
    </Svg>
  );
};

// ---------- shot 3: one signature short ----------
const Desk: React.FC<{ f: number; c: Cues }> = ({ f, c }) => {
  const push = ramp(f, c.desk + 2, c.desk + 14, ease.inOut); // he slides the form over
  const up = sp(f, c.sign - 8, { damping: 17, stiffness: 150 }); // it rises to the camera
  const cam = camAt(f, [[c.desk, 560, 900, 1.0], [c.cal, 540, 930, 1.16]]);
  const he = exprAt(f, [[0, HX.talk], [c.miss - 2, HX.worry, 6]]);
  const she = exprAt(f, [[0, EX.neutral], [c.desk + 12, HX.worry, 7]]);
  const px = 410 + 120 * push;
  const s = 0.18 + 0.82 * up, hit = f >= c.miss ? Math.sin((f - c.miss) * 1.9) * 9 * Math.exp(-(f - c.miss) / 4) : 0;
  return (
    <>
      <Svg>
        <g transform={cam.t}>
          <Counter f={f} part="back" />
          <g transform="translate(720 1300) scale(1.34)">
            <Employee id="dk" f={f} e={{ ...she, gx: -0.7, gy: 0.35, lid: she.lid * blinkAt(f, 12, c.desk) }} light={-1} hideLegs
              pose={{ ...STAND, yaw: -0.3, headYaw: -0.42, head: -3 + 2 * Math.sin(f / 13), nod: 5, xL: undefined, handL: { ...HAND.flat, side: -1 }, ikL: [70, -66, -1], handAbsL: 40, xR: undefined, handR: HAND.flat, ikR: [-74, -78, 1], handAbsR: -16 }} />
          </g>
          <Counter f={f} part="front" />
          <g opacity={up > 0.05 ? 0 : 1} transform={`translate(${px} 1186)`}>
            <path d="M -76 -22 L 84 -22 L 104 26 L -88 26 Z" fill="#fff" stroke="#c3ccdb" strokeWidth={2} />
            <path d="M -54 -9 H 66 M -56 3 H 70 M -58 15 H 20" stroke="#aab4c6" strokeWidth={4} />
          </g>
          <g transform="translate(232 1376) scale(1.62)">
            <Villager id="dv" f={f} e={{ ...he, gx: 0.6, gy: 0.2, lid: he.lid * blinkAt(f, 3, c.desk) }} light={1}
              pose={{ ...STAND, yaw: 0.55, headYaw: 0.62, head: 4, spine: 4, xL: undefined, handL: { ...HAND.flat, side: -1 }, ikL: [68 + 62 * push, -128, 1], foreL: [0.84, 0.96], handAbsL: -86 }} />
          </g>
        </g>
        <rect width={1080} height={1920} fill="#050b18" opacity={0.74 * Math.min(1, up)} />
      </Svg>
      {up > 0.02 && (
        <div style={{ position: "absolute", left: 110, top: 384, width: 860, height: 1130, transformOrigin: "50% 60%", transform: `translate(${(1 - up) * -20 + hit}px, ${(1 - up) * 230}px) perspective(1600px) rotateX(${(1 - up) * 62}deg) rotate(${-2.5 + 1.5 * ramp(f, c.sign, c.cal)}deg) scale(${s * (1 + 0.05 * ramp(f, c.sign, c.cal + 8, (t) => t))})` }}>
          <AppDoc f={f} sig={c.sign} miss={c.miss} />
        </div>
      )}
    </>
  );
};

// ---------- shot 4: Monday, and the four red days before it ----------
const Pad: React.FC<{ f: number; x: number; y: number; w: number; h: number; day: string; flip: number; tone: "red" | "mint"; under: string }> = ({ f, x, y, w, h, day, flip, tone, under }) => {
  const p = ramp(f, flip, flip + 7, ease.in), done = f >= flip + 3, hit = sp(f, flip + 2, { damping: 9, stiffness: 260 });
  const c = tone === "red" ? [L.red, "#fff", L.redDeep] : [L.green, "#04281c", "#12a878"];
  const page = (on: boolean): React.CSSProperties => ({ position: "absolute", inset: 0, borderRadius: 22, overflow: "hidden", background: on ? c[0] : "#fffdf8", color: on ? c[1] : L.ink, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: F.dev, fontWeight: 800 });
  const ring: React.CSSProperties = { width: 16, height: 16, borderRadius: 8, background: "#22304f" };
  const face = (on: boolean) => (
    <>
      <div style={{ width: "100%", height: h * 0.21, background: on ? c[2] : "#dfe6f2", borderBottom: "3px solid rgba(0,0,0,.12)", display: "flex", justifyContent: "space-around", alignItems: "center" }}><i style={ring} /><i style={ring} /></div>
      <div style={{ fontSize: w * 0.42, lineHeight: 1, marginTop: h * 0.13 }}>{day}</div>
      {on && <div style={{ fontSize: w * 0.34, lineHeight: 1, marginTop: h * 0.1, padding: "12px 18px 6px", borderRadius: 16, background: tone === "red" ? "#fff" : "#04281c", color: tone === "red" ? L.red : L.green }}>{under}</div>}
    </>
  );
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 900, transform: `translateY(${done ? (1 - hit) * -26 : 0}px) scale(${done ? 1.1 - 0.1 * hit : 1})`, filter: "drop-shadow(0 22px 26px rgba(0,0,0,.4))" }}>
      <div style={page(p > 0)}>{face(p > 0)}</div>
      {p < 1 && <div style={{ ...page(false), transformOrigin: "50% 0%", transform: `rotateX(${p * 118}deg) translateY(${p * -30}px)`, opacity: 1 - Math.max(0, p - 0.7) / 0.3, boxShadow: p > 0 ? "0 24px 40px rgba(0,0,0,.4)" : undefined }}>{face(false)}</div>}
    </div>
  );
};
const Wait: React.FC<{ f: number; c: Cues }> = ({ f, c }) => {
  const W = 184, G = 12, X = (i: number) => 56 + i * (W + G), n = c.red.filter((r) => f >= r).length;
  const e = exprAt(f, [[0, HX.worry], [c.mon, { ...HX.puzzled, gy: -0.7 }, 6], [c.red[1], { ...HX.worry, gy: -0.8 }, 6], [c.red[3], EX.sigh, 7]]);
  // his eyes jump to Monday, then walk back along the four days
  const look = ramp(f, c.mon - 3, c.mon + 4, ease.inOut) * 0.45 - ramp(f, c.red[0] - 2, c.red[0] + 5, ease.inOut) * 0.95 + ramp(f, c.red[0], c.red[3] + 3, (t) => t) * 0.7;
  const z = 1 + 0.07 * ramp(f, c.cal, c.hotel + 8, (t) => t), sag = ramp(f, c.red[2], c.red[3] + 8, ease.inOut);
  const br = ramp(f, c.red[3] + 1, c.red[3] + 9, ease.out);
  const hold = { ...HAND.relaxed, curl: [0.16, 0.18, 0.24, 0.28] as [number, number, number, number] };
  return (
    <AbsoluteFill style={{ background: "radial-gradient(1200px 1200px at 50% 36%, #1c4283 0%, #0f2450 48%, #09172F 100%)" }}>
      <Glow x={540} y={760} r={720} c={n > 1 ? "rgba(255,65,77,.34)" : "rgba(55,233,176,.22)"} />
      <AbsoluteFill style={{ transform: `scale(${z}) translateY(${-10 * z}px)`, transformOrigin: "50% 40%" }}>
        {["बिही", "शुक्र", "शनि", "आइत"].map((d, i) => <Pad key={d} f={f} x={X(i)} y={520 + Math.sin(f / 16 + i) * 5} w={W} h={324} day={d} flip={c.red[i] - 2} tone="red" under="बिदा" />)}
        <Pad f={f} x={X(4)} y={520 + Math.sin(f / 16 + 4) * 5} w={W} h={324} day="सोम" flip={c.mon - 2} tone="mint" under="काम" />
        <Svg>{br > 0 && <path d={`M ${X(0) + 8} 874 V 902 H ${X(0) + 8 + (4 * W + 3 * G - 16) * br} ${br >= 1 ? "V 874" : ""}`} fill="none" stroke={L.red} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}</Svg>
        <Pop text="अर्को Working Day" at={c.mon + 1} size={58} color={L.green} style={{ position: "absolute", right: 56, top: 436, textAlign: "right" }} />
      </AbsoluteFill>
      <Svg>
        <defs><linearGradient id="wa-v" x1={0} x2={0} y1={0} y2={1}><stop offset="0.72" stopColor="#09172F" stopOpacity={0} /><stop offset="1" stopColor="#050b18" stopOpacity={0.9} /></linearGradient></defs>
        <g transform={`translate(560 ${1856 + sag * 12}) scale(${2.02 * z})`}>
          <Villager id="wv" f={f} light={1} rim={n > 1 ? "#ff9aa0" : "#a8f5dc"} e={{ ...e, gx: look * 1.4, lid: e.lid * blinkAt(f, 21, c.cal) }} hideLegs
            pose={{ ...STAND, yaw: look * 0.25, headYaw: look, head: 5 * look + 4 * sag, nod: -6 + 15 * sag, shoulderUp: 6 - 12 * sag, xR: undefined, xL: undefined, handR: hold, handL: { ...hold, side: -1 }, ikR: [-62, -84, 1], ikL: [62, -84, -1], foreR: [0.66, 0.74], foreL: [0.66, 0.74], handAbsR: -46, handAbsL: 46 }}
            lap={<g transform="translate(0 -84)"><Folder id="wf" w={156} h={176} /></g>} />
        </g>
        <rect width={1080} height={1920} fill="url(#wa-v)" />
      </Svg>
    </AbsoluteFill>
  );
};

// ---------- shot 5: four nights in a small hotel ----------
const Hotel: React.FC<{ f: number; c: Cues }> = ({ f, c }) => {
  // four days pass in the window; each new day turns a page of the wall calendar
  const n = Math.max(1, c.day.filter((d) => f >= d).length), t0 = c.day[n - 1], t1 = n < 4 ? c.day[n] : c.end + 6;
  const u = Math.min(1, Math.max(0, (f - t0) / (t1 - t0)));
  const day = f < c.day[0] ? 0.9 : 0.5 + 0.5 * Math.cos((n === 4 ? Math.min(1, u * 1.25) : u * 2) * Math.PI);
  const cam = camAt(f, [[c.hotel, 590, 860, 1.0], [c.end + 6, 556, 850, 1.13]], ease.inOut);
  const e = exprAt(f, [[0, { ...HX.worry, gx: 0.5, gy: -0.3 }], [c.day[1], { ...HX.flat, gy: 0.3, tired: 0.7 }, 8], [c.day[3] - 2, EX.sigh, 8]]);
  return (
    <>
      <Svg>
        <g transform={cam.t}>
          <Room id="rm" f={f} day={Math.max(0, Math.min(1, day))} n={n} k={ramp(f, t0, t0 + 6, ease.in)} bag={<g transform="translate(880 1396)"><Bag id="rmb" w={210} /></g>}>
            <HotelGuest id="rg" f={f} e={{ ...e, lid: e.lid * blinkAt(f, 9, c.hotel) }} tired={ramp(f, c.day[0], c.day[3], ease.inOut)} headYaw={0.3 * (1 - ramp(f, c.day[1] - 2, c.day[1] + 8, ease.inOut)) + 0.03} />
          </Room>
        </g>
      </Svg>
      <Motes n={14} amount={0.35} />
      <Pop text="४ दिन काठमाडौंमै" at={c.day[0]} size={106} color={L.yellow} style={{ position: "absolute", left: 40, right: 40, top: 358, WebkitTextStroke: "16px #09172F", paintOrder: "stroke" }} />
    </>
  );
};

export const Citizen: React.FC = () => {
  const f = useCurrentFrame();
  const c = citizenCues();
  const road = camAt(f, [[c.a - 7, 0, 0, 0.92], [c.off + 4, 0, 0, 1.13]]);
  const chip = sp(f, c.arrive, { damping: 12, stiffness: 230 });
  return (
    <AbsoluteFill style={{ background: L.night }}>
      <Cut a={0} b={c.off + 2} melt={0}>
        <Svg>
          <HillRoad f={f} a={c.a - 7} sign={c.bus + 2} z={road.z} e={{ ...HX.talk, gx: 0.6, lid: HX.talk.lid * blinkAt(f, 4, c.a) }} />
          <LeafWipe f={f} at={c.off + 2} />
        </Svg>
      </Cut>
      <Cut a={c.off + 2} b={c.desk + 9} melt={0}><Arrive f={f} c={c} /></Cut>
      <Cut a={c.desk} b={c.cal + 9}><Desk f={f} c={c} /></Cut>
      <Cut a={c.cal} b={c.hotel + 9}><Wait f={f} c={c} /></Cut>
      <Cut a={c.hotel} b={c.end + 40}><Hotel f={f} c={c} /></Cut>
      <Line f={f} c={c} />
      {f >= c.arrive && f < c.desk + 8 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 356, display: "flex", justifyContent: "center", opacity: 1 - ramp(f, c.desk, c.desk + 7), transform: `scale(${chip})` }}>
          <div style={{ background: "rgba(9,23,47,.86)", border: "2px solid rgba(255,212,71,.7)", borderRadius: 24, padding: "10px 34px 14px", fontFamily: F.dev, fontWeight: 800, fontSize: 52, lineHeight: 1.2, color: "#fff", whiteSpace: "nowrap" }}>
            <span style={{ color: L.yellow }}>बुधबार</span> · काठमाडौं आइपुगे
          </div>
        </div>
      )}
      <Note at={c.a} style={{ left: 48, top: 140, fontSize: 32, padding: "6px 20px 9px" }}>उदाहरण</Note>
    </AbsoluteFill>
  );
};
