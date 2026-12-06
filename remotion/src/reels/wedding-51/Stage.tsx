import { interpolate } from "remotion";
import { fonts } from "../../brand";
import { Baja, type BajaPose } from "./Baja";
import { clamp, colors, lerp, ne, pop, ramp, rampIO, rampOut, type Moments } from "./layout";

// The invitation card, the circle of 51 guests and the baja player.
// Part 1 (opening): big card on top, the empty circle below, the baja player outside it.
// Part 3 (law): the card sits inside the circle above the law lines; he steps in on
// "बाजा बजाउनेसहित"; on "भोजमा चाहिँ" two lines split off the card; then the close
// relatives, one at a time, under the भोज line only.

const SEATS = 51;

// marigold garland swag across the card's top
const Garland: React.FC<{ w: number }> = ({ w }) => {
  const n = 15;
  return (
    <svg width={w} height={70} viewBox={`0 0 ${w} 70`} style={{ position: "absolute", left: 0, top: -8, overflow: "visible" }}>
      {Array.from({ length: n }).map((_, i) => {
        const x = 24 + (i * (w - 48)) / (n - 1);
        const sag = Math.sin((i / (n - 1)) * Math.PI * 2) ** 2;
        const y = 16 + sag * 26;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={15} fill={i % 3 === 1 ? colors.red : colors.marigold} />
            <circle cx={x} cy={y} r={7} fill={i % 3 === 1 ? colors.redDeep : colors.marigoldDeep} />
          </g>
        );
      })}
    </svg>
  );
};

export const InviteCard: React.FC<{ w: number; h: number; q: number; big: number; label?: number }> = ({ w, h, q, big, label = 1 }) => {
  const s = w / 760; // everything inside scales with the card
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        borderRadius: 26 * s,
        background: `linear-gradient(170deg, #fffdf6 0%, ${colors.paper} 100%)`,
        boxShadow: "0 40px 90px -30px rgba(0,0,0,.75)",
        fontFamily: fonts.sans,
        overflow: "visible",
      }}
    >
      <div style={{ position: "absolute", inset: 18 * s, borderRadius: 18 * s, border: `${4 * s}px double ${colors.red}` }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: "0 0", width: 760 }}>
        <Garland w={760} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70 * s, textAlign: "center", opacity: label }}>
        <div style={{ fontSize: 40 * s, fontWeight: 700, color: colors.red, letterSpacing: 2 * s }}>॥ शुभ विवाह ॥</div>
        <div style={{ fontSize: 30 * s, fontWeight: 600, color: colors.text, marginTop: 4 * s }}>पाहुनाको सूची</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: lerp(170, 60, 1 - label) * s,
          display: "flex",
          justifyContent: "center",
          alignItems: "baseline",
          gap: 10 * s,
          color: colors.ink,
          fontWeight: 700,
          lineHeight: 1.1,
          scale: String(big),
        }}
      >
        <span style={{ fontSize: 190 * s, color: colors.redDeep }}>५१</span>
        <span style={{ fontSize: 120 * s }}>जना</span>
        <span
          style={{
            fontSize: 190 * s,
            color: colors.red,
            display: "inline-block",
            width: 100 * s,
            opacity: Math.min(1, q * 2),
            scale: String(q),
            transformOrigin: "50% 80%",
            rotate: `${(1 - Math.min(1, q)) * -30}deg`,
          }}
        >
          ?
        </span>
      </div>
    </div>
  );
};

