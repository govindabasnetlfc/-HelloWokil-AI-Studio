import { interpolate } from "remotion";
import { fonts } from "../../brand";
import { clamp, colors, lerp, pop, ramp, rampIO, rampOut, type Moments } from "./layout";

// Part 4: at home. A Nepali family table, the wedding list notepad, mother and father.
// Original illustration (no real people). The father holds his pen from the first frame,
// waiting; mother says "सानो बिहे गर्ने है!", crosses out two names, turns the page: another
// full page. A pause, then the father slowly lifts his pen and pulls the notepad to himself:
// "ल, अब मेरो पालो?".

const SKIN_M = "#c48a61";
const SKIN_M_SH = "#a66e48";
const SKIN_F = "#b57a52";
const SKIN_F_SH = "#94603c";

const PAGE1 = ["मावली हजुरबुबा", "मावली हजुरआमा", "ठूलो मामा, माइजू", "सानो मामा, माइजू", "ठूलीआमा", "सानिमा", "माइजूको माइती", "मामाका ससुराली"];
const PAGE2 = ["आमा समूह (सबै)", "भजन मण्डली", "मावलीको गाउँ", "आमाका साथीहरू", "सानिमाको परिवार", "मामाका छोराछोरी", "ठूलीआमाको परिवार", "पुरानो छिमेक"];
const CROSSED = [6, 7]; // the two names she crosses out

const PAD = { x: 540 - 220, y: 828, w: 440, h: 500 }; // ends above the captions
const LINE0 = 118;
const LINE_H = 44;

const Page: React.FC<{ names: string[]; title: string; crossed?: number[]; cross?: number[]; empty?: boolean }> = ({ names, title, crossed = [], cross = [], empty }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      borderRadius: 14,
      backgroundColor: "#fffdf7",
      backgroundImage: `repeating-linear-gradient(transparent 0 ${LINE_H - 2}px, #cfe0f2 ${LINE_H - 2}px ${LINE_H}px)`,
      backgroundPosition: `0 ${LINE0 - 12}px`,
      backgroundSize: `100% ${LINE_H}px`,
      backgroundRepeat: "repeat-y",
      boxShadow: "inset 0 0 0 1px #e6dccb",
      fontFamily: fonts.sans,
      overflow: "hidden",
    }}
  >
    <div style={{ position: "absolute", left: 70, top: 0, bottom: 0, width: 2, backgroundColor: "#f2a3a3" }} />
    <div style={{ position: "absolute", left: 88, top: 46, fontSize: 36, fontWeight: 700, color: colors.redDeep }}>{title}</div>
    {empty
      ? null
      : names.map((n, i) => (
          <div key={i} style={{ position: "absolute", left: 88, top: LINE0 + i * LINE_H - 8, fontSize: 29, fontWeight: 600, color: "#26324f", whiteSpace: "nowrap" }}>
            {i + 1}. {n}
            {crossed.includes(i) ? (
              <div
                style={{
                  position: "absolute",
                  left: -6,
                  top: 22,
                  height: 5,
                  borderRadius: 3,
                  width: `calc(${(cross[crossed.indexOf(i)] ?? 0) * 100}% + 12px)`,
                  backgroundColor: colors.red,
                  rotate: "-2deg",
                }}
              />
            ) : null}
          </div>
        ))}
  </div>
);

