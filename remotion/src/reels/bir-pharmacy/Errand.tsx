import { AbsoluteFill } from "remotion";
import { fonts } from "../../brand";
import { PersonAt } from "./Person";
import { colors, lerp, ne, pop, ramp, rampIO, rampOut, type Moments } from "./layout";

// "बाँकी आठवटा किन्न कति पैसा बोकेर, कति पसल चहार्ने?" as a small interactive flow (symbolic):
// the prescription waits in the corner; a wallet opens and notes come out; then a route runs from
// the hospital to shop after shop, the husband running along it, a note leaving the wallet at each
// shop, and the route goes on past the last one ("…?"). No prices, names or real places.

type Pt = { x: number; y: number };
const NODES: Pt[] = [
  { x: 170, y: 820 }, // hospital
  { x: 520, y: 850 },
  { x: 880, y: 985 },
  { x: 560, y: 1130 },
  { x: 205, y: 1240 },
];
const CTRL: [Pt, Pt][] = [
  [{ x: 300, y: 740 }, { x: 400, y: 905 }],
  [{ x: 690, y: 790 }, { x: 830, y: 880 }],
  [{ x: 960, y: 1100 }, { x: 720, y: 1150 }],
  [{ x: 400, y: 1110 }, { x: 300, y: 1290 }],
];
const TAIL: [Pt, Pt, Pt] = [{ x: 140, y: 1210 }, { x: 300, y: 1360 }, { x: 470, y: 1330 }]; // the road goes on
const WALLET: Pt = { x: 770, y: 430 };

const bez = (a: Pt, b: Pt, c: Pt, d: Pt, t: number): Pt => {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
};
// sampled path: per segment, points every few px (for the dashes and the runner)
const SEG = CTRL.map(([c1, c2], i) => Array.from({ length: 61 }, (_, k) => bez(NODES[i], c1, c2, NODES[i + 1], k / 60)));
const TAIL_PTS = Array.from({ length: 31 }, (_, k) => bez(NODES[4], TAIL[0], TAIL[1], TAIL[2], k / 30));
const along = (pts: Pt[], t: number) => {
  const x = Math.max(0, Math.min(1, t)) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(x));
  const r = x - i;
  return { x: lerp(pts[i].x, pts[i + 1].x, r), y: lerp(pts[i].y, pts[i + 1].y, r), dx: pts[i + 1].x - pts[i].x };
};

// arrival frame at each node: hospital, then each shop on its word
const arrivals = (m: Moments) => [m.routeAt + 2, ...m.shopsAt];

const runnerAt = (f: number, m: Moments) => {
  const T = arrivals(m);
  for (let i = 0; i < SEG.length; i++) {
    if (f < T[i + 1]) return { seg: i, t: rampIO(f, T[i] + 1, T[i + 1]) };
  }
  return { seg: SEG.length - 1, t: 1 };
};

const Dashes: React.FC<{ pts: Pt[]; upTo: number; dim?: boolean }> = ({ pts, upTo, dim }) => (
  <>
    {pts.slice(0, -1).map((p, k) =>
      k % 4 < 2 && upTo > 0 && k / (pts.length - 1) <= upTo ? (
        <line key={k} x1={p.x} y1={p.y} x2={pts[k + 1].x} y2={pts[k + 1].y} stroke={dim ? "rgba(255,255,255,.45)" : "#fff"} strokeWidth={7} strokeLinecap="round" />
      ) : null,
    )}
  </>
);