// one guest: a small person icon
const Guest: React.FC<{ x: number; y: number; on: number; s: number; tint?: string }> = ({ x, y, on, s, tint }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (0.4 + 0.6 * on)})`} opacity={0.18 + 0.82 * on}>
    <circle cx={0} cy={-9} r={7} fill={on > 0.5 ? tint ?? "#f2e7cf" : "#5e6b8c"} />
    <path d="M -11 12 C -11 0 -6 -1 0 -1 C 6 -1 11 0 11 12 Z" fill={on > 0.5 ? tint ?? "#f2e7cf" : "#5e6b8c"} />
  </g>
);

export const GuestRing: React.FC<{ cx: number; cy: number; r: number; filled: number; glow: number; count: number; showCount: number }> = ({ cx, cy, r, filled, glow, count, showCount }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <circle cx={cx} cy={cy} r={r + 30} fill="rgba(255,255,255,.035)" />
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={colors.marigold} strokeOpacity={0.35 + 0.5 * glow} strokeWidth={3} strokeDasharray="10 12" />
    {Array.from({ length: SEATS }).map((_, i) => {
      const a = -Math.PI / 2 + (i / SEATS) * Math.PI * 2;
      const on = Math.max(0, Math.min(1, filled - i));
      return <Guest key={i} x={cx + Math.cos(a) * r} y={cy + Math.sin(a) * r} on={on} s={r / 200} />;
    })}
    {showCount > 0 ? (
      <text x={cx} y={cy + 30} textAnchor="middle" fontFamily={fonts.sans} fontWeight={700} fontSize={110 * (r / 200)} fill="#fff" opacity={showCount}>
        {ne(count)}
      </text>
    ) : null}
  </svg>
);

const Pill: React.FC<{ y: number; a: number; chip: string; chipColor: string; children: React.ReactNode; from: { x: number; y: number }; grow?: boolean }> = ({ y, a, chip, chipColor, children, from, grow = true }) => (
  <div
    style={{
      position: "absolute",
      left: 70,
      width: 940,
      top: y,
      height: 74,
      display: "flex",
      alignItems: "center",
      gap: 18,
      padding: "0 26px 0 12px",
      boxSizing: "border-box",
      borderRadius: 40,
      backgroundColor: "rgba(14,26,51,.82)",
      backdropFilter: "blur(12px)",
      border: "1.5px solid rgba(255,255,255,.18)",
      boxShadow: "0 20px 50px -20px rgba(0,0,0,.7)",
      fontFamily: fonts.sans,
      color: "#fff",
      fontSize: 40,
      fontWeight: 700,
      opacity: Math.min(1, a * 1.6),
      translate: `${(1 - a) * (from.x - 540)}px ${(1 - a) * (from.y - y)}px`,
      scale: String(grow ? lerp(0.4, 1, a) : 1),
    }}
  >
    <span style={{ backgroundColor: chipColor, borderRadius: 30, padding: "4px 22px 8px", fontSize: 38 }}>{chip}</span>
    <span style={{ color: colors.muted, fontSize: 40 }}>→</span>
    <span>{children}</span>
  </div>
);

// close relatives, one at a time (shown under the भोज line only)
const RELATIVES = ["काका", "मामा", "फुपू", "सानिमा"];

export const Stage: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  // ---- which part ----
  const partA = f < m.newsAt + 14;
  const partC = f >= m.lawAt - 2 && f < m.lawOut + 14;
  if (!partA && !partC) return null;

  // ---- part 1 ----
  if (partA) {
    const out = rampIO(f, m.newsAt - 4, m.newsAt + 12);
    const cardIn = pop(f, 0, 13);
    const q = pop(f, m.qAt, 9);
    const filled = interpolate(f, [m.countAt, m.countEnd], [0, SEATS], clamp);
    const ringIn = rampOut(f, 30, 52);
    const count = Math.round(filled);
    // baja player: walks in, searches the list, asks
    const walkIn = rampOut(f, m.bajaIn, m.bajaIn + 26);
    const pose: BajaPose = {
      walk: f < m.bajaIn + 26 ? 1 : 0,
      t: f,
      search: rampIO(f, m.bajaSearch, m.bajaSearch + 10) * (1 - ramp(f, m.bajaAsk - 4, m.bajaAsk + 4)),
      ask: rampOut(f, m.bajaAsk - 2, m.bajaAsk + 8),
      happy: 0,
    };
    return (
      <div style={{ position: "absolute", inset: 0, opacity: 1 - out, translate: `0px ${-out * 140}px`, filter: out > 0 ? `blur(${out * 8}px)` : undefined }}>
        <div style={{ position: "absolute", left: 160, top: 300, translate: `0px ${(1 - cardIn) * 60}px`, scale: String(lerp(0.7, 1, cardIn)), opacity: Math.min(1, cardIn * 1.5) }}>
          <InviteCard w={760} h={440} q={q} big={1 + 0.06 * Math.sin(Math.min(1, ramp(f, m.countAt, m.countAt + 10)) * Math.PI)} />
        </div>
        <div style={{ position: "absolute", inset: 0, opacity: ringIn }}>
          <GuestRing cx={420} cy={1080} r={200} filled={filled} glow={ramp(f, m.countEnd - 6, m.countEnd)} count={count} showCount={ramp(f, m.countAt - 4, m.countAt)} />
        </div>
        {f >= m.bajaIn - 2 ? (
          <div style={{ position: "absolute", left: lerp(1120, 690, walkIn), top: 1300 - 532, width: 300, height: 560, scale: "0.95", transformOrigin: "50% 100%" }}>
            <Baja pose={pose} />
          </div>
        ) : null}
      </div>
    );
  }

  // ---- part 3 ----
  const inC = rampOut(f, m.lawAt - 2, m.lawAt + 12);
  const outC = rampIO(f, m.lawOut, m.lawOut + 14);
  const join = rampIO(f, m.bajaJoin - 2, m.bajaJoin + 18);
  const pose: BajaPose = {
    walk: join > 0 && join < 1 ? 1 : 0,
    t: f,
    search: (1 - ramp(f, m.bajaJoin - 6, m.bajaJoin)) * 0.9,
    ask: 0,
    happy: rampOut(f, m.bajaJoin + 14, m.bajaJoin + 24),
  };
  const split = rampOut(f, m.splitAt, m.splitAt + 14);
  const split2 = rampOut(f, Math.max(m.bhojLine - 6, m.splitAt + 12), m.bhojLine + 8);
  const rel = rampOut(f, m.relAt - 2, m.relAt + 10);
  const relIdx = Math.max(0, Math.min(RELATIVES.length - 1, Math.floor((f - m.relWords) / 16)));
  const relSwap = f >= m.relWords ? ((f - m.relWords) % 16) / 16 : 0;
  // the invitation sits left of centre so the baja player can stand beside it inside the circle
  const cardC = { x: 452, y: 856 };
  const PY = 1104; // first line under the circle
  return (
    <div style={{ position: "absolute", inset: 0, opacity: inC * (1 - outC), translate: `0px ${(1 - inC) * 80 - outC * 60}px` }}>
      <GuestRing cx={540} cy={856} r={208} filled={SEATS} glow={0.5 + 0.5 * Math.sin(f / 9) * join} count={51} showCount={0} />
      <div style={{ position: "absolute", left: cardC.x - 110, top: cardC.y - 70, scale: String(1 + 0.05 * Math.sin(Math.PI * ramp(f, m.splitAt, m.splitAt + 10))) }}>
        <InviteCard w={220} h={140} q={1} big={1} label={0} />
      </div>
      {/* baja player: outside on the right, then into the circle */}
      <div
        style={{
          position: "absolute",
          left: lerp(840, 652, join) - 150,
          top: lerp(1056, 1010, join) - 556,
          width: 300,
          height: 560,
          scale: "0.62",
          transformOrigin: "50% 100%",
        }}
      >
        <Baja pose={pose} />
      </div>
      {/* the two lines split off the card: जन्ती comes out of the card, then भोज slides out from under it */}
      {split2 > 0 ? (
        <Pill y={PY + 86} a={split2} chip="भोज" chipColor={colors.ink700} from={{ x: 540, y: PY }} grow={false}>
          साथीभाइ र छिमेकी <span style={{ color: colors.hl }}>५१</span> सम्म
        </Pill>
      ) : null}
      {split > 0 ? (
        <Pill y={PY} a={split} chip="जन्ती" chipColor={colors.red} from={cardC}>
          बाजासहित <span style={{ color: colors.hl }}>५१</span> सम्म
        </Pill>
      ) : null}
      {rel > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 160,
            top: PY + 172,
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontFamily: fonts.sans,
            fontSize: 34,
            fontWeight: 600,
            color: "#fff",
            opacity: rel,
            translate: `0px ${(1 - rel) * -20}px`,
          }}
        >
          <span style={{ color: colors.muted, fontSize: 40 }}>└</span>
          <span>नजिकका नातेदार</span>
          {f >= m.relWords ? (
            <span
              style={{
                display: "inline-block",
                minWidth: 110,
                textAlign: "center",
                backgroundColor: colors.marigold,
                color: colors.ink,
                borderRadius: 26,
                padding: "2px 18px 6px",
                fontWeight: 700,
                scale: String(relIdx < RELATIVES.length - 1 ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, relSwap * 3)) : 1),
              }}
            >
              {RELATIVES[relIdx]}
            </span>
          ) : null}
          <span style={{ color: colors.muted }}>· ५१ मा गनिँदैनन्</span>
        </div>
      ) : null}
    </div>
  );
};