// one seated person behind the table (upper body), drawn in a 420x620 box, head centre (210, 170)
const Mother: React.FC<{ f: number; look: number; talk: number; surprise: number }> = ({ f, look, talk, surprise }) => {
  const mouth = talk > 0 ? 6 + 6 * Math.abs(Math.sin(f / 2.2)) * talk : 0;
  return (
    <svg width={420} height={620} viewBox="0 0 420 620" style={{ overflow: "visible" }}>
      {/* sari: body and the pallu over the shoulder, gold border */}
      <path d="M 60 620 C 60 430 110 330 210 322 C 310 330 360 430 360 620 Z" fill="#9c1a2e" />
      <path d="M 120 352 C 170 420 250 500 330 620 L 380 620 C 350 520 290 410 230 330 Z" fill="#c8213a" />
      <path d="M 124 350 C 176 420 254 500 334 620" stroke="#e9b949" strokeWidth={10} fill="none" />
      <path d="M 186 330 C 196 360 224 360 234 330" fill="#7a1222" />
      {/* pote necklace */}
      <path d="M 170 330 C 180 392 240 392 250 330" stroke="#1f8a4c" strokeWidth={9} fill="none" strokeDasharray="2 6" strokeLinecap="round" />
      {/* neck and head */}
      <path d="M 188 250 L 186 330 L 234 330 L 232 250 Z" fill={SKIN_M_SH} />
      <g transform={`rotate(${look * 8} 210 200)`}>
        <ellipse cx={210} cy={170} rx={88} ry={98} fill={SKIN_M} />
        {/* hair: centre parting, bun */}
        <path d="M 120 170 C 110 90 160 62 210 62 C 262 62 312 90 300 170 C 290 120 260 98 210 98 C 160 98 130 120 120 170 Z" fill="#1b1310" />
        <circle cx={210} cy={60} r={34} fill="#1b1310" />
        <path d="M 210 64 L 210 100" stroke="#c8213a" strokeWidth={6} />
        {/* tika */}
        <circle cx={210} cy={126} r={7} fill="#d81f2f" />
        {/* eyes look at the notepad (down-right) */}
        {[172, 248].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={178} rx={15} ry={12 + 4 * surprise} fill="#fbf6ee" />
            <circle cx={x + 4 + 4 * look} cy={183 - 4 * surprise} r={7} fill="#1a0f08" />
          </g>
        ))}
        <path d={`M 154 ${152 - 8 * surprise} q 18 -8 34 0`} stroke="#2a1a12" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={`M 232 ${152 - 8 * surprise} q 18 -8 34 0`} stroke="#2a1a12" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M 210 186 q -6 18 4 24" stroke={SKIN_M_SH} strokeWidth={4} fill="none" strokeLinecap="round" />
        <circle cx={226} cy={204} r={4} fill="#e9b949" />
        {/* mouth */}
        {mouth > 0 ? <ellipse cx={210} cy={234} rx={16} ry={mouth} fill="#6a2418" /> : surprise > 0.5 ? <ellipse cx={210} cy={236} rx={9} ry={11} fill="#6a2418" /> : <path d="M 190 230 q 20 12 40 0" stroke="#6a2418" strokeWidth={5} fill="none" strokeLinecap="round" />}
        <circle cx={122} cy={182} r={8} fill="#e9b949" />
        <circle cx={298} cy={182} r={8} fill="#e9b949" />
      </g>
    </svg>
  );
};

