import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ikSide, legReach, PROP, SidePerson, walkPose, type Limb3, type Outfit, type SidePose } from "../traffic-jam/RigSide";
import { SKIN } from "../traffic-jam/RigFace";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { at, scenes } from "./timing";
import { L, Num, Paper, PhoneShell, Proposed, Rise, dev } from "./ui";

// Solution 2: a silent SOS. A young woman in a dark lane cannot speak; one long press sends her
// location (with her consent) to police and to a trusted contact, and she sees the confirmation.
// A proposed phone feature, drawn generic (no OS, no app brand), never shown as an existing
// Nepal Police integration.

const P = PROP.adult;
const outfit: Outfit = { top: "#2f4a7a", topSh: "#22385e", bottom: "#2a2f3d", bottomSh: "#1f2330", shoes: "#d8d4cc", jacket: "#7a3b4f" };
const CHEST: [number, number] = [92, -P.torso + 44];
const armTo = (grip: [number, number], lean: number): Limb3 => {
  const r = (-lean * Math.PI) / 180;
  const lx = grip[0] * Math.cos(r) - grip[1] * Math.sin(r), ly = grip[0] * Math.sin(r) + grip[1] * Math.cos(r);
  const [sh, f2] = ikSide(lx - 4, ly - (-P.torso + 16), P.upper, P.fore + 18, -1);
  return [sh, -f2, 8];
};

export const sosCues = () => {
  const s = scenes();
  const press = at("थिच्दा");
  const loc = at("location सहित");
  return {
    hold: Math.max(14, Math.min(30, loc - press - 4)), // the long press, as long as the words allow
    from: s.sos,
    to: s.team,
    two: at("दोस्रो"),
    sos: at("SOS"),
    speak: at("बोल्न सक्ने"),
    button: at("button"),
    press: at("थिच्दा"),
    loc: at("location सहित"),
    police: at("police र emergency"),
    contact: at("contact लाई"),
    alert: at("alert जाओस्"),
  };
};

const SmallPhone: React.FC<{ lit: number }> = ({ lit }) => (
  <g transform="translate(2 4) rotate(-14)">
    <rect x={-10} y={-8} width={20} height={70} rx={5} fill="#0d1120" stroke="#3a4256" strokeWidth={1.5} />
    <rect x={-7.5} y={-4} width={15} height={60} rx={3} fill="#ff6b5e" opacity={0.25 + 0.65 * lit} />
  </g>
);

// A Kathmandu galli at night, in the lane's simple perspective (near edge → far opening x 120…340,
// y 120…600). Walls are addressed by depth s (0 near … 1 far) and height t (0 top … 1 bottom).
type XY = [number, number];
const lerp2 = (a: XY, b: XY, k: number): XY => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const wallPt = (side: "L" | "R", s: number, t: number): XY => {
  const top = side === "L" ? lerp2([0, 0], [120, 120], s) : lerp2([460, 0], [340, 120], s);
  const bot = side === "L" ? lerp2([0, 760], [120, 600], s) : lerp2([460, 760], [340, 600], s);
  return lerp2(top, bot, t);
};
const wallQuad = (side: "L" | "R", s0: number, s1: number, t0: number, t1: number) => {
  const q = [wallPt(side, s0, t0), wallPt(side, s1, t0), wallPt(side, s1, t1), wallPt(side, s0, t1)];
  return `M ${q.map((p) => p.join(" ")).join(" L ")} Z`;
};
const FLAG = ["#3d6fd8", "#f0eee6", "#d6453b", "#2ba36b", "#f0c23a"];

