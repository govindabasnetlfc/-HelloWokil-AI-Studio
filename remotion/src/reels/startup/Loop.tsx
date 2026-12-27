import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import { askHand, gesture, spr } from "../internet-4g/moves";
import { legTo } from "../holidays/CitSets";
import { L } from "./kit";
import { Kinetic, Stage } from "./Props";
import { Founder, type Pose } from "./Founder";
import { HX, STAND, blinkAt, exprAt } from "./Folk";
import { at, scenes } from "./timing";

// Scene 4: the loop nobody can enter. पैसा छैन → Product → Result → Investment → फेरि पैसा छैन.
const CX = 540, CY = 890, RX = 328, RY = 452;
const pt = (u: number, k = 1): [number, number] => { const a = -Math.PI / 2 + u * Math.PI * 2; return [CX + Math.cos(a) * RX * k, CY + Math.sin(a) * RY * k]; };
const arc = (u0: number, u1: number, k = 1, n = 40) => Array.from({ length: n + 1 }).map((_, i) => { const [x, y] = pt(u0 + ((u1 - u0) * i) / n, k); return `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ");

export const loopCues = () => {
  const s = scenes(), money = at("पैसा नभई"), work = at("काम देखाउन सकिँदैन"), no1 = at("देखाउन सकिँदैन") + 10, inv = at("काम नदेखाई") + 2, again = at("पैसा पाइँदैन");
  return { a: s.loop, b: s.agri, draw: s.loop + 2, hit: [money, work, no1, inv, again], ask: inv + 3 };
};

// where the red token is (turns, 0 = top). It lands on each node on its word, then runs away with itself.
const tokenAt = (f: number, hit: number[]) => {
  if (f <= hit[0]) return 0;
  for (let i = 1; i < hit.length; i++) if (f < hit[i]) return (i - 1 + ease.inOut((f - hit[i - 1]) / (hit[i] - hit[i - 1]))) / 4;
  const t = f - hit[4];
  return 1 + t * 0.016 + t * t * 0.00155; // faster and faster
};

const Icon: React.FC<{ k: number }> = ({ k }) => (
  <g fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
    {k === 0 && <><circle r={21} /><text y={11} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={30} fill="#fff" stroke="none">रु</text></>}
    {k === 1 && <><path d="M -20 -10 L 0 -21 L 20 -10 V 13 L 0 24 L -20 13 Z" /><path d="M -20 -10 L 0 1 L 20 -10 M 0 1 V 24" /></>}
    {k === 2 && <path d="M -20 -20 V 20 H 22 M -8 10 V -2 M 4 10 V -10 M 16 10 V -18" />}
    {k === 3 && <path d="M -22 14 H -12 C -4 14 -2 20 6 20 L 22 10 M -22 2 C -12 -4 -6 2 6 2 M 2 -22 V -8 M -5 -15 H 9" />}
  </g>
);

const NODES: { u: number; w: number; l: [string, string?] }[] = [
  { u: 0, w: 400, l: ["पैसा छैन"] },
  { u: 0.25, w: 326, l: ["Product", "बनाउन सकिँदैन"] },
  { u: 0.5, w: 400, l: ["Result", "देखाउन सकिँदैन"] },
  { u: 0.75, w: 326, l: ["Investment", "पाइँदैन"] },
];

export const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const c = loopCues();
  const draw = ramp(f, c.draw, c.hit[0] - 18, ease.inOut);
  const u = tokenAt(f, c.hit), run = ramp(f, c.hit[4], c.b + 6, (t) => t * t);
  const heat = 0.25 + 0.13 * c.hit.filter((h) => f >= h).length + 0.3 * run;
  const [tx, ty] = pt(u);
  const zoom = 1 + 0.03 * ramp(f, c.a, c.hit[4], (t) => t) + 0.03 * run;
  const shake = run * 3;
  const flow = f * 1.5 + 70 * run * (f - c.hit[4]) / 10;
  const small = ramp(f, c.ask - 8, c.ask + 6, ease.inOut), k = 0.72 - 0.13 * small; // the question grows, he shrinks

  // the founder follows the token round the ring
  const go = f > c.hit[0] ? 1 : 0.4 * ramp(f, c.a + 6, c.a + 30);
  const a = (f > c.hit[0] ? u : 0.12 + 0.1 * Math.sin((f - c.a) / 13)) * Math.PI * 2;
  const slowU = f > c.hit[4] ? Math.sin((f - c.hit[4]) * 0.23) : Math.sin(a); // he can't keep up: the head swings
  const look = slowU * go, up = -Math.cos(a) * go;
  const e0 = exprAt(f, [[0, HX.puzzled], [c.hit[0] + 4, HX.worry, 7], [c.hit[2], HX.annoyed, 7], [c.hit[4] - 2, HX.whatthe, 6]]);
  const pose: Pose = {
    ...STAND, yaw: 0.32 * look, headYaw: 0.62 * look, nod: 5 * up, head: 4 * look + 1.5 * Math.sin(f / 9), spine: 2.5 * look + Math.sin(f / 13),
    ...legTo("R", -12, 372), ...legTo("L", 12, 372),
    ...askHand(f, c.ask - 5, c.b + 60),
    ...(f > c.ask - 5 ? gesture(f, c.ask - 5, c.b + 60) : { armL: [-9 - Math.sin(f / 24) * 1.6 - 4 * look, 22 + 2 * Math.sin(f / 21), -5] as [number, number, number], xL: { k: "rest", curl: 0.45 } as const }),
    shoulderUp: 6 * spr(f, c.ask - 3, 13, 140),
  };

  const node = (i: number) => {
    const n = NODES[i], [x, y] = pt(n.u);
    const inAt = c.draw + 4 + i * 9, p = spr(f, inAt, 13, 170);
    const hit = i === 0 && f >= c.hit[4] ? c.hit[4] : c.hit[i], lit = ramp(f, hit, hit + 5);
    // after the last word every node flares as the token races past it
    const d = Math.abs((((u - n.u) % 1) + 1.5) % 1 - 0.5), pass = run > 0 ? Math.max(0, 1 - d / 0.13) : 0;
    const flash = Math.max(Math.exp(-Math.max(0, f - hit) / 6) * (f >= hit ? 1 : 0), pass * 0.9);
    const h = n.l[1] || (i === 0 && f >= c.hit[4]) ? 150 : 124, again = i === 0 && f >= c.hit[4] - 1;
    return (
      <div key={i} style={{ position: "absolute", left: x - n.w / 2, top: y - h / 2, width: n.w, height: h, borderRadius: 34, opacity: Math.min(1, p * 1.5), transform: `scale(${(0.7 + 0.3 * p) * (1 + 0.1 * flash)})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 18,
        background: "linear-gradient(150deg, #304268, #101a34)", boxShadow: `0 26px 60px -18px rgba(0,0,0,.85), 0 0 ${26 + 70 * flash}px rgba(255,60,80,${(0.2 + 0.7 * flash) * lit}), inset 0 0 0 ${lit > 0.5 ? 2.5 : 2}px rgba(255,255,255,${0.26 + 0.4 * lit})` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "linear-gradient(150deg, #ff5664, #b21026)", opacity: lit, boxShadow: "inset 0 0 0 2.5px rgba(255,255,255,.6)" }} />
        <div style={{ position: "absolute", left: "50%", top: -40, marginLeft: -40, width: 80, height: 80, borderRadius: 40, background: lit > 0.5 ? "#7d0a1c" : "#22325a", boxShadow: `inset 0 0 0 4px ${lit > 0.5 ? "#ffb3ba" : "#5d74a8"}, 0 10px 24px rgba(0,0,0,.5)` }}><svg width={80} height={80} viewBox="-40 -40 80 80"><g opacity={0.65 + 0.35 * lit}><Icon k={i} /></g></svg></div>
        <div style={{ position: "relative", marginTop: 26, textAlign: "center", fontFamily: F.dev, fontWeight: 800, lineHeight: 1.12, color: lit > 0.5 ? "#fff" : "#b9c6e4", textShadow: lit > 0.5 ? "0 3px 14px rgba(70,0,10,.6)" : "none", whiteSpace: "nowrap" }}>
          {again ? <><span style={{ color: L.yellow, fontSize: 48, marginRight: 14 }}>फेरि</span><span style={{ fontSize: 54 }}>{n.l[0]}</span></> : n.l[1] ? <><div style={{ fontFamily: F.en, fontSize: 42 }}>{n.l[0]}</div><div style={{ fontSize: 45 }}>{n.l[1]}</div></> : <span style={{ fontSize: 58 }}>{n.l[0]}</span>}
        </div>
      </div>
    );
  };

  return (
    <Stage tone="red" cx={50} cy={46} amount={0.5 + 1.1 * heat} grid>
      <AbsoluteFill style={{ transform: `translate(${Math.sin(f * 2.1) * shake}px, ${Math.cos(f * 1.7) * shake}px) scale(${zoom})`, transformOrigin: "540px 890px" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <radialGradient id="lp-core" gradientUnits="userSpaceOnUse" cx={CX} cy={CY} r={430}><stop offset="0" stopColor="#ff3b50" stopOpacity={0.3} /><stop offset="0.6" stopColor="#a10f28" stopOpacity={0.14} /><stop offset="1" stopColor="#a10f28" stopOpacity={0} /></radialGradient>
            <radialGradient id="lp-tok"><stop offset="0" stopColor="#fff" /><stop offset="0.28" stopColor="#ffd0d5" /><stop offset="0.5" stopColor="#ff3049" /><stop offset="1" stopColor="#ff3049" stopOpacity={0} /></radialGradient>
            <linearGradient id="lp-floor" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#ff5a6c" stopOpacity={0.45} /><stop offset="1" stopColor="#ff5a6c" stopOpacity={0.05} /></linearGradient>
            <filter id="lp-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={16} /></filter>
          </defs>
          <ellipse cx={CX} cy={CY} rx={RX * 1.3} ry={RY * 1.1} fill="url(#lp-core)" opacity={heat * 1.3} />
          {/* outer ticks and the inner dashed ring turn against each other */}
          <path d={arc(0, 1, 1.13, 120)} fill="none" stroke="#ff9aa6" strokeWidth={14} strokeDasharray="3 25" strokeDashoffset={flow * 0.6} opacity={0.32 * draw} />
          <path d={arc(0, 1, 0.86, 120)} fill="none" stroke="#ff8693" strokeWidth={3} strokeDasharray="34 22" strokeDashoffset={-flow} opacity={0.4 * draw} />
          {/* the channel */}
          <path d={arc(0, Math.max(0.001, draw), 1, 120)} fill="none" stroke="#ff2f49" strokeWidth={46} opacity={0.42 * heat} filter="url(#lp-blur)" strokeLinecap="round" />
          <path d={arc(0, Math.max(0.001, draw), 1, 120)} fill="none" stroke="#3a0a18" strokeWidth={34} strokeLinecap="round" />
          <path d={arc(0, Math.max(0.001, draw), 1, 120)} fill="none" stroke="#c81f38" strokeWidth={34} strokeLinecap="round" opacity={0.3 + 0.3 * heat} />
          <path d={arc(0, Math.max(0.001, draw), 1.045, 120)} fill="none" stroke="#ff9aa6" strokeWidth={2.5} opacity={0.6} />
          <path d={arc(0, Math.max(0.001, draw), 0.955, 120)} fill="none" stroke="#ff9aa6" strokeWidth={2.5} opacity={0.35} />
          {/* lit length behind the token */}
          {f > c.hit[0] && <path d={arc(run > 0 ? u - 0.999 : 0, u, 1, 90)} fill="none" stroke="#ff4058" strokeWidth={24} strokeLinecap="round" opacity={0.85} style={{ filter: "drop-shadow(0 0 16px #ff3049)" }} />}
          {/* arrow heads flowing clockwise */}
          {Array.from({ length: 24 }).map((_, i) => {
            const v = (i / 24 + flow * 0.00042) % 1;
            if (v > draw) return null;
            const [x, y] = pt(v), [x2, y2] = pt(v + 0.004), r = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
            return <path key={i} transform={`translate(${x} ${y}) rotate(${r})`} d="M -9 -11 L 5 0 L -9 11" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={0.55 + 0.3 * heat} />;
          })}
          {/* the floor he stands on */}
          <g opacity={draw}><ellipse cx={CX} cy={1226} rx={150} ry={26} fill="url(#lp-floor)" /><ellipse cx={CX} cy={1226} rx={150} ry={26} fill="none" stroke="#ff9aa6" strokeWidth={3} opacity={0.7} /><ellipse cx={CX} cy={1226} rx={90} ry={14} fill="#1a0610" opacity={0.6} /></g>
          <g transform={`translate(${CX} ${1228 - 400 * k}) scale(${k})`} opacity={ramp(f, c.a - 6, c.a + 6)}>
            <Founder id="lpf" pose={pose} e={{ ...e0, gx: Math.max(-1, Math.min(1, look * 1.2)), gy: -0.5 * up, lid: e0.lid * blinkAt(f, 8, c.a) }} f={f} shoes light={1} rim="#ff8d99" glow={0.14 + 0.2 * heat} glowColor="#ff6b7c" hairLag={-4 * Math.cos(a) * go} />
          </g>
          {/* the token and its tail */}
          {f >= c.hit[0] - 6 && Array.from({ length: 9 }).map((_, i) => { const [x, y] = pt(u - i * (0.006 + 0.016 * run)); return <circle key={i} cx={x} cy={y} r={(30 - i * 2.6) * ramp(f, c.hit[0] - 6, c.hit[0])} fill="#ff3b52" opacity={0.6 - i * 0.06} />; })}
          {f >= c.hit[0] - 6 && <circle cx={tx} cy={ty} r={58 * ramp(f, c.hit[0] - 6, c.hit[0])} fill="url(#lp-tok)" />}
        </svg>
        {[1, 2, 3, 0].map(node)}
      </AbsoluteFill>
      <Kinetic words={[{ t: "समस्या", at: at("समस्या यही हो"), c: "#ff6a7b" }]} size={128} out={c.hit[0] - 2} style={{ top: 516 }} />
      <Kinetic words={[{ t: "सुरु", at: c.ask }, { t: "चाहिँ", at: c.ask + 4 }]} size={92} style={{ top: 508 }} />
      <Kinetic words={[{ t: "कहाँबाट", at: c.ask + 9, c: L.yellow }, { t: "गर्ने?", at: c.ask + 14, c: L.yellow }]} size={102} style={{ top: 624 }} gap={0.2} />
    </Stage>
  );
};
