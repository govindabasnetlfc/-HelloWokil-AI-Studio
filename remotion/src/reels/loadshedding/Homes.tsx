import React from "react";
import { interpolate } from "remotion";
import { clamp, ease, ramp } from "../traffic-jam/theme";
import { PROP, SidePerson, ikSide, legReach, walkPose, type Limb3, type Outfit, type Prop, type SidePose } from "../traffic-jam/RigSide";
import { blinkAt } from "../traffic-jam/RigFace";
import { L } from "./kit";

// Three Kathmandu households in side view, each drawn in a 1000×400 panel: a mother cooking on an
// induction stove, a child studying under a desk lamp, an office worker coming home and taking his
// shoes off. `lit` (1 → 0) switches the room's electric light; `react` (0 → 1) is the moment they
// notice (head up, hands stop). Frames are absolute so the same rooms serve the callback scenes.

export const PW = 1000;
export const PH = 400;

const rad = (d: number) => (d * Math.PI) / 180;
const rot = (x: number, y: number, a: number): [number, number] => [x * Math.cos(rad(a)) - y * Math.sin(rad(a)), x * Math.sin(rad(a)) + y * Math.cos(rad(a))];

// near/far arm that reaches a target given in hip-local units (accounts for the torso lean)
export const armTo = (tx: number, ty: number, P: Prop, lean: number, handAbs = 0): Limb3 => {
  const W = P.width;
  const [sx, sy] = rot(4 * W, -P.torso + 16, lean);
  const [dx, dy] = rot(tx - sx, ty - sy, -lean);
  const [root, flex] = ikSide(dx, dy, P.upper, P.fore, -1);
  const el = -flex;
  const wr = handAbs - lean - (root + el);
  return [root, el, wr];
};

const Room: React.FC<{ id: string; lit: number; wall: string; wallDark?: string; children: React.ReactNode; light?: [number, number] }> = ({ id, lit, wall, children, light = [500, 30] }) => (
  <g>
    <defs>
      <radialGradient id={`${id}-lamp`} cx={light[0] / PW} cy={light[1] / PH} r={0.9}>
        <stop offset="0" stopColor="#fff6dd" stopOpacity={0.55} />
        <stop offset="0.5" stopColor="#ffd89a" stopOpacity={0.14} />
        <stop offset="1" stopColor="#ffd89a" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={PW} height={PH} fill={wall} />
    {children}
    {/* the electric light's warm wash, then the darkness when it goes */}
    <rect width={PW} height={PH} fill={`url(#${id}-lamp)`} opacity={lit} style={{ mixBlendMode: "screen" }} />
    <rect width={PW} height={PH} fill="#030816" opacity={(1 - lit) * 0.74} />
    <rect width={PW} height={PH} fill="#5a7cc0" opacity={(1 - lit) * 0.08} style={{ mixBlendMode: "screen" }} />
  </g>
);

const Tube: React.FC<{ x: number; y: number; w: number; lit: number }> = ({ x, y, w, lit }) => (
  <g>
    <rect x={x - 6} y={y - 4} width={w + 12} height={14} rx={4} fill="#c9c3b5" />
    <rect x={x} y={y} width={w} height={8} rx={4} fill={lit > 0.5 ? "#ffffff" : "#8d93a3"} />
    {lit > 0 ? <rect x={x - 30} y={y - 16} width={w + 60} height={40} rx={20} fill="#fffbe9" opacity={0.35 * lit} filter="blur(8px)" /> : null}
  </g>
);

// A night window (city lights outside dim as the area goes dark too)
const NightWindow: React.FC<{ x: number; y: number; w: number; h: number; f: number; out: number }> = ({ x, y, w, h, f, out }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#0b1530" />
    <rect x={x} y={y + h * 0.55} width={w} height={h * 0.45} fill="#0e1a36" />
    {Array.from({ length: 14 }).map((_, i) => (
      <rect key={i} x={x + 8 + ((i * 37) % (w - 16))} y={y + h * 0.6 + ((i * 23) % (h * 0.32))} width={5} height={6} fill={i % 3 ? L.warm : L.led} opacity={out * (0.7 + 0.3 * Math.sin(f / 8 + i))} />
    ))}
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#5b4630" strokeWidth={8} />
    <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#5b4630" strokeWidth={5} />
  </g>
);

// ---------------------------------------------------------------- 1 kitchen
const MOM: Outfit = { top: "#8c2f39", topSh: "#6a2029", bottom: "#e6d9c2", bottomSh: "#c9bba1", shoes: "#6b4a2b", kurta: true };

