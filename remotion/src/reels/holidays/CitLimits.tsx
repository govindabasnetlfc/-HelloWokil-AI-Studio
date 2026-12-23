import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, ease, ramp, rand } from "../traffic-jam/theme";
import { ClockG, CoinG, Glow, sp } from "../internet-4g/EvParts";
import { L, Note, Pop, useShake } from "./kit";
import { scenes } from "./timing";
import { after } from "./CitSets";
import { EX, HAND, HX, STAND, Student, Villager, blinkAt, exprAt } from "./People";

// S12: two things a longer closure does not pause.

// ---------- S12a: teaching days shrink, the syllabus doesn't ----------
export const schoolCues = () => {
  const a = scenes().school, w = (p: string) => after(p, a), off = w("बिदा थपिन्छ");
  return {
    a,
    off: [0, 4, 8, 12, 16, 20].map((d) => off + d), // six teaching days turn into बिदा, one by one
    chip: w("Syllabus घट्दैन") + 5, // "तालिका मिलाउन गाह्रो · Extra class?"
    syl: w("Syllabus घट्दैन"), // down to the stack of books
    press: w("घट्दैन") - 6, // something tries to press it down
    same: w("घट्दैन"), // it springs back: "उही!"
    end: scenes().bank,
  };
};
const BOOKS: [string, string, string, number][] = [["सामाजिक", "#3b7a58", "#5fae82", 430], ["विज्ञान", "#2f62c4", "#5b8df0", 404], ["गणित", "#c4502e", "#ef7f58", 438], ["नेपाली", "#7a4aa8", "#a377d2", 396], ["English", "#d99a1e", "#ffc95a", 424], ["कम्प्युटर", "#1f8d8a", "#4fc4bf", 410], ["स्वास्थ्य", "#b8395c", "#e76f90", 434], ["भूगोल", "#4a5a7c", "#7c8fb6", 392]];

