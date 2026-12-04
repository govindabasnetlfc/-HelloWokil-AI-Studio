import { interpolate } from "remotion";
import { fonts } from "../../brand";
import { clamp, colors, lerp, ramp, rampIO, rampOut, type Moments } from "./layout";

// Top-down illustrated pitch (an explanation, not a real over: no names, no ball-by-ball data).
// A single into the gap and the swap of ends that never happens, a dot ball, then the big shot
// under pressure that goes straight to a fielder.

export const PITCH_CENTER = { x: 540, y: 910 };
export const STRIKER = { x: 548, y: 1238 };
export const NON = { x: 604, y: 584 };
export const BOWLER = { x: 500, y: 452 };
const LINE_X = 516; // the running line, beside the pitch
const CREASE = { bottom: 1222, top: 600 };

type P = { x: number; y: number };
export const FIELD: (P & { id: string })[] = [
  { id: "keeper", x: 540, y: 1350 },
  { id: "slip", x: 616, y: 1372 },
  { id: "point", x: 232, y: 1196 },
  { id: "cover", x: 248, y: 920 },
  { id: "midoff", x: 404, y: 612 },
  { id: "midon", x: 706, y: 600 },
  { id: "midwicket", x: 852, y: 930 },
  { id: "square", x: 846, y: 1228 },
  { id: "third", x: 190, y: 1520 },
  { id: "longon", x: 792, y: 346 },
];
const GAP = { x: 176, y: 1052 }; // between cover and point
const CATCH = { x: 792, y: 360 };

const facing = (p: P, to: P) => (Math.atan2(to.y - p.y, to.x - p.x) * 180) / Math.PI + 90;