export const Kitchen: React.FC<{ f: number; lit: number; react: number; id?: string }> = ({ f, lit, react, id = "kt" }) => {
  const k = 0.42;
  const P = PROP.adult;
  const hipX = 470, hipY = 395 - (P.thigh + P.shin + P.ankle + 2) * k;
  const lean = 10 - react * 8;
  const stir = 1 - react;
  const ph = f / 4.2;
  // hand above the pot, circling (stirring); stops and lifts a little when the light goes
  const hx = 606 + Math.cos(ph) * 14 * stir, hy = 168 + Math.sin(ph) * 5 * stir - react * 8;
  const armN = armTo((hx - hipX) / k, (hy - hipY) / k, P, lean, 0);
  const armF = armTo((560 - hipX) / k, (236 - hipY) / k, P, lean, 20);
  const pose: SidePose = { lean, head: 14 - react * 30, legN: [6, 4, 0], legF: [-6, 6, 0], armN, armF };
  const blink = Math.max(blinkAt(f, 3), react > 0.05 && react < 0.4 ? 1 : 0);
  const steam = Math.max(0, Math.min(1, lit * 1.2));
  return (
    <svg width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`} style={{ display: "block" }}>
      <Room id={id} lit={lit} wall="#ecd3a6" light={[520, 20]}>
        {/* tiles */}
        <g opacity={0.5}>
          {Array.from({ length: 22 }).map((_, i) => (
            <line key={`v${i}`} x1={540 + i * 22} y1={120} x2={540 + i * 22} y2={250} stroke="#c9ae80" strokeWidth={1.5} />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`h${i}`} x1={540} y1={120 + i * 22} x2={1000} y2={120 + i * 22} stroke="#c9ae80" strokeWidth={1.5} />
          ))}
        </g>
        <NightWindow x={70} y={60} w={170} h={140} f={f} out={0.4 + 0.6 * lit} />
        <Tube x={420} y={22} w={220} lit={lit} />
        {/* shelf with steel plates and jars */}
        <rect x={700} y={92} width={260} height={8} fill="#7a5236" />
        {[720, 760, 800].map((x, i) => (
          <ellipse key={i} cx={x} cy={70} rx={18} ry={22} fill="#c7ccd6" stroke="#8b93a3" strokeWidth={2} />
        ))}
        {[850, 890, 930].map((x, i) => (
          <g key={i}>
            <rect x={x - 14} y={52} width={28} height={40} rx={6} fill={["#d8a13b", "#b5422f", "#e6d07a"][i]} opacity={0.9} />
            <rect x={x - 15} y={48} width={30} height={8} rx={3} fill="#c7ccd6" />
          </g>
        ))}
        {/* counter, cabinet */}
        <rect x={548} y={250} width={460} height={14} rx={3} fill="#3b3f4a" />
        <rect x={560} y={264} width={440} height={140} fill="#7a5236" />
        {[600, 760, 920].map((x, i) => (
          <g key={i}>
            <rect x={x - 70} y={276} width={140} height={110} rx={6} fill="none" stroke="#5c3c25" strokeWidth={4} />
            <rect x={x + 50} y={318} width={6} height={26} rx={3} fill="#c8a06a" />
          </g>
        ))}
        {/* induction stove */}
        <rect x={570} y={240} width={170} height={12} rx={4} fill="#101216" />
        <ellipse cx={630} cy={242} rx={44} ry={4} fill="none" stroke={lit > 0.5 ? "#ff6a3a" : "#30333a"} strokeWidth={2} opacity={lit > 0.5 ? 0.9 : 1} />
        <rect x={700} y={243} width={30} height={6} rx={2} fill={lit > 0.5 ? "#ff4a2a" : "#22252c"} />
        {/* pot (steel dekchi) */}
        <path d="M 582 182 L 678 182 L 674 240 C 660 246 600 246 586 240 Z" fill="#b9c0cc" />
        <path d="M 582 182 L 678 182 L 676 196 L 584 196 Z" fill="#dfe4ec" />
        <path d="M 600 190 L 596 236" stroke="#ffffff" strokeWidth={4} opacity={0.5} />
        <rect x={570} y={186} width={14} height={6} rx={3} fill="#7d8594" />
        <rect x={676} y={186} width={14} height={6} rx={3} fill="#7d8594" />
        {/* steam */}
        {Array.from({ length: 5 }).map((_, i) => {
          const t = ((f / 40 + i / 5) % 1);
          const x = 610 + i * 14 + Math.sin(f / 10 + i) * 8;
          return <path key={i} d={`M ${x} ${178 - t * 10} q ${-14} ${-24} 0 ${-48} t 0 ${-48}`} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={(1 - t) * 0.35 * steam} transform={`translate(0 ${-t * 60})`} />;
        })}
        {/* the mother */}
        <g transform={`translate(${hipX} ${hipY}) scale(${k})`}>
          <SidePerson
            id={`${id}-mom`}
            pose={pose}
            outfit={MOM}
            head={{ hair: "ponytail" }}
            blink={blink}
            f={f}
            mouth={react * 4}
            holdN={
              <g>
                {/* ladle (steel dadu): handle from the fist down into the pot */}
                <path d="M -2 20 L 6 190" stroke="#9aa2b0" strokeWidth={9} strokeLinecap="round" />
                <ellipse cx={8} cy={196} rx={20} ry={9} fill="#9aa2b0" />
              </g>
            }
          />
        </g>
        {/* front lip of the pot over the ladle */}
        <path d="M 582 182 L 678 182 L 677 190 L 583 190 Z" fill="#cfd5df" />
      </Room>
    </svg>
  );
};

// ---------------------------------------------------------------- 2 study
const KID: Outfit = { top: "#e8eef7", topSh: "#c6d0de", bottom: "#24324f", bottomSh: "#1a2540", shoes: "#2b2b30", tie: "#2b4c8c" };

export const Study: React.FC<{ f: number; lit: number; react: number; id?: string }> = ({ f, lit, react, id = "st" }) => {
  const P = PROP.kid;
  const k = 0.66;
  const hipX = 390, hipY = 316;
  const lean = 20 - react * 16;
  const write = 1 - react;
  const wx = 520 + Math.sin(f * 0.9) * 7 * write + ((f % 46) / 46) * 26 * write;
  const wy = 247 + Math.abs(Math.sin(f * 0.9)) * -3 * write - react * 14;
  const armN = armTo((wx - hipX) / k, (wy - hipY) / k, P, lean, 60);
  const armF = armTo((560 - hipX) / k, (250 - hipY) / k, P, lean, 80);
  const pose: SidePose = { lean, head: 22 - react * 38, legN: [92, 96, 0], legF: [88, 92, 0], armN, armF };
  const blink = Math.max(blinkAt(f, 7), react > 0.05 && react < 0.35 ? 1 : 0);
  const lampOn = lit;
  return (
    <svg width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`} style={{ display: "block" }}>
      <defs>
        <linearGradient id={`${id}-cone`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0" stopColor="#fff4cf" stopOpacity={0.55} />
          <stop offset="1" stopColor="#fff4cf" stopOpacity={0.05} />
        </linearGradient>
      </defs>
      <Room id={id} lit={lit} wall="#cfe0d4" light={[760, 120]}>
        {/* wall: alphabet chart, timetable, shelf of books */}
        <rect x={80} y={50} width={150} height={110} rx={6} fill="#fffdf6" stroke="#9fb3a7" strokeWidth={3} />
        {Array.from({ length: 4 }).map((_, i) => (
          <rect key={i} x={96} y={70 + i * 22} width={118} height={8} rx={3} fill={["#e5383b", "#2f7bff", "#22b573", "#ffb45e"][i]} opacity={0.55} />
        ))}
        <rect x={620} y={60} width={300} height={10} fill="#7a5236" />
        {Array.from({ length: 11 }).map((_, i) => (
          <rect key={i} x={630 + i * 24} y={14 + (i % 3) * 4} width={18} height={46 - (i % 3) * 4} rx={2} fill={["#b5422f", "#2b4c8c", "#d9a441", "#3c7a4b"][i % 4]} />
        ))}
        {/* stool */}
        <rect x={330} y={318} width={130} height={14} rx={4} fill="#8a5a36" />
        <rect x={344} y={332} width={10} height={70} fill="#6d4528" />
        <rect x={436} y={332} width={10} height={70} fill="#6d4528" />
        {/* school bag leaning on the stool */}
        <path d="M 250 300 C 240 300 232 310 232 326 L 234 396 L 316 396 L 318 326 C 318 310 310 300 298 300 Z" fill="#2b4c8c" />
        <rect x={244} y={340} width={62} height={34} rx={8} fill="#203a6c" />
        <path d="M 256 300 C 258 280 292 280 294 300" fill="none" stroke="#1a2d55" strokeWidth={7} />
        {/* desk */}
        <rect x={470} y={250} width={480} height={16} rx={3} fill="#9a6a40" />
        <rect x={480} y={266} width={12} height={136} fill="#7c522f" />
        <rect x={930} y={266} width={12} height={136} fill="#7c522f" />
        {/* desk lamp (plugged in): base, arm, head, light cone */}
        <rect x={820} y={238} width={70} height={14} rx={6} fill="#2b2f38" />
        <path d="M 856 240 L 842 160 L 760 120" fill="none" stroke="#2b2f38" strokeWidth={9} strokeLinecap="round" />
        <path d="M 742 104 L 790 120 L 772 150 L 724 132 Z" fill="#2b2f38" />
        <path d="M 728 134 L 776 150" stroke={lampOn > 0.5 ? "#fff6d0" : "#4a4f5c"} strokeWidth={5} />
        <path d="M 730 140 L 776 154 L 680 250 L 470 250 Z" fill={`url(#${id}-cone)`} opacity={lampOn} />
        {/* textbooks, notebook, water bottle */}
        <rect x={880} y={210} width={70} height={14} rx={2} fill="#b5422f" />
        <rect x={884} y={196} width={64} height={14} rx={2} fill="#2b4c8c" />
        <rect x={888} y={182} width={58} height={14} rx={2} fill="#d9a441" />
        <path d="M 498 248 L 560 242 L 622 248 L 622 252 L 498 252 Z" fill="#fffdf6" stroke="#b7c3d6" strokeWidth={1.5} />
        {Array.from({ length: 3 }).map((_, i) => (
          <line key={i} x1={508} y1={247 - i * 1.5} x2={552} y2={243 - i * 1.5} stroke="#5d78b0" strokeWidth={1} opacity={0.6} />
        ))}
        <rect x={650} y={196} width={22} height={54} rx={8} fill="#6fc3e6" opacity={0.8} />
        {/* the child */}
        <g transform={`translate(${hipX} ${hipY}) scale(${k})`}>
          <SidePerson
            id={`${id}-kid`}
            pose={pose}
            outfit={KID}
            head={{ hair: "kid" }}
            prop={P}
            blink={blink}
            f={f}
            mouth={react * 5}
            holdN={<path d="M 4 24 L 30 64" stroke="#e8b954" strokeWidth={7} strokeLinecap="round" />}
          />
        </g>
      </Room>
    </svg>
  );
};