export const School: React.FC = () => {
  const f = useCurrentFrame();
  const c = schoolCues();
  const look = ramp(f, c.syl - 7, c.syl + 8, ease.inOut);
  const cam = { y: -250 * look, z: 1 + 0.03 * ramp(f, c.a - 7, c.syl, (t) => t) + 0.1 * look + 0.03 * ramp(f, c.syl + 8, c.end + 6, (t) => t) };
  const shake = useShake([c.same], 12, 9);
  const gone = c.off.filter((t) => f >= t).length;
  // the stack is pressed, gives a little, and springs back to full height
  const pr = ramp(f, c.press, c.press + 6, ease.inOut) * (1 - sp(f, c.same, { damping: 7, stiffness: 260 }));
  const e = exprAt(f, [[0, { ...EX.neutral, gy: -0.6 }], [c.off[1], { ...HX.worry, gy: -0.8, gx: 0.2 }, 7], [c.syl, { ...HX.worry, gx: 0.7, gy: -0.7, lid: 1.25 }, 7], [c.same + 2, { ...HX.whatthe, gx: 0.7, gy: -0.8 }, 5]]);
  const cell = 116, gx0 = 124, gy0 = 474;
  const offAt = (i: number) => [9, 17, 3, 11, 24, 15].indexOf(i);
  let y = 1596;
  return (
    <AbsoluteFill style={{ background: "#e9dcbd" }}><AbsoluteFill style={{ transform: `translate(${shake.x}px,${shake.y}px)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="sc-w" x1={0} x2={1} y1={0} y2={1}><stop offset="0" stopColor="#fdf1d3" /><stop offset="1" stopColor="#dcc79c" /></linearGradient>
          <linearGradient id="sc-b" x1={0} x2={1} y1={0} y2={1}><stop offset="0" stopColor="#1f5a48" /><stop offset="1" stopColor="#123b30" /></linearGradient>
          <linearGradient id="sc-l" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#fff" stopOpacity={0.32} /><stop offset="0.35" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.28} /></linearGradient>
        </defs>
        <g transform={`translate(540 ${960 + cam.y}) scale(${cam.z}) translate(-540 -960)`}>
          <rect x={-200} y={-300} width={1500} height={2700} fill="url(#sc-w)" />
          <path d="M -200 1130 H 1300 V 1700 H -200 Z" fill="#7fa8c4" /><path d="M -200 1130 H 1300" stroke="#fff8e6" strokeWidth={12} />
          <rect x={-200} y={1696} width={1500} height={700} fill="#a97f5a" /><path d="M -200 1700 H 1300" stroke="#6f4d33" strokeWidth={10} />
          {/* the board with this month's teaching days */}
          <rect x={72} y={256} width={936} height={802} rx={18} fill="#000" opacity={0.18} transform="translate(10 16)" />
          <rect x={66} y={250} width={948} height={806} rx={18} fill="#9a6a3c" /><rect x={90} y={274} width={900} height={758} rx={8} fill="url(#sc-b)" />
          <path d="M 120 1000 C 300 900 500 1010 700 920 M 200 330 C 400 300 700 360 900 310" stroke="#fff" strokeWidth={26} strokeLinecap="round" opacity={0.03} fill="none" />
          <text x={128} y={384} fontFamily={F.dev} fontWeight={800} fontSize={82} fill="#fff">पढाउने दिन</text>
          <g transform={`translate(${560 + 0} ${352 + Math.sin(f / 5) * 7})`} opacity={gone ? 1 : 0.3}><path d="M 0 -48 V 34 M -32 4 L 0 38 L 32 4" fill="none" stroke={L.red} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" /></g>
          {/* how much teaching time is left */}
          <rect x={632} y={330} width={318} height={42} rx={21} fill="#fff" opacity={0.18} /><rect x={632} y={330} width={318 * (1 - 0.085 * c.off.reduce((s, t) => s + ramp(f, t, t + 5), 0))} height={42} rx={21} fill={gone > 3 ? "#ff7a80" : L.green} />
          {["आ", "सो", "मं", "बु", "बि", "शु", "श"].map((d, i) => <text key={i} x={gx0 + i * 120 + cell / 2} y={458} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={42} fill={i === 0 || i === 6 ? L.cyanHi : "#eaf6ef"}>{d}</text>)}
          {Array.from({ length: 28 }).map((_, i) => {
            const col = i % 7, row = Math.floor(i / 7), wk = col === 0 || col === 6, k = offAt(i), t = k >= 0 ? c.off[k] : Infinity, p = Number.isFinite(t) ? ramp(f, t - 2, t + 5, ease.inOut) : 0, on = p > 0.5;
            const born = sp(f, c.a - 6 + i * 0.35, { damping: 24, stiffness: 230 }), hit = Number.isFinite(t) ? sp(f, t + 1, { damping: 9, stiffness: 260 }) : 1;
            return (
              <g key={i} transform={`translate(${gx0 + col * 120 + cell / 2} ${gy0 + row * 134 + 62}) scale(${born * Math.max(0.04, Math.abs(Math.cos(p * Math.PI))) * (on ? 1.14 - 0.14 * hit : 1)} ${born * (on ? 1.14 - 0.14 * hit : 1)})`}>
                <rect x={-cell / 2} y={-62} width={cell} height={124} rx={18} fill={on ? L.red : wk ? "rgba(127,178,255,.36)" : "#fffdf5"} />
                {on ? <text y={16} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={47} fill="#fff">बिदा</text> : wk ? <circle r={9} fill="#cfe1ff" /> : <path d="M -24 2 L -7 20 L 26 -20" fill="none" stroke="#18a67c" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />}
              </g>
            );
          })}
          {/* desk with the stack */}
          <ellipse cx={760} cy={1880} rx={330} ry={26} fill="#3a2414" opacity={0.3} />
          <path d="M 470 1596 H 1070 L 1092 1650 H 448 Z" fill="#c78f5a" /><rect x={448} y={1650} width={644} height={34} fill="#8a5a36" /><rect x={480} y={1684} width={44} height={420} fill="#7a4d2c" /><rect x={1012} y={1684} width={44} height={420} fill="#7a4d2c" />
          <g transform={`translate(770 1596) scale(${1 + 0.05 * pr} ${1 - 0.17 * pr}) translate(-770 -1596)`}>
            {BOOKS.map(([t, c1, c2, w], i) => {
              const h = 74, drop = sp(f, c.a - 6 + i * 1.5, { damping: 12, stiffness: 190 }), dx = [0, 12, -10, 8, -14, 10, -6, 4][i];
              y -= h;
              const x0 = 770 - w / 2 + dx;
              return (
                <g key={t} transform={`translate(0 ${(1 - drop) * -900}) rotate(${(rand(i * 3.3) - 0.5) * 1.6} 770 ${y})`}>
                  <rect x={x0} y={y} width={w} height={h - 3} rx={10} fill={c1} /><rect x={x0 + 16} y={y + 9} width={w - 6} height={h - 21} rx={3} fill="#fbf4e2" /><path d={`M ${x0 + w - 60} ${y + 22} h 66 M ${x0 + w - 60} ${y + 35} h 66 M ${x0 + w - 60} ${y + 48} h 66`} stroke="#d9cdb0" strokeWidth={3} />
                  <path d={`M ${x0 + 12} ${y} H ${x0 + w - 52} C ${x0 + w - 40} ${y + 20} ${x0 + w - 40} ${y + 50} ${x0 + w - 52} ${y + h - 3} H ${x0 + 12} Q ${x0} ${y + h - 3} ${x0} ${y + h - 14} V ${y + 12} Q ${x0} ${y} ${x0 + 12} ${y} Z`} fill={c1} /><path d={`M ${x0 + 12} ${y} H ${x0 + w - 52} C ${x0 + w - 40} ${y + 20} ${x0 + w - 40} ${y + 50} ${x0 + w - 52} ${y + h - 3} H ${x0 + 12} Q ${x0} ${y + h - 3} ${x0} ${y + h - 14} V ${y + 12} Q ${x0} ${y} ${x0 + 12} ${y} Z`} fill="url(#sc-l)" />
                  <path d={`M ${x0 + 26} ${y + 4} V ${y + h - 7}`} stroke={c2} strokeWidth={8} />
                  <text x={x0 + (w - 30) / 2} y={y + 51} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={47} fill="#fff">{t}</text>
                </g>
              );
            })}
          </g>
          {/* the student looks up at it */}
          <g transform="translate(262 1700) scale(1.92)"><Student id="st" f={f} light={1} e={{ ...e, lid: e.lid * blinkAt(f, 19, c.a) }} pose={{ ...STAND, yaw: 0.2 + 0.12 * look, headYaw: 0.12 + 0.42 * look, nod: -5 - 5 * look, head: -2 - 5 * look + 1.4 * Math.sin(f / 14), shoulderUp: 6 * ramp(f, c.same, c.same + 6), ikL: [40 - 4 * look, -148, -1], foreL: [0.8, 0.74], handAbsL: 128, xL: undefined, handL: { ...HAND.relaxed, side: -1, curl: [0.5, 0.55, 0.6, 0.66] } }} /></g>
        </g>
        <rect width={1080} height={1920} fill="#0a1a34" opacity={0.0} />
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,11,24,.94) 0%, rgba(5,11,24,.82) 30%, rgba(5,11,24,0) 46%)", opacity: look }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 ${960 + cam.y}) scale(${cam.z}) translate(-540 -960)`}>
          {/* fewer days push down on it … and get thrown off */}
          {f >= c.press - 5 && (() => { const fly = ramp(f, c.same, c.same + 7, ease.out), yy = 1000 + 92 * pr - 190 * (1 - ramp(f, c.press - 5, c.press, ease.out)) - 420 * fly; return (
            <g transform={`translate(770 ${yy}) rotate(${24 * fly})`} opacity={(1 - fly) * ramp(f, c.press - 5, c.press - 1)}><rect x={-190} y={-26} width={380} height={24} rx={12} fill={L.red} /><path d="M 0 -196 V -64 M -56 -108 L 0 -52 L 56 -108" fill="none" stroke={L.red} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" /></g>
          ); })()}
        </g>
      </svg>
      <Pop text="SYLLABUS" at={c.syl} size={150} color="#fff" style={{ position: "absolute", left: 30, right: 30, top: 246 }} />
      <Pop text="उही!" at={c.same} size={250} color={L.yellow} glow="rgba(255,212,71,.3)" style={{ position: "absolute", left: 30, right: 30, top: 416 }} />
      {f >= c.chip && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1452, display: "flex", justifyContent: "center", transform: `scale(${sp(f, c.chip, { damping: 13, stiffness: 220 })})` }}>
          <div style={{ background: "rgba(9,23,47,.93)", border: "2px solid rgba(255,212,71,.65)", borderRadius: 999, padding: "9px 32px 14px", fontFamily: F.dev, fontWeight: 800, fontSize: 45, lineHeight: 1.2, color: "#fff", whiteSpace: "nowrap" }}>तालिका मिलाउन गाह्रो · <span style={{ color: L.yellow }}>Extra class?</span></div>
        </div>
      )}
      <Note at={c.a} style={{ left: 48, top: 140, fontSize: 32, padding: "6px 20px 9px" }}>सम्भावित असर</Note></AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- S12b: the approval pauses, the interest doesn't ----------