const Player: React.FC<{ p: P; rot: number; team: "nep" | "field"; helmet?: boolean; opacity?: number; grey?: number; bat?: number }> = ({ p, rot, team, helmet, opacity = 1, grey = 0, bat }) => {
  const shirt = team === "nep" ? "#1d4fa8" : "#e9edf3";
  const trim = team === "nep" ? colors.red : "#8fa3c4";
  const head = helmet ? (team === "nep" ? "#0f1f45" : "#2b3a5a") : "#2a1c14";
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${rot})`} opacity={opacity} style={{ filter: grey ? `grayscale(${grey})` : undefined }}>
      <ellipse cx={4} cy={8} rx={40} ry={26} fill="rgba(0,0,0,.25)" />
      {bat !== undefined ? (
        <g transform={`rotate(${bat})`}>
          <rect x={18} y={-74} width={14} height={70} rx={5} fill="#d9b77c" stroke="#8a6a3a" strokeWidth={2} />
        </g>
      ) : null}
      <ellipse cx={0} cy={0} rx={36} ry={21} fill={shirt} stroke={trim} strokeWidth={4} />
      <circle cx={0} cy={-2} r={17} fill={head} stroke={helmet ? "#c9d3e6" : "none"} strokeWidth={helmet ? 2 : 0} />
    </g>
  );
};

const Ball: React.FC<{ p: P; h?: number }> = ({ p, h = 0 }) => (
  <g>
    <circle cx={p.x + h * 0.35} cy={p.y + h * 0.55} r={8 + h * 0.02} fill="rgba(0,0,0,.3)" />
    <circle cx={p.x} cy={p.y} r={9 + h * 0.06} fill="#fbfbf6" stroke="#d6d6cc" strokeWidth={1.5} />
  </g>
);

// Ball from the bowler's hand down the pitch to the striker, in frames [a, b].
const delivery = (f: number, a: number, b: number): P | null => {
  if (f < a || f > b) return null;
  const t = (f - a) / (b - a);
  return { x: lerp(530, 546, t), y: lerp(660, 1196, t) };
};

export const Pitch: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  // --- the single that was there ---
  const ball1 = delivery(f, m.singleAt - 12, m.singleAt - 2);
  const push = rampOut(f, m.singleAt - 2, m.singleAt + 26);
  const showPush = f >= m.singleAt - 2 && f < m.dotAt - 14;
  const pushBall = { x: lerp(548, GAP.x, push), y: lerp(1198, GAP.y, push) };
  const lineDraw = ramp(f, m.singleAt + 2, m.singleAt + 16);
  const swap = rampIO(f, m.swapAt - 2, m.swapAt + 26);
  const ghostFade = 1 - ramp(f, m.intentAt, m.intentAt + 10) * 0.8;
  const ghostOn = ramp(f, m.swapAt - 4, m.swapAt + 2) * ghostFade * (1 - ramp(f, m.dotAt - 10, m.dotAt - 2));
  const ghostA = { x: LINE_X, y: lerp(CREASE.bottom, CREASE.top, swap) };
  const ghostB = { x: LINE_X + 76, y: lerp(CREASE.top, CREASE.bottom, swap) };
  const label = ramp(f, m.singleAt - 2, m.singleAt + 4) * (1 - ramp(f, m.intentAt, m.intentAt + 10) * 0.65) * (1 - ramp(f, m.dotAt - 10, m.dotAt - 2));
  const labelPos = f < m.swapAt - 2 ? { x: LINE_X - 150, y: CREASE.bottom - 60 } : { x: ghostA.x - 150, y: ghostA.y - 60 };

  // --- dot ball: blocked, the non-striker steps out and goes back ---
  const ball2 = delivery(f, m.dotAt - 12, m.dotAt);
  const block = f >= m.dotAt && f < m.shotAt - 16 ? { x: 548, y: lerp(1196, 1150, rampOut(f, m.dotAt, m.dotAt + 8)) } : null;
  const step = interpolate(f, [m.dotAt + 2, m.dotAt + 10, m.dotAt + 20], [0, 52, 0], clamp);
  const ring1 = rampOut(f, m.dotAt, m.dotAt + 8);
  const ring2 = rampOut(f, m.dot2At, m.dot2At + 8);
  const ringR = 66 + ring2 * 22 + Math.sin(f / 5) * 3 * ring1;
  const ringOn = ring1 * (1 - ramp(f, m.outAt + 6, m.outAt + 16));
  const press = rampOut(f, m.pressAt - 2, m.pressAt + 8) * (1 - ramp(f, m.outAt + 6, m.outAt + 16));

  // --- the big shot that goes straight to a fielder ---
  const ball3 = delivery(f, m.shotAt - 13, m.shotAt - 1);
  const swing = interpolate(f, [m.shotAt - 6, m.shotAt - 1, m.shotAt + 5], [-40, -60, 150], clamp);
  const arcOpen = rampOut(f, m.shotAt - 1, m.shotAt + 9);
  const fly = ramp(f, m.shotAt, m.outAt);
  const ctrl = { x: 900, y: 860 };
  const q = (t: number) => ({
    x: (1 - t) ** 2 * 548 + 2 * (1 - t) * t * ctrl.x + t * t * CATCH.x,
    y: (1 - t) ** 2 * 1196 + 2 * (1 - t) * t * ctrl.y + t * t * CATCH.y,
  });
  const ball3Air = f >= m.shotAt && f <= m.outAt ? { p: q(fly), h: 4 * 150 * fly * (1 - fly) } : null;
  const caught = rampOut(f, m.outAt, m.outAt + 12);
  const outGrey = ramp(f, m.outAt + 2, m.outAt + 10);
  const arcFade = 1 - ramp(f, m.orderAt, m.orderAt + 8);

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <radialGradient id="turf" gradientUnits="userSpaceOnUse" cx={540} cy={900} r={1150}>
          <stop offset="0" stopColor="#2a8049" />
          <stop offset="0.7" stopColor={colors.turf} />
          <stop offset="1" stopColor={colors.turfDark} />
        </radialGradient>
        <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#fff" />
        </marker>
      </defs>
      {/* turf runs past the frame, so the field can be seen whole inside the phone's ground during the push-in */}
      <rect x={-3000} y={-3000} width={7080} height={7920} fill="url(#turf)" />
      {Array.from({ length: 80 }).map((_, i) => (
        <rect key={i} x={-3060 + i * 90} y={-3000} width={45} height={7920} fill="#ffffff" opacity={0.025} />
      ))}
      <ellipse cx={540} cy={910} rx={470} ry={600} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="10 14" opacity={0.28} />
      {/* pitch strip, creases, stumps */}
      <rect x={470} y={520} width={140} height={780} rx={6} fill={colors.pitch} />
      <rect x={470} y={520} width={140} height={780} rx={6} fill={colors.turf} opacity={0.08} />
      {[CREASE.top, CREASE.bottom].map((y) => (
        <line key={y} x1={430} x2={650} y1={y} y2={y} stroke="#fff" strokeWidth={4} />
      ))}
      {[560, 1262].map((y) => (
        <line key={y} x1={490} x2={590} y1={y} y2={y} stroke="#fff" strokeWidth={3} opacity={0.8} />
      ))}
      {[560, 1262].map((y) => (
        <g key={y}>
          {[528, 540, 552].map((x) => (
            <circle key={x} cx={x} cy={y} r={5} fill="#7a5530" />
          ))}
        </g>
      ))}

      {/* fielders */}
      {FIELD.map((p) => (
        <Player key={p.id} p={p} rot={facing(p, STRIKER)} team="field" helmet={p.id === "keeper"} />
      ))}
      {/* bowler walking back */}
      <Player p={BOWLER} rot={180} team="field" />

      {/* the possible single: running line, ghost runners swapping ends */}
      <line
        x1={LINE_X}
        y1={CREASE.bottom}
        x2={LINE_X}
        y2={lerp(CREASE.bottom, CREASE.top, lineDraw)}
        stroke="#fff"
        strokeWidth={6}
        strokeDasharray="4 16"
        strokeLinecap="round"
        opacity={lineDraw > 0 ? 0.9 * ghostFade * (1 - ramp(f, m.dotAt - 10, m.dotAt - 2)) : 0}
        markerEnd={lineDraw > 0.95 ? "url(#arrow)" : undefined}
        markerStart={lineDraw > 0.95 ? "url(#arrow)" : undefined}
      />
      {ghostOn > 0 ? (
        <>
          <Player p={ghostA} rot={0} team="nep" helmet opacity={0.55 * ghostOn} />
          <Player p={ghostB} rot={180} team="nep" helmet opacity={0.55 * ghostOn} />
        </>
      ) : null}

      {/* the real batters (they stay) */}
      <Player p={{ x: NON.x, y: NON.y + step }} rot={180} team="nep" helmet />
      <Player p={STRIKER} rot={0} team="nep" helmet bat={f >= m.shotAt - 6 && f < m.shotAt + 20 ? swing : -40} grey={outGrey} />

      {/* pressure around the striker after the dot balls */}
      {ringOn > 0 ? (
        <circle cx={STRIKER.x} cy={STRIKER.y} r={ringR} fill="none" stroke={colors.redSoft} strokeWidth={6 + ring2 * 6} opacity={0.85 * ringOn} />
      ) : null}

      {/* the big shot */}
      {arcOpen > 0 ? (
        <>
          <mask id="arcMask">
            <path d={`M 548 1196 Q ${ctrl.x} ${ctrl.y} ${CATCH.x} ${CATCH.y}`} fill="none" stroke="#fff" strokeWidth={16} pathLength={1000} strokeDasharray={`${arcOpen * 1000} 1000`} />
          </mask>
          <path
            d={`M 548 1196 Q ${ctrl.x} ${ctrl.y} ${CATCH.x} ${CATCH.y}`}
            fill="none"
            stroke={colors.gold}
            strokeWidth={7}
            strokeDasharray="18 14"
            strokeLinecap="round"
            mask="url(#arcMask)"
            opacity={arcFade}
          />
        </>
      ) : null}
      {caught > 0 ? (
        <circle cx={CATCH.x} cy={CATCH.y - 6} r={30 + caught * 70} fill="none" stroke={colors.redSoft} strokeWidth={8 * (1 - caught) + 2} opacity={(1 - caught) * 0.9 + 0.1} />
      ) : null}

      {/* balls */}
      {ball1 ? <Ball p={ball1} /> : null}
      {showPush ? <Ball p={pushBall} /> : null}
      {ball2 ? <Ball p={ball2} /> : null}
      {block ? <Ball p={block} /> : null}
      {ball3 ? <Ball p={ball3} /> : null}
      {ball3Air ? <Ball p={ball3Air.p} h={ball3Air.h} /> : null}
      {f > m.outAt && f < m.orderAt + 8 ? <Ball p={{ x: CATCH.x, y: CATCH.y - 8 }} /> : null}

      {/* typography that moves with its meaning */}
      {label > 0 ? (
        <g transform={`translate(${labelPos.x} ${labelPos.y})`} opacity={label}>
          <rect x={-104} y={-50} width={208} height={84} rx={42} fill="rgba(7,15,34,.72)" stroke={colors.gold} strokeWidth={3} />
          <text x={0} y={12} textAnchor="middle" fontFamily={fonts.sans} fontWeight={800} fontSize={52} fill={colors.gold}>
            सिंगल
          </text>
        </g>
      ) : null}
      {press > 0 ? (
        <g transform={`translate(${STRIKER.x - 230} ${STRIKER.y + 4}) scale(${0.8 + 0.2 * press})`} opacity={press}>
          <rect x={-100} y={-44} width={200} height={76} rx={38} fill="rgba(7,15,34,.72)" stroke={colors.redSoft} strokeWidth={3} />
          <text x={0} y={10} textAnchor="middle" fontFamily={fonts.sans} fontWeight={800} fontSize={44} fill={colors.redSoft}>
            प्रेसर
          </text>
        </g>
      ) : null}
    </svg>
  );
};
