import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { ikSide, legReach, Limb3, Outfit, PROP, Prop, SidePerson, SidePose, walkPose } from "../traffic-jam/RigSide";
import { NepalFlag } from "./Dispatch";
import { at, endOf } from "./timing";
import { DemoTag } from "./ui";

// The 911 / 100 comparison as one short story, told twice on the same street layout:
// a woman walks home at night, a man follows her and waits outside her gate, she calls for help.
// USA: the call is answered, her location is tracked and a police car arrives.
// Nepal: the same evening in a Kathmandu lane; 100 rings out, she redials, and when it is finally
// answered she is told to call another police post. Illustrative, not a real call or a real place.
export type StreetKind = "us" | "np";

const P: Prop = PROP.adult;
const K = 0.4; // people scale (world px per rig unit)
const GROUND = 922; // sidewalk contact line (world y)
const GATE = 1440; // gate in front of her door (world x)
const MAN_STOP = 1092; // he waits here, just outside her gate
const CAM_END = 560;
const WORLD_TOP = 372; // screen y of the world's top

const groundHip = (pose: SidePose) => -Math.max(legReach(pose.legN, P).low, legReach(pose.legF, P).low);
const walkSpeed = (period: number, stride: number) => {
  const a = legReach(walkPose(0.06, { stride }).legN, P).x;
  const b = legReach(walkPose(0.44, { stride }).legN, P).x;
  return ((a - b) / (0.38 * period)) * K;
};
const mixLimb = (a: Limb3, b: Limb3, t: number): Limb3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// near arm holding the phone at a target point (hip-relative rig units), solved like the operator's grip
const armTo = (grip: [number, number], lean: number): Limb3 => {
  const r = (-lean * Math.PI) / 180;
  const lx = grip[0] * Math.cos(r) - grip[1] * Math.sin(r), ly = grip[0] * Math.sin(r) + grip[1] * Math.cos(r);
  const [sh, f2] = ikSide(lx - 4, ly - (-P.torso + 16), P.upper, P.fore + 18, -1);
  return [sh, -f2, 8];
};
const EAR: [number, number] = [22, -P.torso - P.neck - 44];
const CHEST: [number, number] = [96, -P.torso + 40];
const standPose = (f: number, lean = 2, head = 0): SidePose => ({
  lean: lean + Math.sin(f / 40) * 0.6,
  head,
  legN: [3, 4, 0],
  legF: [-3, 5, 0],
  armN: [4, 14, 0],
  armF: [-2, 12, 0],
});

const Phone: React.FC<{ lit: number }> = ({ lit }) => (
  <g transform="translate(-2 6) rotate(-10)">
    <rect x={-9} y={-6} width={18} height={66} rx={5} fill="#0d1120" stroke="#3a4256" strokeWidth={1.5} />
    <rect x={-6.5} y={-2} width={13} height={56} rx={3} fill="#9cc3ff" opacity={0.25 + 0.6 * lit} />
  </g>
);

// ---------- sets ----------
const Stars: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {Array.from({ length: 46 }, (_, i) => (
      <circle key={i} cx={rand(i + 3) * 1800} cy={30 + rand(i + 91) * 380} r={0.8 + rand(i + 7) * 1.4} fill="#fff" opacity={0.25 + 0.35 * Math.abs(Math.sin(f / 20 + i))} />
    ))}
  </g>
);

const Lamp: React.FC<{ x: number; warm: boolean; f: number }> = ({ x, warm, f }) => {
  const col = warm ? "#ffcf7a" : "#e6f0ff";
  const flick = 0.92 + 0.08 * Math.sin(f * 0.9) * Math.sin(f * 0.37);
  return (
    <g>
      <path d={`M ${x + 58} 470 L ${x - 70} ${GROUND + 14} L ${x + 190} ${GROUND + 14} Z`} fill={col} opacity={0.1 * flick} />
      <ellipse cx={x + 60} cy={GROUND + 10} rx={150} ry={20} fill={col} opacity={0.16 * flick} />
      <rect x={x - 5} y={440} width={10} height={GROUND - 440 + 6} fill="#1a1f2c" />
      <path d={`M ${x} 446 C ${x + 10} 420 ${x + 40} 414 ${x + 62} 424`} fill="none" stroke="#1a1f2c" strokeWidth={8} />
      <rect x={x + 44} y={422} width={36} height={14} rx={5} fill="#1a1f2c" />
      <ellipse cx={x + 62} cy={438} rx={14} ry={5} fill={col} opacity={flick} />
      <circle cx={x + 62} cy={440} r={40} fill={col} opacity={0.18 * flick} />
    </g>
  );
};

const Win: React.FC<{ x: number; y: number; w: number; h: number; lit: number; frame: string; warm?: string }> = ({ x, y, w, h, lit, frame, warm = "#ffcf8a" }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#141a2b" />
    <rect x={x} y={y} width={w} height={h} fill={warm} opacity={lit} />
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={frame} strokeWidth={6} />
    <path d={`M ${x + w / 2} ${y} V ${y + h} M ${x} ${y + h / 2} H ${x + w}`} stroke={frame} strokeWidth={4} />
  </g>
);

