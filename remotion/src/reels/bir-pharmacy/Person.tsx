import React from "react";

// The husband in side view (facing right), with a simple rig for walking and running.
// Same look as in World.tsx: navy jacket over a light shirt, dark trousers, black hair, moustache,
// and the same prescription in his near hand. Local units: hip at (0, 0), soles on y = GROUND.
export type Look = typeof LOOK;
export const LOOK = {
  skin: "#b97f52",
  skinD: "#a86f46",
  hair: "#1d1a20",
  jacket: "#36465f",
  jacketD: "#2b3850",
  shirt: "#e2dccb",
  trouser: "#2a2e38",
  trouserD: "#22252e",
  shoe: "#17181c",
};
// a nurse in the corridor (background life): white coat, light-blue trousers, hair in a bun
export const NURSE: Look = {
  skin: "#c48a5e",
  skinD: "#b07a50",
  hair: "#1d1a20",
  jacket: "#f1f3f7",
  jacketD: "#d9dee7",
  shirt: "#f1f3f7",
  trouser: "#8fb1d3",
  trouserD: "#7d9fc2",
  shoe: "#e4e8ee",
};
// a doctor (white coat over a light-blue shirt, grey trousers, stethoscope): same rig
export const DOCTOR: Look = {
  skin: "#a8744c",
  skinD: "#966641",
  hair: "#2a2522",
  jacket: "#f4f6f9",
  jacketD: "#dde2ea",
  shirt: "#9cc3e6",
  trouser: "#4a505e",
  trouserD: "#3e4350",
  shoe: "#1f2024",
};
const THIGH = 92;
const SHIN = 92;
export const GROUND = 196; // soles, with the legs straight
const rad = (d: number) => (d * Math.PI) / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Pose = { thigh: [number, number]; knee: [number, number]; arm: [number, number]; elbow: number; lean: number; hipY: number };

// phase: strides (1 = a full cycle of both legs); run: 0 = walk, 1 = run
export const pose = (phase: number, run: number): Pose => {
  const p = phase * 2 * Math.PI;
  const legAt = (q: number) => {
    const th = mix(22, 40, run) * Math.sin(q) + mix(0, 8, run);
    const kn = mix(6, 12, run) + mix(40, 100, run) * Math.max(0, Math.cos(q)) ** 1.3;
    return [th, kn] as const;
  };
  const [tn, kn] = legAt(p);
  const [tf, kf] = legAt(p + Math.PI);
  // keep the lower foot on the ground; when running, a short flight between steps
  const footY = (th: number, kk: number) => THIGH * Math.cos(rad(th)) + SHIN * Math.cos(rad(th - kk));
  const low = Math.max(footY(tn, kn), footY(tf, kf));
  const flight = run * 10 * Math.max(0, Math.sin(2 * p - Math.PI / 2));
  return {
    thigh: [tn, tf],
    knee: [kn, kf],
    arm: [-mix(20, 46, run) * Math.sin(p), -mix(20, 46, run) * Math.sin(p + Math.PI)],
    elbow: mix(14, 88, run),
    lean: mix(3, 13, run),
    hipY: THIGH + SHIN - low - flight,
  };
};

const Leg: React.FC<{ thigh: number; knee: number; near: boolean; L: Look }> = ({ thigh, knee, near, L }) => {
  const c = near ? L.trouser : L.trouserD;
  return (
    <g transform={`rotate(${-thigh})`}>
      <rect x={-18} y={-10} width={36} height={THIGH + 16} rx={17} fill={c} />
      <g transform={`translate(0 ${THIGH}) rotate(${knee})`}>
        <rect x={-16} y={-8} width={32} height={SHIN + 8} rx={15} fill={c} />
        <path d={`M-17 ${SHIN - 6} L 20 ${SHIN - 6} Q 44 ${SHIN - 4} 44 ${SHIN + 10} L -19 ${SHIN + 10} Q -22 ${SHIN} -17 ${SHIN - 6} Z`} fill={L.shoe} />
      </g>
    </g>
  );
};

// the prescription, small, in his near hand (same ruled sheet)
const Rx: React.FC = () => (
  <g transform="translate(4 66) rotate(-8)">
    <rect x={-4} y={-30} width={40} height={52} rx={3} fill="#fffdf8" stroke="#c9ccd6" strokeWidth={2} />
    <rect x={-4} y={-30} width={40} height={9} rx={3} fill="#e6ebf5" />
    {[-14, -6, 2, 10].map((y) => (
      <line key={y} x1={2} x2={30} y1={y} y2={y} stroke="#1f3478" strokeWidth={2.2} opacity={0.8} />
    ))}
  </g>
);