// ---------------------------------------------------------------- 3 entry
const DAD: Outfit = { top: "#dfe7f2", topSh: "#b9c6d8", bottom: "#3d4049", bottomSh: "#2a2c33", shoes: "#3a2516", watch: true, tie: "#7a2a33" };

// timeline of the walk-in, relative to `t0`: door opens 0–8, walks 6–40, stops, bends to the shoes 44–60
export const Entry: React.FC<{ f: number; t0: number; lit: number; react: number; id?: string; shoes?: boolean; smile?: number }> = ({ f, t0, lit, react, id = "en", shoes = true, smile = 0 }) => {
  const P = PROP.adult;
  const k = 0.42;
  const t = f - t0;
  const door = ramp(t, 0, 9, ease.out);
  const walkP = interpolate(t, [4, 40], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 1.6 });
  const x = 170 + walkP * 400;
  const cyc = (walkP * 400) / (k * 360);
  const moving = t > 4 && t < 40;
  const wp = walkPose(cyc, { stride: 20, swing: 16, lean: 8 });
  const stand: SidePose = { lean: 4, head: 6, legN: [4, 4, 0], legF: [-4, 6, 0], armN: [4, 14, 0], armF: [-6, 14, 0] };
  const settle = ramp(t, 36, 44);
  const bend = shoes ? ramp(t, 46, 60, ease.inOut) * (1 - react * 0.55) : 0;
  let pose: SidePose = moving ? wp : stand;
  if (!moving && t >= 40) {
    pose = { ...stand, lean: 4 + bend * 52, head: 6 + bend * 16 - react * 40, legN: [4 + bend * 14, 4 + bend * 12, 0], legF: [-4 - bend * 10, 6 + bend * 16, 0], armN: [4, 14, 0], armF: [-6 + bend * 30, 14 + bend * 10, 0] };
    if (bend > 0.05) {
      const lr = legReach(pose.legN, P);
      const reach = armTo(lr.ankle[0] + 10, lr.ankle[1] - 14, P, pose.lean, 30);
      pose.armN = [4 + (reach[0] - 4) * bend, 14 + (reach[1] - 14) * bend, reach[2] * bend];
    }
  } else if (moving) {
    pose = { ...wp, head: 8 };
  }
  void settle;
  const legLen = (P.thigh + P.shin + P.ankle + 2) * k;
  // ground contact: keep the lower sole on the floor
  const lowN = legReach(pose.legN, P).low, lowF = legReach(pose.legF, P).low;
  const hipY = 395 - Math.max(lowN, lowF) * k;
  void legLen;
  const blink = Math.max(blinkAt(f, 11), react > 0.05 && react < 0.35 ? 1 : 0);
  return (
    <svg width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`} style={{ display: "block" }}>
      <Room id={id} lit={lit} wall="#e6dcc9" light={[560, 20]}>
        <rect y={388} width={PW} height={12} fill="#b59a73" />
        {/* doorway: dark corridor, door leaf swinging open */}
        <rect x={90} y={70} width={150} height={320} fill="#0a0f1c" />
        <path d={`M 90 70 L ${90 + 150 * (1 - door * 0.82)} ${70 + door * 14} L ${90 + 150 * (1 - door * 0.82)} ${390 - door * 6} L 90 390 Z`} fill="#8a5a36" />
        <circle cx={90 + 150 * (1 - door * 0.82) - 16} cy={236} r={5} fill="#d9b779" />
        <rect x={82} y={62} width={166} height={10} fill="#6d4528" />
        <rect x={82} y={62} width={8} height={328} fill="#6d4528" />
        <rect x={240} y={62} width={8} height={328} fill="#6d4528" />
        {/* switch board, wall clock, family photo frame (no faces), tube light */}
        <rect x={272} y={180} width={34} height={46} rx={4} fill="#f6f2ea" stroke="#b9b1a2" strokeWidth={2} />
        <rect x={282} y={192} width={6} height={10} rx={2} fill="#7d8594" />
        <rect x={292} y={192} width={6} height={10} rx={2} fill="#7d8594" />
        <circle cx={520} cy={110} r={34} fill="#f8f5ee" stroke="#5c3c25" strokeWidth={5} />
        <line x1={520} y1={110} x2={520 + Math.sin(f / 40) * 18} y2={110 - Math.cos(f / 40) * 18} stroke="#1a1a1a" strokeWidth={3} />
        <line x1={520} y1={110} x2={534} y2={118} stroke="#1a1a1a" strokeWidth={4} />
        <rect x={640} y={90} width={110} height={80} rx={4} fill="#d8c3a0" stroke="#5c3c25" strokeWidth={6} />
        <path d="M 652 160 Q 676 120 700 150 Q 720 126 740 160 Z" fill="#7aa36b" opacity={0.8} />
        <Tube x={420} y={22} w={200} lit={lit} />
        {/* shoe rack with chappals */}
        <rect x={760} y={300} width={170} height={10} fill="#6d4528" />
        <rect x={760} y={350} width={170} height={10} fill="#6d4528" />
        <rect x={760} y={300} width={8} height={90} fill="#6d4528" />
        <rect x={922} y={300} width={8} height={90} fill="#6d4528" />
        {[790, 850, 900].map((x, i) => (
          <g key={i}>
            <ellipse cx={x} cy={296} rx={22} ry={5} fill={["#2b4c8c", "#b5422f", "#3a2516"][i]} />
            <ellipse cx={x + 6} cy={346} rx={22} ry={5} fill={["#3a2516", "#2b2b30", "#7a4a29"][i]} />
          </g>
        ))}
        {/* office bag set down by the rack once he stops */}
        {t > 42 ? (
          <g transform={`translate(${700} ${352 + (1 - ramp(t, 42, 48)) * -30})`}>
            <rect x={0} y={0} width={56} height={40} rx={6} fill="#1d2433" />
            <path d="M 10 0 C 12 -16 44 -16 46 0" fill="none" stroke="#1d2433" strokeWidth={5} />
          </g>
        ) : null}
        {/* the office worker */}
        <g transform={`translate(${x} ${hipY}) scale(${k})`}>
          <SidePerson
            id={`${id}-dad`}
            pose={pose}
            outfit={DAD}
            head={{ hair: "short", mustache: true }}
            blink={blink}
            f={f}
            mouth={react * 4 - smile * 3}
            carryFront={
              t <= 42 ? (
                <g>
                  <path d={`M ${-6} ${-P.torso + 4} L ${30} ${-30}`} stroke="#1d2433" strokeWidth={8} />
                  <rect x={-58} y={-58} width={110} height={78} rx={10} fill="#1d2433" />
                  <rect x={-50} y={-48} width={94} height={8} rx={3} fill="#2c3549" />
                </g>
              ) : null
            }
          />
        </g>
      </Room>
    </svg>
  );
};