const UsSet: React.FC<{ f: number; lit: number; doorOpen: number }> = ({ f, lit, doorOpen }) => (
  <g>
    {/* neighbours */}
    {[
      [180, 480, "#3b4660"],
      [700, 450, "#44506b"],
    ].map(([x, w, c], i) => (
      <g key={i}>
        <path d={`M ${+x - 20} 560 L ${+x + +w / 2} 410 L ${+x + +w + 20} 560 Z`} fill="#232a3c" />
        <rect x={+x} y={560} width={+w} height={GROUND - 560 - 40} fill={c as string} />
        {Array.from({ length: 9 }, (_, k) => (
          <path key={k} d={`M ${+x} ${580 + k * 32} H ${+x + +w}`} stroke="#000" strokeWidth={1.4} opacity={0.18} />
        ))}
        <Win x={+x + 50} y={620} w={110} h={120} lit={i === 0 ? 0.55 : 0.12} frame="#d8dde8" />
        <Win x={+x + +w - 170} y={620} w={110} h={120} lit={0.08} frame="#d8dde8" />
        <ellipse cx={+x + +w * 0.5} cy={GROUND - 40} rx={70} ry={40} fill="#1d3a2c" />
      </g>
    ))}
    {/* her house: siding, gable roof, porch light */}
    <path d="M 1150 560 L 1380 380 L 1610 560 Z" fill="#262d40" />
    <path d="M 1150 560 L 1380 380 L 1610 560" fill="none" stroke="#e8ecf4" strokeWidth={5} opacity={0.7} />
    <rect x={1180} y={560} width={400} height={GROUND - 600} fill="#56647f" />
    {Array.from({ length: 10 }, (_, k) => (
      <path key={k} d={`M 1180 ${582 + k * 30} H 1580`} stroke="#000" strokeWidth={1.4} opacity={0.18} />
    ))}
    <Win x={1206} y={612} w={170} h={176} lit={0.15 + 0.85 * lit} frame="#eef1f7" />
    {/* door */}
    <rect x={1416} y={690} width={92} height={GROUND - 690 - 38} fill="#2c1f1a" />
    <rect x={1416} y={690} width={92 * (1 - doorOpen * 0.85)} height={GROUND - 690 - 38} fill="#6b3f2a" stroke="#eef1f7" strokeWidth={4} />
    <circle cx={1416 + 92 * (1 - doorOpen * 0.85) - 14} cy={800} r={4} fill="#e8b954" />
    <circle cx={1530} cy={700} r={10} fill="#ffcf7a" />
    <circle cx={1530} cy={700} r={46} fill="#ffcf7a" opacity={0.16} />
    {/* picket fence with a gate gap, mailbox */}
    {Array.from({ length: 30 }, (_, k) => {
      const x = 1150 + k * 16;
      if (x > GATE - 46 && x < GATE + 50) return null;
      return <path key={k} d={`M ${x} ${GROUND - 4} V ${GROUND - 76} L ${x + 5} ${GROUND - 84} L ${x + 10} ${GROUND - 76} V ${GROUND - 4} Z`} fill="#e9ecf2" opacity={0.86} />;
    })}
    <rect x={1150} y={GROUND - 64} width={GATE - 46 - 1150} height={7} fill="#e9ecf2" opacity={0.86} />
    <rect x={GATE + 50} y={GROUND - 64} width={1630 - GATE - 50} height={7} fill="#e9ecf2" opacity={0.86} />
    <rect x={1120} y={GROUND - 110} width={8} height={106} fill="#2a2f3a" />
    <rect x={1100} y={GROUND - 136} width={50} height={30} rx={12} fill="#2f5a8a" />
    {/* tree */}
    <rect x={630} y={640} width={18} height={GROUND - 640} fill="#2a1f1a" />
    <circle cx={640} cy={600} r={90} fill="#1b3527" />
    <circle cx={590} cy={640} r={60} fill="#1f3c2c" />
    <circle cx={700} cy={630} r={66} fill="#18301f" />
  </g>
);