const Arm: React.FC<{ a: number; elbow: number; near: boolean; holding?: boolean; L: Look }> = ({ a, elbow, near, holding, L }) => {
  const c = near ? L.jacket : L.jacketD;
  return (
    <g transform={`translate(2 -160) rotate(${-a})`}>
      <rect x={-14} y={-10} width={28} height={86} rx={14} fill={c} />
      <g transform={`translate(0 72) rotate(${-elbow})`}>
        <rect x={-13} y={-8} width={26} height={76} rx={13} fill={c} />
        <circle cx={0} cy={72} r={13} fill={near ? L.skin : L.skinD} />
        {holding ? <Rx /> : null}
      </g>
    </g>
  );
};

// stethoscope around the neck, hanging down the chest (side view)
const Steth: React.FC = () => (
  <g>
    <path d="M2 -184 C -8 -160, -6 -132, 8 -118 C 18 -110, 26 -118, 24 -134" fill="none" stroke="#5c6474" strokeWidth={5} strokeLinecap="round" />
    <circle cx={8} cy={-112} r={7} fill="#c9ced8" stroke="#5c6474" strokeWidth={3} />
  </g>
);

const Head: React.FC<{ L: Look; man: boolean }> = ({ L, man }) => (
  <g transform="translate(6 -196)">
    <rect x={-11} y={-14} width={24} height={34} rx={9} fill={L.skin} />
    <ellipse cx={8} cy={-44} rx={33} ry={39} fill={L.skin} />
    <ellipse cx={-8} cy={-40} rx={7} ry={11} fill={L.skinD} />
    <path d="M-26 -36 C -34 -74, -6 -92, 18 -88 C 38 -85, 46 -70, 42 -58 C 30 -66, 14 -68, 0 -64 C -6 -54, -10 -44, -18 -34 Z" fill={L.hair} />
    <path d="M22 -58 Q 30 -62 38 -60" fill="none" stroke={L.hair} strokeWidth={4} strokeLinecap="round" />
    <ellipse cx={30} cy={-48} rx={3.6} ry={4.4} fill="#20160f" />
    <path d="M40 -46 L 47 -32 L 38 -30" fill={L.skin} stroke="#9c663f" strokeWidth={2} strokeLinejoin="round" />
    {man ? <path d="M26 -22 Q 36 -26 44 -21 Q 36 -18 26 -19 Z" fill={L.hair} /> : <circle cx={-26} cy={-58} r={17} fill={L.hair} />}
    <path d="M30 -12 Q 36 -10 41 -13" fill="none" stroke="#6a3c2a" strokeWidth={2.2} strokeLinecap="round" />
  </g>
);

export const Person: React.FC<{ phase: number; run: number; holding?: boolean; look?: Look }> = ({ phase, run, holding = true, look = LOOK }) => {
  const L = look;
  const man = look !== NURSE;
  const P = pose(phase, run);
  return (
    <g transform={`translate(0 ${P.hipY})`}>
      <ellipse cx={8} cy={GROUND - P.hipY + 2} rx={70} ry={10} fill="rgba(0,0,0,.18)" />
      <g transform={`rotate(${P.lean})`}>
        <Arm a={P.arm[1]} elbow={P.elbow} near={false} L={L} />
      </g>
      <Leg thigh={P.thigh[1]} knee={P.knee[1]} near={false} L={L} />
      <g transform={`rotate(${P.lean})`}>
        <path d="M-34 10 L 32 10 L 36 -150 Q 32 -184 0 -186 Q -36 -184 -38 -150 Z" fill={L.jacket} />
        <path d="M14 -182 L 32 -178 L 24 -136 Z" fill={L.shirt} />
        <path d="M20 -140 L 30 6" fill="none" stroke={L.jacketD} strokeWidth={3} />
        <rect x={-34} y={-2} width={66} height={12} rx={4} fill={L.jacketD} />
        <Head L={L} man={man} />
        {look === DOCTOR ? <Steth /> : null}
      </g>
      <Leg thigh={P.thigh[0]} knee={P.knee[0]} near L={L} />
      <g transform={`rotate(${P.lean})`}>
        <Arm a={P.arm[0]} elbow={P.elbow} near holding={holding} L={L} />
      </g>
    </g>
  );
};

// Draw the person with the soles at (x, y) on screen, `size` px from soles to the top of the head.
export const PersonAt: React.FC<{ x: number; y: number; size: number; phase: number; run: number; flip?: boolean; holding?: boolean; look?: Look }> = ({
  x,
  y,
  size,
  phase,
  run,
  flip,
  holding,
  look,
}) => {
  const s = size / (GROUND + 300);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(0 ${-GROUND})`}>
      <Person phase={phase} run={run} holding={holding} look={look} />
    </g>
  );
};