const Father: React.FC<{ f: number; grin: number; look: number }> = ({ f, grin, look }) => {
  const brow = grin * (6 + 4 * Math.sin(f / 3));
  return (
    <svg width={420} height={620} viewBox="0 0 420 620" style={{ overflow: "visible" }}>
      {/* white shirt and grey istakot */}
      <path d="M 50 620 C 50 430 104 334 210 326 C 316 334 370 430 370 620 Z" fill="#f1ede4" />
      <path d="M 92 400 C 110 360 150 340 186 336 L 196 620 L 82 620 Z" fill="#4b5469" />
      <path d="M 328 400 C 310 360 270 340 234 336 L 224 620 L 338 620 Z" fill="#4b5469" />
      <path d="M 188 330 L 210 380 L 232 330" stroke="#d5ceb9" strokeWidth={6} fill="none" />
      {[430, 480, 530].map((y) => (
        <circle key={y} cx={215} cy={y} r={6} fill="#c9c2ad" />
      ))}
      <path d="M 186 252 L 184 334 L 236 334 L 234 252 Z" fill={SKIN_F_SH} />
      <g transform={`rotate(${look * -8} 210 200)`}>
        <ellipse cx={210} cy={176} rx={86} ry={96} fill={SKIN_F} />
        {/* dhaka topi */}
        <path d="M 124 118 C 126 70 160 46 214 44 C 268 46 298 74 298 118 Z" fill="#7a1f2b" />
        {Array.from({ length: 6 }).map((_, i) => (
          <path key={i} d={`M ${136 + i * 27} 112 l 12 -26 l 12 26 Z`} fill={["#f4a21c", "#1f6a8c", "#f3eee3", "#2f8a4c", "#f4a21c", "#1f6a8c"][i]} opacity={0.9} />
        ))}
        <path d="M 124 118 L 298 118" stroke="#5a1520" strokeWidth={6} />
        {/* glasses */}
        {[172, 248].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={180} rx={13} ry={grin > 0.5 ? 4 : 11} fill={grin > 0.5 ? "#1a0f08" : "#fbf6ee"} />
            {grin > 0.5 ? null : <circle cx={x - 3 + 5 * look} cy={182} r={6} fill="#1a0f08" />}
            <rect x={x - 28} y={160} width={56} height={42} rx={14} fill="none" stroke="#2c2c34" strokeWidth={5} />
          </g>
        ))}
        <path d="M 200 180 L 220 180" stroke="#2c2c34" strokeWidth={5} />
        <path d={`M 146 ${148 - brow} q 18 -8 36 0`} stroke="#1d140f" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M 238 ${148 - brow} q 18 -8 36 0`} stroke="#1d140f" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M 210 192 q -6 18 4 24" stroke={SKIN_F_SH} strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* moustache and mouth: a held-back grin */}
        <path d="M 176 232 C 190 220 204 222 210 228 C 216 222 230 220 244 232 C 230 230 220 236 210 232 C 200 236 190 230 176 232 Z" fill="#2a1d14" />
        <path d={`M ${188 - grin * 6} 244 q ${22 + grin * 6} ${8 + grin * 10} ${44 + grin * 12} 0`} stroke="#5a2418" strokeWidth={5} fill={grin > 0.4 ? "#fff" : "none"} strokeLinecap="round" />
      </g>
    </svg>
  );
};

// an arm from the shoulder to the hand, with a hand circle; optional elbow (the forearm then comes
// up from below, so the hand writes without covering the list) and an optional pen in the hand
type Pt = { x: number; y: number };
const Arm: React.FC<{ from: Pt; to: Pt; elbow?: Pt; skin: string; sleeve: string; pen?: { angle: number; color: string } }> = ({ from, to, elbow, skin, sleeve, pen }) => {
  const mx = elbow ? elbow.x : (from.x + to.x) / 2 + (to.x > from.x ? -30 : 30);
  const my = elbow ? elbow.y : (from.y + to.y) / 2 + 40;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {elbow ? (
        <>
          <path d={`M ${from.x} ${from.y} L ${elbow.x} ${elbow.y}`} stroke={sleeve} strokeWidth={62} fill="none" strokeLinecap="round" />
          <path d={`M ${elbow.x} ${elbow.y} L ${to.x} ${to.y}`} stroke={skin} strokeWidth={46} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d={`M ${from.x} ${from.y} Q ${mx} ${my} ${to.x} ${to.y}`} stroke={sleeve} strokeWidth={62} fill="none" strokeLinecap="round" />
          <path d={`M ${lerp(mx, to.x, 0.35)} ${lerp(my, to.y, 0.35)} L ${to.x} ${to.y}`} stroke={skin} strokeWidth={46} fill="none" strokeLinecap="round" />
        </>
      )}
      {pen ? (
        <g transform={`translate(${to.x} ${to.y}) rotate(${pen.angle})`}>
          <rect x={-6} y={-120} width={12} height={130} rx={5} fill={pen.color} />
          <path d="M -6 10 L 6 10 L 0 26 Z" fill="#e8d9b5" />
          <rect x={-7} y={-120} width={14} height={20} rx={4} fill="#2b3142" />
        </g>
      ) : null}
      <circle cx={to.x} cy={to.y} r={30} fill={skin} />
    </svg>
  );
};

export const Home: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  if (f < m.homeAt - 2 || f > m.shareAt + 14) return null;
  const inA = rampOut(f, m.homeAt, m.homeAt + 14);
  const out = rampIO(f, m.shareAt - 4, m.shareAt + 10);

  // camera: a slow push-in, closer on the father for his line
  const cam = 1 + 0.03 * ramp(f, m.homeAt, m.liftFrom) + 0.07 * rampIO(f, m.liftFrom, m.paloAt);
  const camX = lerp(0, -90, rampIO(f, m.liftFrom, m.paloAt));

  // notepad: opens, two names crossed, page turns, then the father pulls it to himself
  const open = rampOut(f, m.kapiAt - 4, m.kapiAt + 10);
  const crossP = [ramp(f, m.cross1, m.cross1 + 8), ramp(f, m.cross2, m.cross2 + 8)];
  const turn = rampIO(f, m.turnAt, m.turnAt + 16); // first sheet flips up
  const pull = rampIO(f, m.pullFrom, m.pullTo);
  const fresh = rampIO(f, m.paloAt + 4, m.paloAt + 20); // second sheet flips: his empty page
  const badge = pop(f, m.pachasAt, 10);

  // mother's pen hand: from the page's lower corner to each name, a sweep for each cross, then
  // it lifts the sheet by its bottom edge and goes back to rest
  const crossY = (i: number) => PAD.y + LINE0 + CROSSED[i] * LINE_H + 16;
  const mix = (a: Pt, b: Pt, t: number): Pt => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
  const rest: Pt = { x: PAD.x + 110, y: PAD.y + PAD.h - 34 };
  const rowAt = (i: number, p: number): Pt => ({ x: PAD.x + lerp(80, 340, p), y: crossY(i) });
  let mh = mix(rest, rowAt(0, 0), rampIO(f, m.cross1 - 10, m.cross1));
  if (f >= m.cross1) mh = rowAt(0, crossP[0]);
  if (f >= m.cross1 + 8) mh = mix(rowAt(0, 1), rowAt(1, 0), rampIO(f, m.cross1 + 8, m.cross2));
  if (f >= m.cross2) mh = rowAt(1, crossP[1]);
  if (f >= m.cross2 + 8) {
    const lift = mix(rowAt(1, 1), { x: PAD.x + 70, y: PAD.y + PAD.h - 24 }, rampIO(f, m.turnAt - 8, m.turnAt + 2));
    mh = mix(lift, { x: 300, y: 1250 }, rampIO(f, m.turnAt + 10, m.turnAt + 24));
  }
  const mElbow: Pt = { x: lerp(285, 370, ramp(mh.x, PAD.x + 80, PAD.x + 340)), y: 1352 };
  // father's pen hand: resting, tapping while he waits; then up (slowly); stays up
  const lift = rampIO(f, m.liftFrom, m.liftTo);
  const tap = (1 - lift) * Math.max(0, Math.sin(f / 4.5)) * 7;
  const fh = { x: lerp(905, 900, lift), y: lerp(1075, 800, lift) - tap }; // his far hand, clear of the badge
  const penAngle = lerp(-62, -8, lift) + Math.sin(f / 4.5) * 5 * (1 - lift);
  // his other hand reaches the notepad and pulls it
  const reach = rampIO(f, m.pullFrom - 10, m.pullFrom + 2);
  const padShift = { x: 150 * pull, rot: 7 * pull };
  const fl = { x: lerp(820, PAD.x + PAD.w - 20 + padShift.x, reach), y: lerp(1170, PAD.y + 300, reach) };

  const saano = rampOut(f, m.saanoAt - 3, m.saanoAt + 6) * (1 - ramp(f, m.kapiAt + 6, m.kapiAt + 14));
  const talk = f >= m.saanoAt && f < m.c10[5].end ? 1 : 0;
  const palo = pop(f, m.paloAt, 10);
  const words = m.c13;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: inA * (1 - out), overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, scale: String(cam), translate: `${camX}px 0px`, transformOrigin: "60% 45%" }}>
        {/* the room: warm evening wall, window, a framed photo, lamp glow */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #3a2a35 0%, #5b3b33 45%, #6e4632 70%)" }} />
        <div style={{ position: "absolute", left: 300, top: -200, width: 700, height: 900, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,196,120,.35), rgba(255,196,120,0))" }} />
        <div style={{ position: "absolute", left: 70, top: 220, width: 230, height: 300, borderRadius: 10, backgroundColor: "#1e2c4f", border: "12px solid #8b5a36", boxShadow: "inset 0 0 40px rgba(0,0,0,.4)" }}>
          <div style={{ position: "absolute", left: 103, top: 0, bottom: 0, width: 8, backgroundColor: "#8b5a36" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 138, height: 8, backgroundColor: "#8b5a36" }} />
          <div style={{ position: "absolute", left: 120, top: 40, width: 24, height: 24, borderRadius: 12, backgroundColor: "#f3eee3", opacity: 0.8 }} />
        </div>
        <div style={{ position: "absolute", left: 760, top: 270, width: 170, height: 130, borderRadius: 6, backgroundColor: "#e9d9b8", border: "10px solid #6b4426", boxShadow: "0 12px 30px rgba(0,0,0,.35)" }}>
          <div style={{ position: "absolute", left: 30, top: 26, width: 34, height: 34, borderRadius: 17, backgroundColor: "#7a5a44" }} />
          <div style={{ position: "absolute", left: 82, top: 26, width: 34, height: 34, borderRadius: 17, backgroundColor: "#7a5a44" }} />
          <div style={{ position: "absolute", left: 18, top: 64, width: 114, height: 36, borderRadius: "18px 18px 0 0", backgroundColor: "#9c1a2e" }} />
        </div>

        {/* mother and father behind the table */}
        <div style={{ position: "absolute", left: 40, top: 430 }}>
          <Mother f={f} look={f < m.kapiAt ? 0.2 : 1} talk={talk} surprise={ramp(f, m.pullFrom, m.pullFrom + 8)} />
        </div>
        <div style={{ position: "absolute", left: 620, top: 420 }}>
          <Father f={f} grin={rampOut(f, m.paloAt - 2, m.paloAt + 8)} look={f < m.liftFrom ? 0.9 : 0.3} />
        </div>

        {/* the table */}
        <div style={{ position: "absolute", left: -40, right: -40, top: 820, bottom: -40, background: "linear-gradient(180deg, #a8693c 0%, #8d5630 40%, #6f4224 100%)", boxShadow: "0 -6px 0 #c58450" }} />
        <div style={{ position: "absolute", left: 60, top: 860, width: 150, height: 80, borderRadius: "0 0 40px 40px", backgroundColor: "#f3eee3", boxShadow: "0 10px 20px rgba(0,0,0,.3)" }}>
          <div style={{ position: "absolute", left: 18, top: 8, width: 114, height: 30, borderRadius: 15, backgroundColor: "#7a4a24" }} />
        </div>

        {/* the notepad (top-bound) */}
        <div
          style={{
            position: "absolute",
            left: PAD.x,
            top: PAD.y,
            width: PAD.w,
            height: PAD.h,
            translate: `${padShift.x}px ${lerp(40, 0, open)}px`,
            rotate: `${padShift.rot - 3}deg`,
            opacity: open,
            perspective: 1600,
          }}
        >
          <div style={{ position: "absolute", inset: 0, borderRadius: 14, backgroundColor: "#d9cdb4", translate: "8px 10px", boxShadow: "0 30px 50px -10px rgba(0,0,0,.55)" }} />
          {/* page 3: his page (under everything) */}
          <Page names={[]} title="बुबातिर" empty />
          {/* page 2: another full page of mother's side */}
          <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 0%", transform: `rotateX(${fresh * 178}deg)`, backfaceVisibility: "hidden" }}>
            <Page names={PAGE2} title="आमातिर (पाना २)" />
          </div>
          {/* page 1, with the two names crossed out */}
          <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 0%", transform: `rotateX(${turn * 178}deg)`, backfaceVisibility: "hidden" }}>
            <Page names={PAGE1} title="आमातिर" crossed={CROSSED} cross={crossP} />
          </div>
          {/* spiral */}
          <div style={{ position: "absolute", left: 30, right: 30, top: -14, height: 28, display: "flex", justifyContent: "space-between" }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} style={{ width: 12, height: 28, borderRadius: 6, backgroundColor: "#8b93a6", boxShadow: "inset 0 -3px 0 #5d6475" }} />
            ))}
          </div>
          {/* "आमातिर ५०+" */}
          {badge > 0 && fresh < 0.4 ? (
            <div
              style={{
                position: "absolute",
                right: -40,
                top: 30,
                padding: "6px 22px 12px",
                borderRadius: 34,
                backgroundColor: colors.red,
                color: "#fff",
                fontFamily: fonts.sans,
                fontSize: 46,
                fontWeight: 700,
                scale: String(badge),
                rotate: "8deg",
                boxShadow: "0 16px 30px -10px rgba(0,0,0,.6)",
              }}
            >
              ५०+
            </div>
          ) : null}
        </div>

        {/* arms over the table */}
        <Arm from={{ x: 345, y: 840 }} elbow={mElbow} to={mh} skin={SKIN_M} sleeve="#9c1a2e" pen={f < m.turnAt + 10 ? { angle: 28, color: colors.red } : undefined} />
        <Arm from={{ x: 955, y: 830 }} to={fh} skin={SKIN_F} sleeve="#f1ede4" pen={{ angle: penAngle, color: "#1f4fae" }} />
        {reach > 0 ? <Arm from={{ x: 770, y: 830 }} to={fl} skin={SKIN_F} sleeve="#f1ede4" /> : null}
      </div>

      {/* "सानो बिहे गर्ने है!" */}
      {saano > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 210,
            padding: "16px 34px 24px",
            borderRadius: 36,
            backgroundColor: "#fff",
            color: colors.ink,
            fontFamily: fonts.sans,
            fontSize: 56,
            fontWeight: 700,
            boxShadow: "0 20px 50px -20px rgba(0,0,0,.6)",
            scale: String(lerp(0.6, 1, saano)),
            opacity: saano,
            transformOrigin: "20% 100%",
          }}
        >
          सानो बिहे गर्ने है!
          <div style={{ position: "absolute", left: 70, bottom: -26, width: 0, height: 0, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderTop: "30px solid #fff" }} />
        </div>
      ) : null}

      {/* "ल, अब मेरो पालो?" */}
      {palo > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 236,
            display: "flex",
            justifyContent: "center",
            fontFamily: fonts.sans,
            fontWeight: 700,
            fontSize: 96,
            color: "#fff",
            textShadow: "0 10px 30px rgba(0,0,0,.6)",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 22,
              padding: "6px 44px 22px",
              borderRadius: 44,
              backgroundColor: `rgba(22,14,20,${0.62 * Math.min(1, palo)})`,
              backdropFilter: "blur(8px)",
              boxShadow: `0 24px 60px -24px rgba(0,0,0,${0.7 * Math.min(1, palo)})`,
            }}
          >
          {["ल,", "अब", "मेरो", "पालो?"].map((w, i) => {
            const at = words[i]?.start ?? m.paloAt + i * 10;
            const p = pop(f, at - 1, 10);
            return (
              <span key={i} style={{ display: "inline-block", opacity: Math.min(1, p * 1.5), scale: String(lerp(0.5, 1, Math.min(1.2, p))), color: i === 3 ? colors.marigold : "#fff" }}>
                {w}
              </span>
            );
          })}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const homeMusicDip = (f: number, m: Moments) => interpolate(f, [m.babaAt, m.liftFrom, m.paloEnd + 6, m.paloEnd + 20], [1, 0.45, 0.45, 1], clamp);