const NpSet: React.FC<{ f: number; lit: number; doorOpen: number }> = ({ f, lit, doorOpen }) => {
  const brick = "#6e3a28";
  const brickD = "#55301f";
  const wood = "#2e1c12";
  return (
    <g>
      {/* neighbour: shop house with a closed shutter */}
      <rect x={140} y={360} width={520} height={GROUND - 360} fill={brickD} />
      {Array.from({ length: 22 }, (_, k) => (
        <path key={k} d={`M 140 ${372 + k * 24} H 660`} stroke="#000" strokeWidth={1} opacity={0.14} />
      ))}
      {[420, 560].map((y) => [190, 330, 470].map((x) => <Win key={`${x}-${y}`} x={x} y={y} w={90} h={100} lit={x === 330 && y === 420 ? 0.5 : 0.06} frame={wood} />))}
      <rect x={180} y={700} width={440} height={GROUND - 700} fill="#4b5363" />
      {Array.from({ length: 14 }, (_, k) => (
        <path key={k} d={`M 180 ${712 + k * 15} H 620`} stroke="#2a2f3a" strokeWidth={3} />
      ))}
      <rect x={200} y={660} width={400} height={36} rx={4} fill="#1f4fb4" />
      <text x={400} y={686} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={24} fill="#fff">
        किराना तथा जनरल स्टोर्स
      </text>
      {/* rods on the roof (a Kathmandu signature) + water tank */}
      {[170, 260, 560, 630].map((x) => (
        <path key={x} d={`M ${x} 360 V 316`} stroke="#8a8f99" strokeWidth={4} />
      ))}
      <rect x={420} y={318} width={70} height={42} rx={6} fill="#1d2433" />
      {/* the electric pole and the tangle of wires */}
      <rect x={968} y={330} width={14} height={GROUND - 330} fill="#5a5f6b" />
      <rect x={940} y={352} width={70} height={8} fill="#5a5f6b" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M -40 ${300 + i * 12} Q 480 ${380 + i * 26 + Math.sin(f / 30 + i) * 3} 975 ${356 + i * 4} Q 1400 ${410 + i * 22} 1900 ${290 + i * 16}`} fill="none" stroke="#0b0d12" strokeWidth={2.4} opacity={0.85} />
      ))}
      <path d="M 975 360 C 940 400 1010 420 960 450 C 930 470 1000 490 970 520" fill="none" stroke="#0b0d12" strokeWidth={3} />
      {/* her house: three storeys of brick, carved wooden windows, compound wall and a metal gate */}
      <rect x={1170} y={300} width={420} height={GROUND - 300} fill={brick} />
      {Array.from({ length: 26 }, (_, k) => (
        <path key={k} d={`M 1170 ${312 + k * 24} H 1590`} stroke="#000" strokeWidth={1} opacity={0.15} />
      ))}
      <rect x={1160} y={292} width={440} height={14} fill="#4a2618" />
      {[340, 480].map((y) => [1210, 1420].map((x) => <Win key={`${x}-${y}`} x={x} y={y} w={130} h={100} lit={x === 1420 && y === 340 ? 0.3 : 0.07} frame={wood} />))}
      {/* carved top frames (Newar-style lintels) */}
      {[340, 480].map((y) => [1210, 1420].map((x) => <rect key={`l${x}-${y}`} x={x - 14} y={y - 16} width={158} height={14} fill={wood} />))}
      <Win x={1206} y={612} w={170} h={176} lit={0.12 + 0.88 * lit} frame={wood} />
      <rect x={1192} y={596} width={198} height={16} fill={wood} />
      <rect x={1416} y={672} width={96} height={GROUND - 672 - 4} fill="#1c120c" />
      <rect x={1416} y={672} width={96 * (1 - doorOpen * 0.85)} height={GROUND - 672 - 4} fill="#4a2c1a" stroke={wood} strokeWidth={5} />
      {/* prayer flags from the roof */}
      {Array.from({ length: 12 }, (_, i) => {
        const t = (i + 0.5) / 12;
        const x = 1180 + t * 400;
        const y = 300 - Math.sin(Math.PI * t) * -26 - 40;
        return <rect key={i} x={x - 9} y={y} width={18} height={22} fill={["#2f6fd6", "#f2f2ea", "#d63a32", "#2f9a5a", "#e8c23a"][i % 5]} opacity={0.9} transform={`rotate(${Math.sin(f / 7 + i) * 4} ${x} ${y})`} />;
      })}
      <path d="M 1180 260 Q 1380 300 1580 260" fill="none" stroke="#c9b98f" strokeWidth={1.4} />
      <path d="M 1560 300 V 220" stroke="#d9d2c2" strokeWidth={3} />
      <NepalFlag x={1560} y={220} h={44} wave={f / 6} />
      {/* compound wall + metal gate */}
      <rect x={1150} y={GROUND - 120} width={GATE - 50 - 1150} height={118} fill="#8a4a32" />
      <rect x={GATE + 54} y={GROUND - 120} width={1640 - GATE - 54} height={118} fill="#8a4a32" />
      {Array.from({ length: 5 }, (_, k) => (
        <path key={k} d={`M 1150 ${GROUND - 100 + k * 22} H ${GATE - 50} M ${GATE + 54} ${GROUND - 100 + k * 22} H 1640`} stroke="#000" strokeWidth={1} opacity={0.18} />
      ))}
      <rect x={1140} y={GROUND - 132} width={GATE - 50 - 1140 + 10} height={14} fill="#a65a3e" />
      <rect x={GATE + 46} y={GROUND - 132} width={1640 - GATE - 46} height={14} fill="#a65a3e" />
      <rect x={GATE - 50} y={GROUND - 150} width={104} height={146} fill="none" stroke="#2c3e50" strokeWidth={6} />
      {Array.from({ length: 7 }, (_, k) => (
        <path key={k} d={`M ${GATE - 50 + 14 + k * 13} ${GROUND - 150} V ${GROUND - 4}`} stroke="#2c3e50" strokeWidth={3} />
      ))}
    </g>
  );
};

// ---------- police car (US) ----------
const PoliceCar: React.FC<{ x: number; f: number; lit: number; dash?: boolean }> = ({ x, f, lit, dash }) => {
  const blink = Math.floor(f / 4) % 2;
  if (dash)
    return (
      <g transform={`translate(${x} 1040)`} opacity={lit}>
        <path d="M -150 0 L -150 -50 L -96 -56 L -60 -96 L 70 -96 L 110 -56 L 156 -48 L 156 0 Z" fill="none" stroke="#c9d3e6" strokeWidth={4} strokeDasharray="14 12" />
        <circle cx={-90} cy={4} r={28} fill="none" stroke="#c9d3e6" strokeWidth={4} strokeDasharray="10 10" />
        <circle cx={96} cy={4} r={28} fill="none" stroke="#c9d3e6" strokeWidth={4} strokeDasharray="10 10" />
        <text x={0} y={-30} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={64} fill={C.goldHi}>
          ?
        </text>
      </g>
    );
  return (
    <g transform={`translate(${x} 1040)`}>
      <ellipse cx={0} cy={30} rx={190} ry={14} fill="#000" opacity={0.45} />
      <path d="M -170 10 L -170 -46 L -110 -56 L -66 -100 L 76 -100 L 120 -56 L 176 -48 L 182 10 Z" fill="#f4f6fb" />
      <path d="M -170 -20 L 182 -20 L 182 10 L -170 10 Z" fill="#141a2b" />
      <path d="M -58 -92 L 70 -92 L 106 -58 L -98 -58 Z" fill="#1b2a4a" />
      <path d="M 4 -92 L 4 -58" stroke="#f4f6fb" strokeWidth={6} />
      <text x={6} y={-28} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={26} fill="#141a2b">
        POLICE
      </text>
      <rect x={-30} y={-114} width={64} height={14} rx={4} fill="#20283a" />
      <rect x={-28} y={-112} width={28} height={10} rx={3} fill={lit > 0.5 && blink ? "#ff3b3b" : "#5a2020"} />
      <rect x={2} y={-112} width={28} height={10} rx={3} fill={lit > 0.5 && !blink ? "#3b8bff" : "#1d2f5a"} />
      {[-104, 110].map((wx) => (
        <g key={wx} transform={`translate(${wx} 10)`}>
          <circle r={34} fill="#0e1018" />
          <circle r={18} fill="#9aa3b5" />
          <path d={`M 0 0 L ${Math.cos(f / 3) * 16} ${Math.sin(f / 3) * 16}`} stroke="#5a6070" strokeWidth={4} />
        </g>
      ))}
      <rect x={168} y={-40} width={14} height={10} rx={3} fill="#fff6c8" />
    </g>
  );
};

export const WhereOverlay: React.FC<{ p: number }> = ({ p }) => {
  // "अनि यसैलाई हामीले emergency response भन्ने?" — each part lands on its word
  const f = useCurrentFrame();
  const em = ramp(f, at("emergency") - 2, at("emergency") + 7, ease.out);
  const bh = ramp(f, endOf("response") - 1, endOf("response") + 7, ease.out);
  if (p <= 0) return null;
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(4,7,15,${0.62 * p})`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 600, textAlign: "center", opacity: p, transform: `scale(${1.12 - 0.12 * p})` }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 70, color: C.text, lineHeight: 1.2, marginBottom: 10 }}>अनि यसैलाई</div>
        <div style={{ opacity: em, transform: `scale(${1.15 - 0.15 * em})` }}>
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 100, letterSpacing: -3, color: "#fff", lineHeight: 1.02 }}>EMERGENCY</div>
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 100, letterSpacing: -3, color: "#fff", lineHeight: 1.02 }}>RESPONSE</div>
        </div>
        <div style={{ marginTop: 10, fontFamily: F.dev, fontWeight: 800, fontSize: 150, color: C.goldHi, lineHeight: 1.05, opacity: bh, transform: `translateY(${(1 - bh) * 30}px)`, textShadow: "0 0 40px rgba(232,185,84,.35)" }}>भन्ने?</div>
      </div>
    </>
  );
};