export const bankCues = () => {
  const a = scenes().bank, w = (p: string) => after(p, a);
  return {
    a,
    move: w("सरकारी Approval"), // the file is on its way to the stamp
    appr: w("Approval रोकिन्छ"),
    stop: w("रोकिन्छ Bank"), // stamp and clock freeze, "PAUSED"
    bank: w("Bank को"), // the green half comes up
    int: w("ब्याज रोकिन्न"), // coins and curve climb
    run: w("रोकिन्न"), // "ब्याज रोकिन्न!"
    end: scenes().keep,
  };
};
const Tag: React.FC<{ t: string; bg: string; fg: string; s?: number; icon: "pause" | "run"; f: number }> = ({ t, bg, fg, s = 1, icon, f }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: bg, color: fg, borderRadius: 24, padding: "8px 26px", fontFamily: F.en, fontWeight: 800, fontSize: 54, lineHeight: 1.15, transform: `scale(${s})`, transformOrigin: "100% 50%", boxShadow: `0 12px 40px ${bg}66` }}>
    <svg width={40} height={44} viewBox="0 0 40 44">{icon === "pause" ? <path d="M 6 3 h 10 v 38 h -10 Z M 24 3 h 10 v 38 h -10 Z" fill={fg} /> : [0, 1].map((i) => <path key={i} d={`M ${2 + i * 17} 6 L ${19 + i * 17} 22 L ${2 + i * 17} 38 Z`} fill={fg} opacity={0.45 + 0.55 * Math.abs(Math.sin(f / 5 - i * 0.9))} />)}</svg>
    {t}
  </div>
);
export const Bank: React.FC = () => {
  const f = useCurrentFrame();
  const c = bankCues();
  const dead = f >= c.stop, k = dead ? c.stop : f; // top half's own clock stands still
  const up = sp(f, c.bank - 7, { damping: 16, stiffness: 150 });
  const shake = useShake([c.stop, c.run], 14, 10);
  const paused = sp(f, c.stop, { damping: 10, stiffness: 250 });
  const H1 = 820 - 436 * Math.min(1, up); // the red half gives way
  const big = (H1 - 384) / 436;
  const file = ramp(k, c.move - 6, c.stop + 4, ease.out), stamp = ramp(k, c.appr - 2, c.stop + 9, ease.inOut);
  const g = Math.max(0, f - (c.bank - 4)), rise = Math.min(1, g / (c.end + 6 - c.bank + 4)), boost = 1 + 0.12 * ramp(f, c.int, c.run + 8);
  const e = exprAt(f, [[0, { ...HX.talk, gy: -0.6 }], [c.stop + 1, { ...HX.worry, gy: -0.9 }, 5], [c.int, { ...HX.whatthe, gy: -0.7 }, 6], [c.run + 3, { ...HX.flat, gy: -0.1 }, 7]]);
  const bars = 7, P = (i: number) => 1 + Math.pow(i / (bars - 1), 1.5) * 7.5;
  const pts = Array.from({ length: 40 }).map((_, i) => { const u = (i / 39) * rise; return [70 + u * 510, 300 - Math.pow(u, 1.45) * 206 * boost] as const; });
  const tip = pts[pts.length - 1];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#2a0f1c 0%,#101c3a 46%,#06281f 100%)" }}><AbsoluteFill style={{ transform: `translate(${shake.x}px,${shake.y}px)` }}>
      <Glow x={540} y={420} r={760} c="rgba(255,65,77,.36)" /><Glow x={540} y={1020} r={820} c="rgba(55,233,176,.34)" o={up} />
      {/* top: the approval */}
      <div style={{ position: "absolute", left: 44, width: 992, top: 236, height: H1, borderRadius: 44, overflow: "hidden", background: dead ? "linear-gradient(180deg,#4c1220,#2a0a15)" : "linear-gradient(180deg,#173463,#0e2148)", border: `5px solid ${dead ? L.red : "rgba(169,205,255,.5)"}`, boxSizing: "border-box", boxShadow: "0 30px 80px rgba(0,0,0,.5)" }}>
        <div style={{ position: "absolute", left: 38, right: 34, top: 26, display: "flex", justifyContent: "space-between", alignItems: "center", height: 80 }}>
          <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 72, letterSpacing: 1, color: "#fff" }}>APPROVAL</span>
          {dead && <Tag t="PAUSED" bg={L.red} fg="#fff" s={2 - paused} icon="pause" f={f} />}
        </div>
        <svg width={982} height={1120} viewBox="0 0 982 1120" style={{ position: "absolute", left: 0, top: 0, filter: dead ? "saturate(.45) brightness(.86)" : undefined }}>
          <g transform={`translate(${491 + 60 * (1 - big)} ${246 + 218 * big}) scale(${0.9 + 0.5 * big}) translate(-590 -252)`}>
            {/* belt, file and the stamp that never lands */}
            <rect x={-300} y={372} width={1600} height={26} rx={13} fill="#0a1530" />{Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={-260 + i * 74 + ((k * 5) % 74)} cy={385} r={8} fill="#5a6d98" />)}
            <g transform={`translate(${-180 + 470 * file} 0) rotate(${-2 + 2 * file} 150 372)`}><path d="M 20 176 H 196 L 236 216 V 372 H 20 Z" fill="#fff" /><path d="M 196 176 V 216 H 236 Z" fill="#c9d3e4" /><path d="M 46 222 H 160 M 46 250 H 204 M 46 278 H 188" stroke="#aab4c6" strokeWidth={10} strokeLinecap="round" /><rect x={118} y={300} width={98} height={56} rx={8} fill="none" stroke={dead ? "#8b97ad" : "#d99a1e"} strokeWidth={5} strokeDasharray="12 9" /></g>
            <g transform={`translate(${456} ${140 + 74 * stamp}) rotate(${-7 * (1 - stamp)})`}><path d="M -16 -44 C -34 -84 34 -84 16 -44 L 22 12 H -22 Z" fill="#a9683a" /><path d="M -13 -48 C -22 -70 2 -76 6 -72" stroke="#e0a877" strokeWidth={7} fill="none" strokeLinecap="round" /><rect x={-54} y={10} width={108} height={30} rx={7} fill="#6f4123" /><rect x={-48} y={38} width={96} height={14} rx={4} fill="#2f62c4" /></g>
            <ClockG x={772} y={250} r={112} time={9.8 + (k - c.a) / 34} numerals />
            {dead && <g transform={`translate(772 250) scale(${paused})`}><circle r={66} fill={L.red} stroke="#fff" strokeWidth={9} /><path d="M -25 -30 h 17 v 60 h -17 Z M 8 -30 h 17 v 60 h -17 Z" fill="#fff" /></g>}
          </g>
        </svg>
      </div>
      {/* him, looking up at both */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 ${1892 - 6 * Math.min(1, up)}) scale(1.62)`}>
          <Villager id="bk" f={f} light={-1} rim="#8ff0cf" hideLegs e={{ ...e, lid: e.lid * blinkAt(f, 23, c.a) }}
            pose={{ ...STAND, yaw: 0.02, headYaw: 0.16 * Math.sin(f / 16), nod: -7 + 6 * ramp(f, c.run + 3, c.run + 12), head: 3 * Math.sin(f / 19), xR: undefined, xL: undefined, handR: { ...HAND.relaxed, curl: [0.16, 0.18, 0.24, 0.28] }, handL: { ...HAND.relaxed, side: -1, curl: [0.16, 0.18, 0.24, 0.28] }, ikR: [-62, -84, 1], ikL: [62, -84, -1], foreR: [0.66, 0.74], foreL: [0.66, 0.74], handAbsR: -46, handAbsL: 46 }} />
        </g>
      </svg>
      {/* bottom: the interest */}
      {up > 0 && (
        <div style={{ position: "absolute", left: 44, width: 992, top: 636, height: 420, borderRadius: 44, overflow: "hidden", background: "linear-gradient(180deg,#0d5140,#083428)", border: `5px solid ${L.green}`, boxSizing: "border-box", boxShadow: `0 30px 90px rgba(0,0,0,.5), 0 0 ${50 + 22 * Math.sin(f / 5)}px ${L.green}66`, transform: `translateX(${(1 - up) * 1120}px)` }}>
          <svg width={982} height={428} viewBox="0 0 982 428" style={{ position: "absolute", left: 0, top: 0 }}>
            <defs><linearGradient id="bk-a" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor={L.green} stopOpacity={0.5} /><stop offset="1" stopColor={L.green} stopOpacity={0.04} /></linearGradient></defs>
            <g transform="translate(0 100)">
              <path d="M 50 306 H 606" stroke="#bff5e2" strokeWidth={5} opacity={0.6} />
              {/* coin piles that keep growing */}
              {Array.from({ length: bars }).map((_, i) => { const n = Math.max(0, Math.min(P(i), (rise * 13 - i) * 1.5)) * boost * 1.25, x = 92 + i * 76; return Array.from({ length: Math.ceil(n) }).map((__, j) => { const q = Math.min(1, n - j), yy = 296 - j * 17 - (1 - q) * 34; return <g key={`${i}-${j}`} opacity={Math.min(1, q * 2)}><ellipse cx={x} cy={yy + 5} rx={36} ry={11} fill="#a8740f" /><ellipse cx={x} cy={yy} rx={36} ry={11} fill={L.yellow} /><ellipse cx={x} cy={yy} rx={24} ry={6.5} fill="none" stroke="#c98f1a" strokeWidth={3} /></g>; }); })}
              <path d={`M 70 300 L ${pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L ")} L ${tip[0].toFixed(1)} 300 Z`} fill="url(#bk-a)" />
              <path d={`M ${pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L ")}`} fill="none" stroke="#eafff7" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
              <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${-14 - 30 * rise})`}><path d="M -8 -30 L 46 0 L -8 30 Z" fill="#eafff7" /></g>
            </g>
            <ClockG x={802} y={262} r={104} time={10 + (f - c.a) / 15} numerals rim={L.green} />
            <CoinG x={802 + Math.cos(f / 6) * 136} y={262 + Math.sin(f / 6) * 134} r={21} spin={f / 4} />
          </svg>
          <div style={{ position: "absolute", left: 38, right: 34, top: 22, display: "flex", justifyContent: "space-between", alignItems: "center", height: 80 }}>
            <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 72, letterSpacing: 1, color: "#fff" }}>INTEREST</span>
            <Tag t="RUNNING" bg={L.green} fg="#04281c" icon="run" f={f} />
          </div>
        </div>
      )}
      <Pop text="ब्याज रोकिन्न!" at={c.run} size={142} color={L.yellow} style={{ position: "absolute", left: 20, right: 20, top: 1068, WebkitTextStroke: "18px #09172F", paintOrder: "stroke" }} />
      <Note at={c.a} style={{ left: 48, top: 140, fontSize: 32, padding: "6px 20px 9px" }}>सम्भावित असर</Note></AbsoluteFill>
    </AbsoluteFill>
  );
};