const GalliBack: React.FC<{ f: number }> = ({ f }) => {
  const sway = Math.sin(f / 22) * 2;
  // affine map of a 100 × 20 box onto the sign board on the right wall (for the Devanagari text)
  const s0 = 0.12, s1 = 0.5, t0 = 0.5, t1 = 0.57;
  const p00 = wallPt("R", s0, t0), p10 = wallPt("R", s1, t0), p01 = wallPt("R", s0, t1);
  const m = [(p10[0] - p00[0]) / 100, (p10[1] - p00[1]) / 100, (p01[0] - p00[0]) / 20, (p01[1] - p00[1]) / 20, p00[0], p00[1]];
  return (
    <g>
      {/* far end: hills, houses and a pagoda roof against the night sky */}
      <path d="M 120 330 C 170 300 220 318 260 296 C 300 280 330 300 340 310 L 340 600 L 120 600 Z" fill="#141c33" />
      <g fill="#0e1427">
        <rect x={124} y={420} width={46} height={180} />
        <rect x={290} y={400} width={50} height={200} />
        <rect x={168} y={448} width={30} height={152} />
        {/* three-tier pagoda roof */}
        <path d="M 205 470 L 258 470 L 248 456 L 215 456 Z" />
        <path d="M 212 456 L 251 456 L 243 442 L 220 442 Z" />
        <path d="M 219 442 L 244 442 L 236 428 L 227 428 Z" />
        <rect x={229.5} y={416} width={4} height={12} />
        <rect x={214} y={470} width={35} height={130} />
      </g>
      <circle cx={231.5} cy={414} r={2.5} fill="#e8b954" opacity={0.8} />
      {[[136, 450], [150, 470], [304, 430], [318, 452], [180, 476]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={7} height={9} fill="#ffcf7a" opacity={0.35 + 0.25 * ((i + Math.floor(f / 40)) % 2)} />
      ))}
      {/* left wall: exposed brick */}
      <path d={wallQuad("L", 0, 1, 0, 1)} fill="#4a2a22" />
      {Array.from({ length: 30 }, (_, i) => {
        const t = (i + 1) / 31;
        const [a1, b1] = [wallPt("L", 0, t), wallPt("L", 1, t)];
        return <path key={i} d={`M ${a1[0]} ${a1[1]} L ${b1[0]} ${b1[1]}`} stroke="#2e1813" strokeWidth={1.6} opacity={0.75} />;
      })}
      {Array.from({ length: 30 }, (_, i) =>
        Array.from({ length: 6 }, (_, j) => {
          const sj = (j + (i % 2) * 0.5 + 0.25) / 6;
          const p1 = wallPt("L", sj, i / 31 + 0.002), p2 = wallPt("L", sj, (i + 1) / 31);
          return <path key={`${i}-${j}`} d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]}`} stroke="#2e1813" strokeWidth={1.2} opacity={0.6} />;
        }),
      )}
      {/* a carved Newari window, warm light behind the lattice */}
      <path d={wallQuad("L", 0.14, 0.62, 0.3, 0.47)} fill="#2a160c" />
      <path d={wallQuad("L", 0.2, 0.56, 0.33, 0.44)} fill="#ffb35a" opacity={0.42} />
      {Array.from({ length: 7 }, (_, i) => {
        const sj = 0.2 + (0.36 * (i + 0.5)) / 7;
        const p1 = wallPt("L", sj, 0.33), p2 = wallPt("L", sj, 0.44);
        return <path key={i} d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]}`} stroke="#3b200f" strokeWidth={2.2} />;
      })}
      {[0.36, 0.385, 0.41].map((t, i) => {
        const p1 = wallPt("L", 0.2, t), p2 = wallPt("L", 0.56, t);
        return <path key={i} d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]}`} stroke="#3b200f" strokeWidth={1.6} />;
      })}
      <path d={wallQuad("L", 0.1, 0.66, 0.27, 0.3)} fill="#5a3418" />
      <path d={wallQuad("L", 0.1, 0.66, 0.47, 0.5)} fill="#5a3418" />
      {/* right wall: plaster, a closed shop shutter and its sign */}
      <path d={wallQuad("R", 0, 1, 0, 1)} fill="#2f3549" />
      <path d={wallQuad("R", 0, 1, 0.47, 0.49)} fill="#262b3c" />
      <path d={wallQuad("R", s0, s1, t0, t1)} fill="#7d2a26" />
      <g transform={`matrix(${m.join(" ")})`}>
        <text x={50} y={15} textAnchor="middle" fontFamily="Mukta" fontWeight={800} fontSize={14} fill="#f3dfb2">किराना पसल</text>
      </g>
      <path d={wallQuad("R", s0, s1, 0.585, 0.95)} fill="#565d6b" />
      {Array.from({ length: 14 }, (_, i) => {
        const t = 0.6 + (0.34 * i) / 14;
        const p1 = wallPt("R", s0, t), p2 = wallPt("R", s1, t);
        return <path key={i} d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]}`} stroke="#3c424e" strokeWidth={2} />;
      })}
      <path d={wallQuad("R", 0.62, 0.86, 0.32, 0.45)} fill="#1c2131" />
      <path d={wallQuad("R", 0.65, 0.83, 0.34, 0.43)} fill="#ffd8a0" opacity={0.22} />
      {/* a wooden pole with sagging, tangled wires */}
      <path d="M 92 0 L 100 0 L 104 640 L 92 640 Z" fill="#20160f" />
      {[[0, 150, 460, 120, 70], [0, 175, 460, 150, 60], [96, 120, 460, 210, 50], [96, 135, 330, 260, 40], [0, 210, 460, 180, 80]].map(([x1, y1, x2, y2, sag], i) => (
        <path key={i} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.max(y1, y2) + sag + (i % 2 ? sway : -sway)} ${x2} ${y2}`} fill="none" stroke="#070a12" strokeWidth={2.2} />
      ))}
      {/* prayer flags across the lane */}
      {Array.from({ length: 15 }, (_, i) => {
        const u = (i + 0.5) / 15;
        const x = 10 + u * 440;
        const y = 92 + Math.sin(u * Math.PI) * 46 + Math.sin(f / 14 + i) * 1.2;
        return <path key={i} d={`M ${x - 9} ${y} L ${x + 9} ${y + 1} L ${x + 8} ${y + 22 + Math.sin(f / 9 + i) * 2} L ${x - 8} ${y + 21} Z`} fill={FLAG[i % 5]} opacity={0.62} />;
      })}
      <path d={`M 0 ${90} Q 230 ${182} 460 ${90}`} fill="none" stroke="#0a0d16" strokeWidth={1.5} />
      {/* the far street lamp */}
      <rect x={150} y={250} width={8} height={300} fill="#0b101d" />
      <circle cx={158} cy={248} r={8} fill="#ffd38a" />
      <circle cx={158} cy={248} r={46} fill="#ffd38a" opacity={0.12} />
      {/* ground */}
      <path d="M 120 600 L 340 600 L 460 760 L 0 760 Z" fill="#171c2a" />
      <path d="M 120 600 L 340 600 L 360 626 L 100 626 Z" fill="#1d2333" />
      <ellipse cx={175} cy={680} rx={60} ry={8} fill="#ffd38a" opacity={0.06} />
    </g>
  );
};

// the woman in the lane (illustration), as a short story on the spoken words: she walks in with her
// phone and stops; a figure appears at the far end under the lamp and she looks up; she cannot speak,
// so she presses the SOS button (her phone glows, rings pulse); her location goes out (a pin drops,
// two alerts fly off to police and her contact); at "alert" police lights show at the end of the lane,
// the figure turns away and she breathes out.
const mixLimb = (a: Limb3, b: Limb3, k: number): Limb3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const mixPose = (a: SidePose, b: SidePose, k: number): SidePose => ({
  lean: a.lean + (b.lean - a.lean) * k,
  head: a.head + (b.head - a.head) * k,
  legN: mixLimb(a.legN, b.legN, k),
  legF: mixLimb(a.legF, b.legF, k),
  armN: mixLimb(a.armN, b.armN, k),
  armF: mixLimb(a.armF, b.armF, k),
});
const SC = 0.62; // her scale in the lane
const WALK = { period: 26, stride: 20, swing: 12, lean: 4 };
const walkSpeed = (() => {
  const a = legReach(walkPose(0.06, { stride: WALK.stride }).legN, P).x;
  const b = legReach(walkPose(0.44, { stride: WALK.stride }).legN, P).x;
  return ((a - b) / (0.38 * WALK.period)) * SC;
})();

const Shield: React.FC<{ color: string }> = ({ color }) => (
  <g>
    <circle r={22} fill="#fff" opacity={0.95} />
    <path d="M 0 -13 L 11 -8 L 11 1 C 11 8 6 12 0 15 C -6 12 -11 8 -11 1 L -11 -8 Z" fill={color} />
  </g>
);
const Contact: React.FC = () => (
  <g>
    <circle r={22} fill="#fff" opacity={0.95} />
    <circle cy={-5} r={6} fill="#d6336c" />
    <path d="M -11 12 C -10 2 10 2 11 12 Z" fill="#d6336c" />
  </g>
);

const Lane: React.FC<{ f: number; c: ReturnType<typeof sosCues> }> = ({ f, c }) => {
  const stopAt = c.from + 50;
  const walking = f < stopAt + 8;
  const stand: SidePose = { lean: 3 + Math.sin(f / 30) * 0.5, head: 16, legN: [3, 4, 0], legF: [-4, 6, 0], armN: armTo(CHEST, 3), armF: [-6, 22, 0] };
  const wp = walkPose(((f - c.from) / WALK.period) % 1, { stride: WALK.stride, swing: WALK.swing, lean: WALK.lean });
  const walkP: SidePose = { ...wp, head: 10, armN: armTo(CHEST, WALK.lean) };
  let pose = walking ? mixPose(walkP, stand, ramp(f, stopAt, stopAt + 8, ease.inOut)) : stand;
  // she looks up at the figure, then back down to the phone
  const look = interpolate(f, [c.speak - 6, c.speak + 4, c.button - 8, c.button], [0, 1, 1, 0], clamp);
  // relief after the alert
  const relief = ramp(f, c.alert + 8, c.alert + 26, ease.inOut);
  pose = { ...pose, head: pose.head - 22 * look - 10 * relief, lean: pose.lean - 2 * look - 3 * relief };
  const tremble = f > c.speak && f < c.alert + 6 ? Math.sin(f * 2.1) * 0.9 : 0;
  pose = { ...pose, armN: [pose.armN[0] + tremble, pose.armN[1], pose.armN[2]] };
  const hipY = -Math.max(legReach(pose.legN, P).low, legReach(pose.legF, P).low);
  const x = f < stopAt ? 210 - walkSpeed * (stopAt - f) : 210;

  const lit = ramp(f, c.press, c.press + 6);
  const sent = f >= c.press + c.hold;
  const glow = 0.25 + 0.75 * lit;
  // the figure at the far end
  const figIn = ramp(f, c.speak - 30, c.speak - 6);
  const figOut = ramp(f, c.alert + 4, c.alert + 22);
  const near = ramp(f, c.speak - 30, c.alert, ease.inOut);
  const figS = 0.2 + 0.07 * near;
  const figX = 168 + 10 * near - 40 * figOut;
  // police lights at the end of the lane
  const pol = ramp(f, c.alert - 2, c.alert + 8);
  const flash = Math.floor(f / 5) % 2;
  // phone position (her hand) in lane units
  const ph: [number, number] = [x + 58, 422];
  const pin = ramp(f, c.loc, c.loc + 12, ease.snap);
  return (
    <svg viewBox="0 0 460 760" style={{ width: "100%", height: "100%" }}>
      <defs>
        <linearGradient id="sos-sky" x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#0a1124" />
          <stop offset="1" stopColor="#1b2440" />
        </linearGradient>
        <radialGradient id="sos-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff8a7a" stopOpacity={0.55} />
          <stop offset="1" stopColor="#ff8a7a" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="sos-red" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff3b30" stopOpacity={0.9} />
          <stop offset="1" stopColor="#ff3b30" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="sos-blue" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#2f7bff" stopOpacity={0.9} />
          <stop offset="1" stopColor="#2f7bff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={460} height={760} fill="url(#sos-sky)" />
      <GalliBack f={f} />
      {/* police lights at the far end of the lane: a patrol jeep turns in where the figure stood */}
      {pol > 0 ? (
        <g opacity={pol}>
          <circle cx={150} cy={560} r={95} fill="url(#sos-red)" opacity={flash ? 0.8 : 0.2} />
          <circle cx={190} cy={560} r={95} fill="url(#sos-blue)" opacity={flash ? 0.2 : 0.8} />
          <g transform={`translate(${118 + 14 * (1 - pol)} 0)`}>
            <path d="M 0 598 L 0 580 L 10 566 L 44 566 L 54 580 L 64 582 L 64 598 Z" fill="#0b0f1a" />
            <rect x={14} y={570} width={26} height={9} rx={2} fill="#2a3550" />
            <rect x={12} y={559} width={12} height={7} rx={2} fill="#ff3b30" opacity={flash ? 1 : 0.3} />
            <rect x={30} y={559} width={12} height={7} rx={2} fill="#2f7bff" opacity={flash ? 0.3 : 1} />
            <circle cx={14} cy={599} r={7} fill="#05070c" />
            <circle cx={50} cy={599} r={7} fill="#05070c" />
            <circle cx={62} cy={588} r={4} fill="#fff6d0" />
            <path d="M 62 588 L 120 576 L 120 606 Z" fill="#fff6d0" opacity={0.1} />
          </g>
        </g>
      ) : null}
      {/* the figure under the lamp (a dark silhouette, no face) */}
      {figIn > 0 && figOut < 1 ? (
        <g transform={`translate(${figX} ${612 + 14 * near}) scale(${figS})`} opacity={figIn * (1 - figOut)} style={{ filter: "brightness(0.08)" }}>
          <SidePerson
            id="sos-fig"
            pose={{ lean: 2, head: 4, legN: [2, 3, 0], legF: [-3, 5, 0], armN: [4, 12, 0], armF: [-4, 12, 0], hipY: -(P.thigh + P.shin + P.ankle) + 6 }}
            outfit={{ top: "#222", topSh: "#111", bottom: "#111", bottomSh: "#000", shoes: "#000", hood: true }}
            head={{ hair: "short" }}
            f={f}
          />
        </g>
      ) : null}
      {/* her */}
      <g transform={`translate(${x} 700) scale(${SC})`}>
        <ellipse cx={20} cy={0} rx={90} ry={14} fill="#000" opacity={0.35} />
        {/* long braid down her back (drawn behind the body) */}
        <g transform={`translate(0 ${hipY}) rotate(${pose.lean}) translate(16 ${-P.torso - P.neck}) rotate(${pose.head})`}>
          <path d="M -26 -72 C -60 -62 -70 -14 -62 44 C -60 62 -46 70 -42 56 C -48 14 -46 -30 -22 -58 Z" fill="#1b1410" />
        </g>
        <SidePerson
          id="sos-w"
          pose={{ ...pose, hipY }}
          outfit={outfit}
          head={{ hair: "ponytail" }}
          f={f}
          blink={(f + 9) % 91 < 4 ? 1 : 0}
          holdN={<SmallPhone lit={lit} />}
        />
      </g>
      {/* screen light on her face */}
      <circle cx={ph[0]} cy={ph[1]} r={70} fill="url(#sos-glow)" opacity={glow} />
      {/* SOS rings from her phone while it sends */}
      {f >= c.press
        ? [0, 1, 2].map((k) => {
            const t = ((f - c.press) / 18 + k / 3) % 1;
            const fade = 1 - ramp(f, c.alert + 10, c.alert + 30);
            return <circle key={k} cx={ph[0]} cy={ph[1]} r={10 + t * 120} fill="none" stroke="#ff5a52" strokeWidth={3} opacity={(1 - t) * 0.8 * fade} />;
          })
        : null}
      {/* signal arcs going up once it is sent */}
      {sent
        ? [0, 1, 2].map((k) => {
            const t = ((f - c.press - c.hold) / 14 + k / 3) % 1;
            const r = 20 + t * 60;
            const fade = 1 - ramp(f, c.alert + 10, c.alert + 30);
            return <path key={k} d={`M ${ph[0] - r} ${ph[1] - 30 - t * 40} A ${r} ${r * 0.6} 0 0 1 ${ph[0] + r} ${ph[1] - 30 - t * 40}`} fill="none" stroke="#ffd0c8" strokeWidth={3} opacity={(1 - t) * 0.8 * fade} />;
          })
        : null}
      {/* her location: a pin drops above her */}
      {pin > 0 ? (
        <g transform={`translate(${x + 96} ${150 + 70 * pin})`} opacity={Math.min(1, pin * 2)}>
          <path d="M 0 0 C -6 -10 -18 -18 -18 -32 A 18 18 0 1 1 18 -32 C 18 -18 6 -10 0 0 Z" fill="#ff3b30" stroke="#fff" strokeWidth={3} />
          <circle cx={0} cy={-32} r={6.5} fill="#fff" />
          <ellipse cx={0} cy={3} rx={14 * pin} ry={4 * pin} fill="#ff3b30" opacity={0.35} />
          <g transform="translate(0 -70)" opacity={ramp(f, c.loc + 6, c.loc + 14)}>
            <rect x={-62} y={-18} width={124} height={30} rx={15} fill="#0b1226" stroke="#ff5a52" strokeWidth={1.5} />
            <text x={0} y={3} textAnchor="middle" fontFamily="Mukta" fontWeight={700} fontSize={16} fill="#fff">स्थान पठाइयो</text>
          </g>
        </g>
      ) : null}
      {/* two alerts fly off: police (blue shield) and her contact */}
      {[
        { at: c.police, to: [420, -30] as [number, number], icon: <Shield color="#2a64d6" /> },
        { at: c.contact, to: [40, -30] as [number, number], icon: <Contact /> },
      ].map((a, i) => {
        const t = ramp(f, a.at, a.at + 22, ease.inOut);
        if (t <= 0 || t >= 1) return null;
        const cx = ph[0] + (a.to[0] - ph[0]) * t;
        const cy = ph[1] + (a.to[1] - ph[1]) * t - Math.sin(t * Math.PI) * 60;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${0.7 + 0.5 * Math.sin(t * Math.PI)})`} opacity={1 - ramp(f, a.at + 16, a.at + 22)}>
            {a.icon}
          </g>
        );
      })}
    </svg>
  );
};