const Header: React.FC<{ np: boolean; f: number; from: number }> = ({ np, f, from }) => (
  <>
    <div style={{ position: "absolute", left: 60, top: 238, display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 62, color: "#fff", lineHeight: "78px" }}>{np ? "नेपाल" : "अमेरिका"}</div>
      <div style={{ padding: "4px 22px 8px", borderRadius: 18, background: np ? "linear-gradient(135deg,#ff6b5e,#E3141F)" : "linear-gradient(135deg,#5aa0ff,#2a5fd0)", fontFamily: np ? F.dev : F.en, fontWeight: 800, fontSize: 56, color: "#fff", boxShadow: "0 12px 30px -10px rgba(0,0,0,.6)" }}>
        {np ? "१००" : "911"}
      </div>
    </div>
    <div style={{ position: "absolute", left: 60, top: 330, zIndex: 3 }}>
      <DemoTag at={from}>{np ? "उदाहरणका लागि बनाइएको दृश्य · वास्तविक घटना होइन" : "Illustrative demo · प्रक्रिया बुझाउन बनाइएको"}</DemoTag>
    </div>
  </>
);

// call card for the Nepal redials (top of the frame, over the sky)
const CallCard: React.FC<{ f: number; a: number[]; ok: number; dialed: number }> = ({ f, a, ok, dialed }) => {
  // a = [start1, fail1, start2, fail2, start3]
  let attempt = 1;
  if (f >= a[2]) attempt = 2;
  if (f >= a[4]) attempt = 3;
  const failed = (f >= a[1] && f < a[2]) || (f >= a[3] && f < a[4]);
  const connected = f >= ok;
  const status = connected ? "जोडियो" : failed ? "✕ कल उठेन" : attempt === 1 ? "घण्टी बज्दैछ" : "फेरि कल गर्दै · घण्टी बज्दैछ";
  const dots = !connected && !failed ? ".".repeat(1 + (Math.floor(f / 8) % 3)) : "";
  const shake = failed ? Math.sin(f * 2.4) * 6 * (1 - Math.min(1, (f - (f < a[2] ? a[1] : a[3])) / 8)) : 0;
  const inP = ramp(f, dialed, dialed + 8);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 430,
        padding: "24px 30px",
        borderRadius: 34,
        background: "rgba(10,16,34,.72)",
        backdropFilter: "blur(16px)",
        border: `2px solid ${connected ? "rgba(53,196,122,.7)" : failed ? "rgba(255,90,82,.75)" : "rgba(255,255,255,.22)"}`,
        boxShadow: "0 30px 80px -30px rgba(0,0,0,.8)",
        display: "flex",
        alignItems: "center",
        gap: 26,
        opacity: inP,
        transform: `translate(${shake}px, ${(1 - inP) * -20}px)`,
        fontFamily: F.dev,
        color: "#fff",
      }}
    >
      <div style={{ position: "relative", width: 104, height: 104, borderRadius: 52, background: connected ? "#1f7a4a" : failed ? "#8a1f22" : "#1f4fb4", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
        {!connected && !failed && [0, 1].map((i) => {
          const q = ((f / 22 + i / 2) % 1 + 1) % 1;
          return <div key={i} style={{ position: "absolute", inset: -q * 26, borderRadius: "50%", border: "3px solid rgba(255,226,160,.8)", opacity: 1 - q }} />;
        })}
        <svg width={50} height={50} viewBox="0 0 24 24">
          <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8z" fill="#fff" transform={failed ? "rotate(135 12 12)" : undefined} />
        </svg>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
          <span style={{ fontWeight: 800, fontSize: 74, lineHeight: 1 }}>१००</span>
          <span style={{ fontWeight: 700, fontSize: 30, color: C.text }}>प्रहरी</span>
        </div>
        <div style={{ marginTop: 8, fontWeight: 800, fontSize: 36, color: connected ? "#7ff0b0" : failed ? "#ff8a84" : C.goldHi }}>
          {status}
          {dots}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8, flex: "none" }}>
        <div style={{ fontWeight: 700, fontSize: 24, color: C.textDim }}>प्रयास</div>
        <div style={{ display: "flex", gap: 10 }}>
          {[1, 2, 3].map((n) => {
            const shown = attempt >= n;
            const bad = (n === 1 && f >= a[1]) || (n === 2 && f >= a[3]);
            const good = n === 3 && connected;
            return (
              <div
                key={n}
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 16,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: 30,
                  background: good ? "#1f7a4a" : bad ? "#8a1f22" : shown ? "rgba(255,226,160,.18)" : "rgba(255,255,255,.06)",
                  border: `2px solid ${good ? "#35c47a" : bad ? "#ff5a52" : shown ? C.goldHi : "rgba(255,255,255,.15)"}`,
                  color: shown ? "#fff" : "rgba(255,255,255,.3)",
                  transform: `scale(${shown ? 1 : 0.86})`,
                }}
              >
                {bad ? "✕" : good ? "✓" : "१२३"[n - 1]}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const Street: React.FC<{ kind: StreetKind }> = ({ kind }) => {
  const f = useCurrentFrame();
  const np = kind === "np";
  const T0 = np ? at("हाम्रो नेपालमा") - 6 : at("अमेरिकामा") - 10;
  const dial = np ? at("१००") : at("911");
  const walkFrames = np ? 34 : 48;
  const period = 18;
  const stride = 27;
  const v = walkSpeed(period, stride);
  const t = f - T0;
  const gx0 = GATE - v * walkFrames;
  const tw = Math.min(Math.max(t, 0), walkFrames);
  const gx = gx0 + v * tw;
  const walking = t < walkFrames;
  const camX = interpolate(t, [0, walkFrames * 0.8], [Math.max(0, gx0 - 470), CAM_END], { ...clamp, easing: ease.inOut });
  // entering the gate and the door
  const enter = ramp(f, T0 + walkFrames, T0 + walkFrames + 10, ease.inOut);
  const doorOpen = ramp(f, T0 + walkFrames - 4, T0 + walkFrames + 4) * (1 - ramp(f, T0 + walkFrames + 12, T0 + walkFrames + 18));
  const lit = ramp(f, T0 + walkFrames + 6, T0 + walkFrames + 12);
  const inside = ramp(f, T0 + walkFrames + 8, T0 + walkFrames + 14);

  // the call: phone at the ear from the dial; Nepal: down to look at it after each failed ring, then up again
  const att = np ? [at("फोन उठ्छ"), at("भन्ने") + 2, at("ग्यारेन्टी") + 2, at("छैन।") + 2, at("छैन।") + 8] : [];
  const pickup = np ? at("उठिहाल्यो भने पनि") : at("911") + 16;
  let earK = ramp(f, dial - 8, dial + 2, ease.inOut);
  if (np) {
    for (const [d0, d1] of [
      [att[1], att[2]],
      [att[3], att[4]],
    ]) {
      earK *= 1 - ramp(f, d0, d0 + 4, ease.inOut) * (1 - ramp(f, d1 - 3, d1 + 1, ease.inOut));
    }
    // after "भन्छन्।" the phone comes down for good
    earK *= 1 - ramp(f, at("भन्छन्।") + 2, at("भन्छन्।") + 14, ease.inOut);
  }
  const fleeAt = np ? 1e9 : at("police") + 2;
  const carIn = np ? 1e9 : at("तुरुन्त police") - 2;
  const carStop = np ? 1e9 : at("खटाउँछ") + 2;

  // man: follows ~330 px behind until he reaches the gate, then waits; US: runs off when the police arrive
  const mWant = gx - 330;
  const mx0 = Math.min(mWant, MAN_STOP);
  const mWalking = mWant < MAN_STOP && walking;
  const runV = walkSpeed(13, 36) * 1.1;
  const fleeing = f >= fleeAt;
  const mx = fleeing ? MAN_STOP - runV * (f - fleeAt) : mx0;
  // Nepal, at the end: he steps closer to the gate
  const creep = np ? ramp(f, at("emergency response") - 20, at("emergency response") + 6, ease.inOut) * 70 : 0;

  // poses
  const gPose: SidePose = walking ? walkPose(t / period, { stride, swing: 18, lean: 7 }) : standPose(f, 3, 0);
  const lookDown = np ? (1 - earK) * ramp(f, att[0] ?? 0, (att[0] ?? 0) + 1) : 0;
  const girlArm = mixLimb(walking ? gPose.armN : [10, 70, 0], armTo(EAR, gPose.lean), earK);
  const girlPose: SidePose = { ...gPose, armN: earK > 0.01 || !walking ? mixLimb(armTo(CHEST, gPose.lean), armTo(EAR, gPose.lean), earK) : girlArm, head: gPose.head + lookDown * 16 };
  if (walking && earK < 0.01) girlPose.armN = gPose.armN;
  girlPose.hipY = groundHip(girlPose);
  const holdingPhone = f >= dial - 12;

  let mPose: SidePose = mWalking ? walkPose((t + 7) / period, { stride, swing: 14, lean: 5 }) : standPose(f + 30, 4, -2);
  if (fleeing) mPose = walkPose((f - fleeAt) / 13, { stride: 36, swing: 30, lean: 14 });
  else if (creep > 0 && creep < 69) mPose = walkPose((f - at("emergency response") + 20) / 24, { stride: 16, swing: 10, lean: 6 });
  mPose.hipY = groundHip(mPose);

  const girlOutfit: Outfit = np
    ? { top: "#b8324a", topSh: "#8a2236", bottom: "#efe6d6", bottomSh: "#cfc3ad", shoes: "#6b3a2a", kurta: true, shawl: "#e8b954" }
    : { top: "#e9e4da", topSh: "#c9c2b4", bottom: "#2f3d5c", bottomSh: "#222d45", shoes: "#dcdcdc", jacket: "#6b3f52" };
  const manOutfit: Outfit = { top: "#2a2f3a", topSh: "#1d2129", bottom: "#30343d", bottomSh: "#22252c", shoes: "#151515", hood: true };

  // police (US)
  const carX = np ? 0 : interpolate(f, [carIn, carStop], [CAM_END + 1400, 1240], { ...clamp, easing: ease.out });
  const lights = f >= carIn ? 1 : 0;
  const wash = lights ? (Math.floor(f / 4) % 2 ? "rgba(255,40,40,.16)" : "rgba(40,110,255,.18)") : "transparent";
  const arrived = np ? 0 : ramp(f, carStop - 2, carStop + 8);

  // camera push on her window during the Nepal redials
  const push = np ? ramp(f, att[0] - 4, att[0] + 14, ease.inOut) * (1 - ramp(f, at("उठिहाल्यो भने पनि") - 4, at("उठिहाल्यो भने पनि") + 4, ease.inOut)) : 0;
  const zoom = 1 + push * 0.42;
  const winSX = 1291 - CAM_END;
  const winSY = WORLD_TOP + 700;

  // labels
  const lblMan = ramp(f, at("धम्की दिने मान्छे") - 2, at("धम्की दिने मान्छे") + 10) * (1 - ramp(f, at("operator") - 20, at("operator") - 12));
  const lblManNp = 0;
  const same = np ? ramp(f, T0 + 2, T0 + 10) * (1 - ramp(f, att[0] - 8, att[0] - 2)) : 0;
  const bubble = np ? ramp(f, at("भन्छन्।") - 4, at("भन्छन्।") + 6) * (1 - ramp(f, at("यसैलाई") - 6, at("यसैलाई") + 2)) : 0;
  const dash = np ? ramp(f, at("भन्छन्।") + 6, at("भन्छन्।") + 18) : 0;
  const where = np ? ramp(f, at("यसैलाई") - 2, at("यसैलाई") + 8) : 0;
  const callChip = !np ? ramp(f, dial - 4, dial + 4) * (1 - ramp(f, T0 + walkFrames + 4, T0 + walkFrames + 10)) : ramp(f, dial - 4, dial + 4) * (1 - ramp(f, att[0] - 4, att[0]));
  const connected = f >= pickup;

  const inP = ramp(f, T0 - 2, T0 + 6);
  const girlScreenX = 700 + (gx - camX - 700) * 1.24;
  const SkyFar = np ? (
    <g transform={`translate(${-camX * 0.3} 0)`} opacity={0.9}>
      {/* hills and pagoda silhouettes */}
      <path d="M -100 560 C 200 470 420 520 640 480 C 900 440 1100 520 1400 470 C 1600 440 1800 500 2000 480 L 2000 700 L -100 700 Z" fill="#141d36" />
      {[300, 900, 1500].map((x, i) => (
        <g key={x} transform={`translate(${x} ${500 + (i % 2) * 20}) scale(${0.9 + (i % 2) * 0.3})`} fill="#1a2443">
          <rect x={-30} y={20} width={60} height={60} />
          <path d="M -70 24 L 0 -4 L 70 24 Z" />
          <rect x={-22} y={-20} width={44} height={18} />
          <path d="M -52 -16 L 0 -40 L 52 -16 Z" />
          <path d="M -34 -38 L 0 -58 L 34 -38 Z" />
          <rect x={-2} y={-74} width={4} height={18} />
        </g>
      ))}
    </g>
  ) : (
    <g transform={`translate(${-camX * 0.3} 0)`} opacity={0.9}>
      <path d="M -100 600 C 200 540 500 580 800 550 C 1100 520 1400 580 2000 540 L 2000 700 L -100 700 Z" fill="#141d36" />
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={i * 150 + 40} cy={590 - rand(i + 4) * 40} r={60 + rand(i) * 40} fill="#152238" />
      ))}
    </g>
  );

  return (
    <AbsoluteFill style={{ background: "#060b18", opacity: inP }}>
      <AbsoluteFill style={{ transform: "scale(1.24)", transformOrigin: `700px ${WORLD_TOP + 760}px` }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${winSX}px ${winSY}px` }}>
        <svg width={1080} height={1180} viewBox="0 0 1080 1180" style={{ position: "absolute", left: 0, top: WORLD_TOP }}>
          <defs>
            <linearGradient id={`st-sky-${kind}`} x1={0} x2={0} y1={0} y2={1}>
              <stop offset="0" stopColor="#050a18" />
              <stop offset="0.6" stopColor={np ? "#16203d" : "#121c3a"} />
              <stop offset="1" stopColor={np ? "#2a2440" : "#1d2848"} />
            </linearGradient>
            <filter id={`st-dim-${kind}`}>
              <feColorMatrix type="matrix" values="0.34 0 0 0 0.01  0 0.34 0 0 0.01  0 0 0.4 0 0.03  0 0 0 1 0" />
            </filter>
            <clipPath id={`st-win-${kind}`}>
              <rect x={1209} y={615} width={164} height={170} />
            </clipPath>
            <linearGradient id={`st-road-${kind}`} x1={0} x2={0} y1={0} y2={1}>
              <stop offset="0" stopColor="#23262e" />
              <stop offset="1" stopColor="#15171c" />
            </linearGradient>
          </defs>
          <rect width={1080} height={1180} fill={`url(#st-sky-${kind})`} />
          <g transform={`translate(${-camX * 0.15} 0)`}>
            <Stars f={f} />
            <circle cx={np ? 260 : 820} cy={120} r={38} fill="#f3ecd6" opacity={0.9} />
            <circle cx={np ? 260 : 820} cy={120} r={90} fill="#f3ecd6" opacity={0.06} />
          </g>
          {SkyFar}
          <g transform={`translate(${-camX} 0)`}>
            {np ? <NpSet f={f} lit={lit} doorOpen={doorOpen} /> : <UsSet f={f} lit={lit} doorOpen={doorOpen} />}
            {/* her, inside, at the window (facing the street, toward him) */}
            {inside > 0 && (
              <g clipPath={`url(#st-win-${kind})`} opacity={inside}>
                <rect x={1209} y={615} width={164} height={170} fill="#ffcf8a" opacity={0.35} />
                <g transform={`translate(1300 ${GROUND - 40}) scale(${-0.36} 0.36)`}>
                  <SidePerson
                    id={`st-in-${kind}`}
                    pose={{ ...standPose(f, 2, lookDown * 16 - 2), armN: mixLimb(armTo(CHEST, 2), armTo(EAR, 2), earK), hipY: groundHip(standPose(f)) }}
                    outfit={girlOutfit}
                    head={{ hair: "ponytail" }}
                    f={f}
                    blink={(f + 7) % 83 < 4 ? 1 : 0}
                    holdN={<Phone lit={connected ? 1 : 0.6} />}
                  />
                </g>
                {/* curtain edges */}
                <rect x={1209} y={615} width={26} height={170} fill={np ? "#7a2a3a" : "#5b6f9a"} opacity={0.9} />
                <rect x={1347} y={615} width={26} height={170} fill={np ? "#7a2a3a" : "#5b6f9a"} opacity={0.9} />
              </g>
            )}
            <Lamp x={1010} warm={np} f={f} />
            {/* sidewalk */}
            <rect x={-200} y={GROUND - 18} width={2200} height={60} fill={np ? "#3a3633" : "#3a3f4a"} />
            <rect x={-200} y={GROUND + 40} width={2200} height={10} fill={np ? "#5a524a" : "#6b7280"} />
            {/* her, walking (fades as she goes in through the gate) */}
            {enter < 1 && (
              <g opacity={1 - enter} transform={`translate(${gx + enter * 20} ${GROUND - enter * 34}) scale(${K * (1 - enter * 0.1)})`}>
                <SidePerson id={`st-g-${kind}`} pose={girlPose} outfit={girlOutfit} head={{ hair: "ponytail" }} f={f} blink={(f + 11) % 89 < 4 ? 1 : 0} holdN={holdingPhone ? <Phone lit={0.7} /> : undefined} />
              </g>
            )}
            {/* him: in shadow, hood up; lit only by the lamp */}
            <g transform={`translate(${mx + creep} ${GROUND + 6}) scale(${fleeing ? -K : K} ${K})`} filter={`url(#st-dim-${kind})`}>
              <SidePerson id={`st-m-${kind}`} pose={mPose} outfit={manOutfit} head={{ hair: "short" }} f={f} />
            </g>
            {/* label on him */}
            {(lblMan > 0 || lblManNp > 0) && (
              <g opacity={np ? lblManNp : lblMan} transform={`translate(${mx + creep} ${GROUND - 330})`}>
                <path d="M 0 36 L 0 70" stroke={C.red} strokeWidth={4} />
                <rect x={-150} y={-24} width={300} height={60} rx={14} fill="rgba(6,11,24,.82)" stroke={C.red} strokeWidth={3} />
                <text x={0} y={16} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={32} fill="#fff">
                  धम्की दिने मान्छे
                </text>
              </g>
            )}
          </g>
          {/* road (in front) + the police car */}
          <rect x={0} y={GROUND + 50} width={1080} height={1180 - GROUND - 50} fill={`url(#st-road-${kind})`} />
          {Array.from({ length: 8 }, (_, i) => {
            const x = ((i * 260 - camX) % 2080 + 2080) % 2080 - 200;
            return <rect key={i} x={x} y={1104} width={120} height={8} rx={3} fill="#e8e2c8" opacity={0.6} />;
          })}
          {!np && f >= carIn && (
            <g transform={`translate(${-camX} 0)`}>
              <PoliceCar x={carX} f={f} lit={lights} />
            </g>
          )}
          {np && dash > 0 && (
            <g transform={`translate(${-camX} 0)`}>
              <PoliceCar x={1240} f={f} lit={dash} dash />
            </g>
          )}
          {/* police light wash */}
          {!np && lights > 0 && (
            <g style={{ mixBlendMode: "screen" }}>
              <rect width={1080} height={1180} fill={wash} opacity={0.35} />
              <ellipse cx={carX - camX} cy={930} rx={420} ry={260} fill={Math.floor(f / 4) % 2 ? "#ff2a2a" : "#2a6bff"} opacity={0.16} />
            </g>
          )}
        </svg>
      </AbsoluteFill>
      </AbsoluteFill>

      {/* chips */}
      {callChip > 0 && (
        <div
          style={{
            position: "absolute",
            left: Math.max(40, Math.min(760, girlScreenX - 120)),
            top: WORLD_TOP + 760 + (GROUND - 420 - 760) * 1.24,
            padding: "10px 22px 12px",
            borderRadius: 40,
            background: "rgba(6,11,24,.82)",
            border: `2px solid ${np ? "#ff6b5e" : "#5aa0ff"}`,
            fontFamily: np ? F.dev : F.en,
            fontWeight: 800,
            fontSize: 38,
            color: "#fff",
            opacity: callChip,
            transform: `scale(${0.8 + 0.2 * callChip})`,
          }}
        >
          <span style={{ fontFamily: F.dev }}>📞 </span>
          {np ? "१००" : "911"}
          <span style={{ fontFamily: F.dev, fontSize: 28, color: C.text }}>{np ? "  डायल गर्दै…" : f >= pickup ? "  · जोडियो" : "  · कल गर्दै…"}</span>
        </div>
      )}
      {!np && arrived > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: WORLD_TOP + 160, display: "flex", justifyContent: "center", opacity: arrived, transform: `translateY(${(1 - arrived) * 16}px)` }}>
          <div style={{ padding: "14px 30px 18px", borderRadius: 24, background: "rgba(10,40,24,.82)", border: "2px solid #35c47a", fontFamily: F.dev, fontWeight: 800, fontSize: 44, color: "#bff2d3" }}>
            ✓ location track भयो · police आइपुग्यो
          </div>
        </div>
      )}
      {same > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", opacity: same, transform: `translateY(${(1 - same) * -14}px)` }}>
          <div style={{ padding: "14px 32px 18px", borderRadius: 24, background: "rgba(6,11,24,.8)", border: `2px solid ${C.goldHi}`, fontFamily: F.dev, fontWeight: 800, fontSize: 46, color: "#fff" }}>
            उस्तै अवस्था, <span style={{ color: C.goldHi }}>नेपालमा</span>
          </div>
        </div>
      )}
      {np && f >= att[0] - 4 && f < at("उठिहाल्यो भने पनि") + 6 && <CallCard f={f} a={att} ok={pickup} dialed={att[0] - 4} />}
      {bubble > 0 && (
        <div style={{ position: "absolute", left: 500, top: 820, opacity: bubble, transform: `scale(${0.9 + 0.1 * bubble})`, transformOrigin: "20% 100%" }}>
          <div style={{ padding: "16px 26px 18px", borderRadius: 26, background: "rgba(255,253,248,.95)", color: "#0e1a33", fontFamily: F.dev, fontWeight: 800, fontSize: 36, boxShadow: "0 20px 50px -20px rgba(0,0,0,.7)" }}>
            “अर्को चौकीमा फोन गर्नुस्”
          </div>
          <div style={{ marginLeft: 60, width: 0, height: 0, borderLeft: "16px solid transparent", borderRight: "16px solid transparent", borderTop: "22px solid rgba(255,253,248,.95)" }} />
        </div>
      )}
      <Header np={np} f={f} from={T0} />
      <WhereOverlay p={where} />
    </AbsoluteFill>
  );
};