const Node: React.FC<{ p: Pt; s: number; shop: boolean; label: string; done: number }> = ({ p, s, shop, label, done }) => (
  <g transform={`translate(${p.x} ${p.y}) scale(${s})`}>
    <circle r={60} fill={shop ? colors.ink800 : colors.ivory} stroke={shop ? "rgba(255,255,255,.55)" : colors.red} strokeWidth={4} />
    {shop ? (
      <g>
        {/* storefront: sign with a green cross, striped awning, shutter */}
        <rect x={-34} y={-40} width={68} height={18} rx={3} fill="#fff" />
        <path d="M-5 -37 h10 v4 h4 v10 h-4 v4 h-10 v-4 h-4 v-10 h4 z" transform="translate(0 -2) scale(.8)" fill="#2f9e5b" />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M${-36 + i * 12} -18 h12 l-3 14 h-12 z`} fill={i % 2 ? "#fff" : colors.red} />
        ))}
        <rect x={-32} y={-4} width={64} height={40} fill="#c9d3e6" />
        {[4, 12, 20, 28].map((y) => (
          <line key={y} x1={-32} x2={32} y1={y} y2={y} stroke="#9aa6c4" strokeWidth={2} />
        ))}
      </g>
    ) : (
      <g>
        {/* hospital: building with a red cross */}
        <rect x={-34} y={-26} width={68} height={58} rx={4} fill="#dfe4ec" />
        <rect x={-12} y={-44} width={24} height={24} rx={3} fill={colors.red} />
        <path d="M-3 -40 h6 v7 h7 v6 h-7 v7 h-6 v-7 h-7 v-6 h7 z" fill="#fff" />
        {[-22, -6, 10].map((x) => (
          <rect key={x} x={x} y={-12} width={12} height={12} fill="#9aa6c4" />
        ))}
        <rect x={-8} y={12} width={16} height={20} fill="#7c8aa5" />
      </g>
    )}
    {done > 0 ? (
      <g transform={`translate(44 -44) scale(${done})`}>
        <circle r={22} fill={colors.red} stroke="#fff" strokeWidth={3} />
        <text y={9} textAnchor="middle" fontSize={26} fontWeight={800} fill="#fff" style={{ fontFamily: fonts.sans }}>
          रु
        </text>
      </g>
    ) : null}
    <text y={98} textAnchor="middle" fontSize={34} fontWeight={700} fill="#fff" style={{ fontFamily: fonts.sans }}>
      {label}
    </text>
  </g>
);

const Note: React.FC<{ x: number; y: number; r: number; s: number; o: number }> = ({ x, y, r, s, o }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <rect x={-62} y={-30} width={124} height={60} rx={6} fill="#a9d1a2" stroke="#6f9f6a" strokeWidth={3} />
    <circle cx={30} cy={0} r={16} fill="none" stroke="#6f9f6a" strokeWidth={3} />
    <text x={-18} y={13} textAnchor="middle" fontSize={36} fontWeight={800} fill="#2f5d2c" style={{ fontFamily: fonts.sans }}>
      रु
    </text>
  </g>
);

const Wallet: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const p = pop(f, m.walletAt, 11);
  const open = rampOut(f, m.notesAt - 2, m.notesAt + 6);
  return (
    <g transform={`translate(${WALLET.x} ${WALLET.y}) scale(${Math.min(1.06, p)})`}>
      <rect x={-130} y={-70} width={260} height={160} rx={26} fill="#6e4a33" />
      <rect x={-130} y={-70} width={260} height={160} rx={26} fill="none" stroke="#8c6447" strokeWidth={4} strokeDasharray="10 8" transform="scale(.9)" />
      {/* the flap lifts when the notes come out */}
      <g transform={`translate(0 ${-70}) rotate(${-14 * open}, 120, 0)`}>
        <path d="M-130 0 Q -130 -10 -120 -10 L 120 -10 Q 130 -10 130 0 L 130 70 Q 130 80 120 80 L 30 80 Q 10 80 10 60 Z" fill="#7d553b" />
        <circle cx={96} cy={44} r={11} fill="#c9a26b" />
      </g>
    </g>
  );
};

export const Errand: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.walletAt - 2 || f > m.blankAt + 10) return null;
  const out = ramp(f, m.blankAt - 4, m.blankAt + 8);
  const T = arrivals(m);
  const r = runnerAt(f, m);
  const pos = along(SEG[r.seg], r.t);
  const runPhase = (f - m.routeAt) / 13;
  const moving = f >= T[0] && f < T[T.length - 1];
  const tailUp = ramp(f, T[T.length - 1] + 2, T[T.length - 1] + 14);
  // notes: three from the wallet on "पैसा", then one to each shop as he gets there
  const burst = [0, 4, 8].map((d, i) => {
    const t = rampOut(f, m.notesAt + d, m.notesAt + d + 16);
    // up and out, clear of the logo at the top right
    return { x: WALLET.x + lerp(0, [-190, -20, 130][i], t), y: WALLET.y - 40 + lerp(0, -110 - 16 * i, t), r: lerp(0, [-18, 6, 22][i], t), s: lerp(0.5, 0.9, t), o: t > 0 ? 1 - ramp(f, m.notesAt + d + 10, m.notesAt + d + 18) : 0 };
  });
  const toShops = m.shopsAt.map((at, i) => {
    const t = rampIO(f, at - 6, at + 6);
    const to = NODES[i + 1];
    return { x: lerp(WALLET.x, to.x, t), y: lerp(WALLET.y, to.y, t) - Math.sin(t * Math.PI) * 120, r: lerp(0, 20, t), s: lerp(0.6, 0.35, t), o: t > 0 && t < 1 ? 1 : 0 };
  });
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <Wallet f={f} m={m} />
        {burst.map((n, i) => (
          <Note key={`b${i}`} {...n} />
        ))}
        {/* route */}
        {f >= m.routeAt ? (
          <g opacity={ramp(f, m.routeAt, m.routeAt + 4)}>
            {SEG.map((pts, i) => (
              <Dashes key={i} pts={pts} upTo={i < r.seg ? 1 : i === r.seg ? r.t : 0} />
            ))}
            <Dashes pts={TAIL_PTS} upTo={tailUp} dim />
            {NODES.map((p, i) => {
              const at = i === 0 ? m.routeAt : T[i];
              if (f < at - 1) return null;
              return <Node key={i} p={p} s={Math.min(1.08, pop(f, at - 1, 10))} shop={i > 0} label={i === 0 ? "वीर अस्पताल" : `पसल ${ne(i)}`} done={i > 0 ? rampOut(f, at + 4, at + 10) : 0} />;
            })}
            {tailUp > 0 ? (
              <text x={TAIL[2].x + 66} y={TAIL[2].y + 22} fontSize={70} fontWeight={800} fill={colors.redHi} opacity={tailUp} style={{ fontFamily: fonts.sans }}>
                …?
              </text>
            ) : null}
            {toShops.map((n, i) => (
              <Note key={`s${i}`} {...n} />
            ))}
            {f >= T[0] ? <PersonAt x={pos.x} y={pos.y + 8} size={200} phase={moving ? runPhase : 0.1} run={moving ? 1 : 0.2} flip={pos.dx < -0.5} /> : null}
          </g>
        ) : null}
      </svg>
      {/* "रु ?" under the wallet on "बोकेर" */}
      {f >= m.askMoney ? (
        <div
          style={{
            position: "absolute",
            left: WALLET.x,
            top: WALLET.y + 150,
            translate: "-50% -50%",
            scale: String(Math.min(1.06, pop(f, m.askMoney, 10))),
            padding: "6px 30px 12px",
            borderRadius: 34,
            backgroundColor: colors.red,
            color: "#fff",
            fontFamily: fonts.sans,
            fontWeight: 800,
            fontSize: 52,
            boxShadow: "0 18px 40px -16px rgba(0,0,0,.7)",
          }}
        >
          रु ?
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