const SosScreen: React.FC<{ f: number; c: ReturnType<typeof sosCues> }> = ({ f, c }) => {
  const hold = interpolate(f, [c.press, c.press + c.hold], [0, 1], clamp); // 3-second hold, shortened on screen
  const count = hold < 1 ? Math.max(1, 3 - Math.floor(hold * 3)) : 0;
  const sent = hold >= 1;
  const rip = f - (c.press + c.hold);
  const locIn = Math.max(c.loc, c.press + c.hold + 9); // after the fingertip has left the screen
  const locP = ramp(f, locIn, locIn + 12);
  const pol = ramp(f, c.police, c.police + 10, ease.snap);
  const con = ramp(f, c.contact, c.contact + 10, ease.snap);
  const ok = ramp(f, c.alert + 4, c.alert + 16, ease.snap);
  const btnY = 300;
  const R = 2 * Math.PI * 128;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1a0f18 0%, #2a1220 50%, #13101c 100%)", fontFamily: F.dev, color: "#fff" }}>
      <div style={{ padding: "72px 30px 0", textAlign: "center" }}>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: "#ff9a8f" }}>EMERGENCY SOS</div>
        <div style={{ fontWeight: 700, fontSize: 28, color: "rgba(255,255,255,.75)", marginTop: 4 }}>{sent ? "सहयोग अनुरोध पठाइयो" : "थिचिराख्नुस्"}</div>
      </div>
      {/* the button */}
      <div style={{ position: "absolute", left: "50%", top: btnY, width: 0, height: 0 }}>
        {sent
          ? [0, 1, 2].map((i) => {
              const t = Math.max(0, ((rip / 40 + i / 3) % 1));
              return rip >= 0 ? <div key={i} style={{ position: "absolute", left: -130 - t * 120, top: -130 - t * 120, width: 260 + t * 240, height: 260 + t * 240, borderRadius: 999, border: "4px solid #ff6b5e", opacity: (1 - t) * 0.7 }} /> : null;
            })
          : null}
        <svg width={300} height={300} viewBox="-150 -150 300 300" style={{ position: "absolute", left: -150, top: -150 }}>
          <circle r={128} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={10} />
          <circle r={128} fill="none" stroke="#ff6b5e" strokeWidth={10} strokeLinecap="round" strokeDasharray={R} strokeDashoffset={R * (1 - hold)} transform="rotate(-90)" />
        </svg>
        <div
          style={{
            position: "absolute",
            left: -110,
            top: -110,
            width: 220,
            height: 220,
            borderRadius: 999,
            background: "radial-gradient(circle at 40% 35%, #ff7a6b, #d6332b 70%)",
            boxShadow: "0 20px 60px rgba(214,51,43,.55), inset 0 -8px 20px rgba(0,0,0,.2)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${1 - 0.06 * ramp(f, c.press - 2, c.press + 4) * (sent ? 0 : 1)})`,
          }}
        >
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 70, letterSpacing: 2, lineHeight: 1 }}>SOS</div>
          {f >= c.press && !sent ? <div style={{ fontWeight: 800, fontSize: 40, marginTop: 4 }}>{dev(count)}</div> : null}
          {sent ? (
            <svg width={56} height={56} viewBox="0 0 24 24" style={{ marginTop: 6 }}>
              <path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
        </div>
      </div>
      {/* location */}
      <div style={{ position: "absolute", left: 24, right: 24, top: 500, opacity: locP, transform: `translateY(${(1 - locP) * 20}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 18px", borderRadius: 22, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.14)" }}>
          <div style={{ width: 92, height: 92, borderRadius: 16, overflow: "hidden", position: "relative", flex: "none", background: "#2a3350" }}>
            <svg viewBox="0 0 92 92" style={{ width: "100%", height: "100%" }}>
              {[0, 1, 2].map((i) => <rect key={i} x={0} y={18 + i * 28} width={92} height={7} fill="#3d4870" />)}
              {[0, 1, 2].map((i) => <rect key={`v${i}`} x={14 + i * 30} y={0} width={7} height={92} fill="#3d4870" />)}
              <circle cx={46} cy={46} r={12 + ((f % 30) / 30) * 14} fill="#ff6b5e" opacity={0.3 * (1 - (f % 30) / 30)} />
              <circle cx={46} cy={46} r={8} fill="#ff6b5e" stroke="#fff" strokeWidth={3} />
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 28, lineHeight: 1.15 }}>Location साझा भयो</div>
            <div style={{ fontWeight: 600, fontSize: 21, color: "rgba(255,255,255,.65)" }}>तपाईंले दिएको अनुमतिअनुसार</div>
          </div>
        </div>
      </div>
      {/* alerts */}
      <div style={{ position: "absolute", left: 24, right: 24, top: 650, display: "flex", flexDirection: "column", gap: 12 }}>
        {[
          ["प्रहरी नियन्त्रण कक्ष", "Alert पठाइयो", pol, "shield"],
          ["Emergency contact (दिदी)", "Alert पठाइयो", con, "person"],
        ].map(([t, s, p, ic]) => (
          <div key={t as string} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderRadius: 20, background: "rgba(255,253,248,.95)", color: L.ink, opacity: p as number, transform: `translateX(${(1 - (p as number)) * 120}px)` }}>
            <div style={{ width: 50, height: 50, borderRadius: 14, background: ic === "shield" ? L.blueSoft : "#f3e6c8", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
              {ic === "shield" ? (
                <svg width={28} height={28} viewBox="0 0 24 24"><path d="M12 2 L20 5.5 V11 C20 16 16.4 19.8 12 21.5 C7.6 19.8 4 16 4 11 V5.5 Z" fill={L.blue} /></svg>
              ) : (
                <svg width={28} height={28} viewBox="0 0 24 24"><circle cx={12} cy={8} r={4.4} fill={L.gold} /><path d="M3.5 21 C4.5 15.5 8 13.5 12 13.5 C16 13.5 19.5 15.5 20.5 21 Z" fill={L.gold} /></svg>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: 25, lineHeight: 1.15 }}>{t as string}</div>
              <div style={{ fontWeight: 600, fontSize: 20, color: L.sub }}>{s as string}</div>
            </div>
            <svg width={30} height={30} viewBox="0 0 24 24"><circle cx={12} cy={12} r={11} fill={L.green} /><path d="M6.5 12.5 L10.5 16 L17.5 8.5" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" /></svg>
          </div>
        ))}
      </div>
      {/* confirmation */}
      <div style={{ position: "absolute", left: 24, right: 24, bottom: 46, opacity: ok, transform: `translateY(${(1 - ok) * 30}px)` }}>
        <div style={{ padding: "16px 18px", borderRadius: 22, background: L.green, textAlign: "center", fontWeight: 800, fontSize: 27, boxShadow: "0 16px 40px -12px rgba(31,157,97,.6)" }}>
          ✓ सहयोग आउँदै छ · स्थिति हेर्नुस्
        </div>
      </div>
    </AbsoluteFill>
  );
};

// a fingertip pressing the button (from below the phone)
const Finger: React.FC<{ f: number; c: ReturnType<typeof sosCues>; x: number; y: number }> = ({ f, c, x, y }) => {
  const inP = ramp(f, c.button - 10, c.button + 4, ease.out);
  const outP = ramp(f, c.press + c.hold + 1, c.press + c.hold + 12, ease.inOut);
  const press = ramp(f, c.press - 2, c.press + 4);
  if (inP <= 0 || outP >= 1) return null;
  const dy = (1 - inP) * 700 + outP * 700 - press * 10;
  return (
    <svg width={260} height={760} viewBox="0 0 260 760" style={{ position: "absolute", left: x - 92, top: y - 40 + dy, overflow: "visible" }}>
      <defs>
        <linearGradient id="sos-skin" x1={0} x2={1}>
          <stop offset="0" stopColor={SKIN.shade} />
          <stop offset="0.5" stopColor={SKIN.base} />
          <stop offset="1" stopColor={SKIN.light} />
        </linearGradient>
      </defs>
      {/* index finger reaching up, other fingers curled below, thumb across */}
      <path d="M 70 70 C 70 34 112 34 114 70 L 124 330 C 126 360 66 360 62 330 Z" fill="url(#sos-skin)" />
      <path d="M 78 64 C 82 48 104 48 106 64 L 104 92 C 98 98 86 98 80 92 Z" fill="#e9c3a6" opacity={0.7} />
      <path d="M 76 190 C 88 196 100 196 112 190" stroke={SKIN.deep} strokeWidth={2} fill="none" opacity={0.45} />
      <path d="M 40 330 C 20 380 30 470 60 560 L 230 560 C 250 470 240 380 200 320 C 170 300 140 320 124 330 C 110 350 70 350 60 330 Z" fill="url(#sos-skin)" />
      <path d="M 120 360 C 150 350 180 356 196 372 M 118 410 C 150 400 182 406 200 422" stroke={SKIN.deep} strokeWidth={2.4} fill="none" opacity={0.4} />
      <path d="M 40 360 C 10 380 6 420 36 430 C 70 440 100 420 118 398" fill="url(#sos-skin)" stroke={SKIN.shade} strokeWidth={1.5} />
      <rect x={30} y={540} width={210} height={240} rx={40} fill="#7a3b4f" />
    </svg>
  );
};

export const Sos: React.FC = () => {
  const f = useCurrentFrame();
  const c = sosCues();
  const out = interpolate(f, [c.to - 8, c.to], [1, 0], clamp);
  const laneIn = ramp(f, c.from, c.from + 14);
  const phoneIn = ramp(f, c.sos - 6, c.sos + 12, ease.out);
  const PW = 500, PH = 1020;
  const px = 540, py = 470;
  return (
    <AbsoluteFill style={{ opacity: Math.min(ramp(f, c.from, c.from + 8), out) }}>
      <Paper drift={(f - c.from) * 0.5} />
      <div style={{ position: "absolute", left: 60, top: 236 }}>
        <Num n={2} of={3} at={c.two} label="मोबाइलमा SOS" />
      </div>
      <div style={{ position: "absolute", left: 60, top: 322 }}>
        <Proposed at={c.two + 6} text="प्रस्तावित सुविधा" />
      </div>

      {/* the lane: a framed illustration on the left */}
      <div style={{ position: "absolute", left: 50, top: 430, width: 460, height: 760, borderRadius: 40, overflow: "hidden", boxShadow: "0 40px 80px -30px rgba(14,26,51,.6)", opacity: laneIn, transform: `translateY(${(1 - laneIn) * 40}px)` }}>
        <Lane f={f} c={c} />
        <div style={{ position: "absolute", left: 18, top: 16, padding: "4px 12px 6px", borderRadius: 10, background: "rgba(6,11,24,.6)", fontFamily: F.dev, fontWeight: 600, fontSize: 20, color: C.text }}>उदाहरण (चित्र)</div>
      </div>
      {/* the words */}
      <div style={{ position: "absolute", left: 50, width: 460, top: 1220 }}>
        <Rise words={[["बोल्न", c.speak], ["नसक्दा", c.speak + 6], ["पनि", c.speak + 12]]} size={64} color={L.ink} align="left" shadow="none" />
        {f >= c.button ? (
          <Rise words={[["HELP", c.button], ["माग्न", c.button + 4], ["सकिने", c.button + 8]]} size={64} color={L.red} align="left" shadow="none" style={{ marginTop: -6 }} />
        ) : null}
      </div>

      {/* her phone, close up */}
      <div style={{ position: "absolute", left: px, top: py, width: PW, height: PH, transform: `translateX(${(1 - phoneIn) * 600}px) scale(0.98)`, transformOrigin: "0 0" }}>
        <PhoneShell w={PW} h={PH} dark>
          <SosScreen f={f} c={c} />
        </PhoneShell>
      </div>
      <Finger f={f} c={c} x={px + PW / 2} y={py + 300 + 15} />
    </AbsoluteFill>
  );
};
