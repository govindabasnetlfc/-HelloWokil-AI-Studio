import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import { Bird } from "../internet-4g/Sets";
import { Sparks, sp } from "../internet-4g/EvParts";
import { L, Note, Pop, useShake } from "./kit";
import { scenes } from "./timing";
import { HotelGuest, Room, after } from "./CitSets";
import { EX, Employee, Girl, HAND, HX, STAND, Wife, blinkAt, exprAt } from "./People";

// S11: the same four days, twice. Left, a family gets time together; right, the bill keeps growing.
export const billCues = () => {
  const a = scenes().bill, w = (p: string) => after(p, a);
  return {
    a,
    day: [w("उता कर्मचारीको"), w("बिदा थपियो"), w("थपियो यता"), w("थपियो यता") + 8], // DAY 1 … 4
    here: w("यता सेवाग्राहीको"), // the divider swings over to him
    rows: [w("सेवाग्राहीको Hotel"), w("सेवाग्राहीको Hotel") + 8, w("सेवाग्राहीको Hotel") + 16, w("Hotel को")], // one receipt line each
    whose: w("Hotel को") - 13, // "बिदा कसैको"
    bill: w("Bill"), // the receipt shoots off the screen + "खर्च अर्कैको!"
    end: scenes().school,
  };
};

const ROWS = ["कोठा भाडा", "खाना", "यातायात", "गुमेको कामको दिन"];

// ---------- left: a day out ----------
const GLAD = { ...HX.happy, mw: 1.34, mcL: -6, mcR: -6, mo: 5.6, bL: 0.85, bR: 0.85, tired: 0 };
const Tree: React.FC<{ x: number; y: number; s: number; f: number; c?: string }> = ({ x, y, s, f, c = "#4c9455" }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(f / 26 + x) * 0.8})`}>
    <path d="M -13 0 C -8 -60 -12 -110 -24 -150 L -8 -150 L 0 -120 L 10 -156 L 24 -150 C 12 -100 10 -60 15 0 Z" fill="#7a5134" />
    {[[-60, -190, 70], [50, -200, 76], [-10, -260, 86], [-80, -240, 52], [78, -262, 50], [0, -180, 66]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill={i % 2 ? c : "#3d8049"} />)}
    {[[-30, -280, 34], [40, -232, 26], [-70, -214, 22]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#8ccb74" opacity={0.6} />)}
  </g>
);
const Park: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const k = f - a, hop = Math.abs(Math.sin(k / 6.2)), ha = Math.sin(f / 9), hb = Math.sin(f / 7);
  const smile = (s: number, gx: number, gy = 0) => ({ ...GLAD, gx, gy, lid: GLAD.lid * blinkAt(f, s, a) });
  const hand: [number, number] = [176 + (118 + 4 * ha) * 1.27, 1180 + (-352 + 6 * hb) * 1.27]; // the hand with the balloon string
  return (
    <g>
      <defs>
        <linearGradient id="pk-s" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#4fa7ee" /><stop offset="0.6" stopColor="#bfe4fb" /><stop offset="1" stopColor="#ffeec4" /></linearGradient>
        <radialGradient id="pk-sun"><stop offset="0" stopColor="#fff6cf" /><stop offset="0.3" stopColor="#ffe28a" stopOpacity={0.75} /><stop offset="1" stopColor="#ffd447" stopOpacity={0} /></radialGradient>
        <linearGradient id="pk-g" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#93c95e" /><stop offset="1" stopColor="#4f9440" /></linearGradient>
        <pattern id="pk-m" width={76} height={48} patternUnits="userSpaceOnUse" patternTransform="skewX(-22)"><rect width={76} height={48} fill="#fff3e0" /><rect width={38} height={24} fill="#ff6b5e" /><rect x={38} y={24} width={38} height={24} fill="#ff6b5e" /><rect x={38} width={38} height={24} fill="#ffb1a6" /><rect y={24} width={38} height={24} fill="#ffb1a6" /></pattern>
      </defs>
      <rect x={-700} y={-100} width={1400} height={1400} fill="url(#pk-s)" />
      <circle cx={-250} cy={420} r={330} fill="url(#pk-sun)" />
      {[[-60, 300, 1], [260, 430, 0.8], [-390, 560, 0.7]].map(([x, y, s], i) => <g key={i} transform={`translate(${x + k * 0.45} ${y}) scale(${s})`} fill="#fff" opacity={0.9}><ellipse rx={104} ry={24} /><ellipse cx={-34} cy={-19} rx={46} ry={27} /><ellipse cx={32} cy={-15} rx={56} ry={25} /></g>)}
      <path d="M -700 930 L -470 800 L -390 850 L -250 740 L -150 826 L -20 760 L 110 846 L 240 770 L 420 868 L 700 820 V 1200 H -700 Z" fill="#f3f8ff" opacity={0.85} />
      <path d="M -700 990 C -400 860 -200 900 0 880 C 240 860 420 900 700 890 V 1300 H -700 Z" fill="#7fb7a0" /><path d="M -700 1060 C -300 950 100 990 700 950 V 1300 H -700 Z" fill="#5fa06a" />
      <Bird f={f} x={-120 + k * 1.6} y={560} s={1.3} /><Bird f={f + 5} x={-190 + k * 1.6} y={604} s={1} />
      <Tree x={-430} y={1190} s={1.35} f={f} /><Tree x={430} y={1180} s={1.25} f={f} c="#5aa35f" />
      <path d="M -700 1170 C -300 1130 300 1130 700 1170 V 2200 H -700 Z" fill="url(#pk-g)" />
      {/* a bunch of balloons on his string */}
      {([[-34, -250, "#ff8a5c", 0], [40, -300, "#ffd447", 1.3], [104, -226, "#37c9b0", 2.4], [36, -196, "#5aa9ff", 3.6]] as const).map(([dx, dy, col, ph], i) => { const bx = hand[0] - 30 + dx + Math.sin(f / 19 + ph) * 12, by = hand[1] + dy + Math.sin(f / 13 + ph) * 9; return (
        <g key={i}><path d={`M ${hand[0]} ${hand[1]} Q ${(hand[0] + bx) / 2 + 12} ${(hand[1] + by) / 2 + 40} ${bx} ${by + 66}`} fill="none" stroke="#fff" strokeWidth={3} opacity={0.9} /><path d={`M ${bx - 8} ${by + 72} L ${bx} ${by + 58} L ${bx + 8} ${by + 72} Z`} fill={col} /><ellipse cx={bx} cy={by} rx={50} ry={61} fill={col} /><ellipse cx={bx + 17} cy={by - 22} rx={11} ry={18} fill="#fff" opacity={0.55} transform={`rotate(24 ${bx + 17} ${by - 22})`} /></g>
      ); })}
      {/* mat, basket, oranges, flask */}
      <path d="M -390 1500 L 330 1500 L 420 1680 L -480 1680 Z" fill="url(#pk-m)" /><path d="M -480 1680 H 420 V 1692 H -480 Z" fill="#c74a40" />
      <ellipse cx={-126} cy={1668} rx={130} ry={16} fill="#17320f" opacity={0.28} /><ellipse cx={176} cy={1664} rx={130} ry={16} fill="#17320f" opacity={0.28} />
      <g transform="translate(-150 1190) scale(1.24)"><Wife id="bw" f={f} e={smile(8, 0.5, 0.35)} pose={{ ...STAND, yaw: 0.2, headYaw: 0.34, head: 5 + Math.sin(k / 9) * 2, spine: 1.5 * Math.sin(k / 12), nod: 5, ikL: [100, -52, -1], foreL: [0.94, 0.94], xL: undefined, handL: { ...HAND.relaxed, side: -1, curl: [0.12, 0.14, 0.2, 0.24] }, handAbsL: -22 }} /></g>
      <g transform="translate(176 1180) scale(1.27)"><Employee id="be" f={f + 9} e={smile(14, 0.1, -0.7)} pose={{ ...STAND, yaw: 0.02, headYaw: 0.18, head: 6 + Math.sin(k / 8) * 2, nod: -5, spine: -1.5 + 1.2 * Math.sin(k / 10), xL: undefined, handL: { view: "back", curl: [0.7, 0.78, 0.85, 0.9], spread: 1, thumb: 18, thumbCurl: 1, side: -1 }, ikL: [118 + 4 * ha, -326 + 6 * hb, 1], foreL: [0.8, 0.86], handAbsL: -178 }} /></g>
      <ellipse cx={14} cy={1652} rx={78 - 26 * hop} ry={11} fill="#17320f" opacity={0.32} />
      <g transform={`translate(14 ${1424 - hop * 64}) scale(1.34) rotate(${Math.sin(k / 6.2) * 3})`}><Girl id="bg" f={f} e={{ ...GLAD, mo: 7, gy: -0.6 }} hairLag={(hop - 0.5) * 8} pose={{ ...STAND, headYaw: 0.12 + 0.12 * Math.sin(k / 9), nod: -7, ikR: [-120 - 10 * hop, -330, -1], ikL: [120 + 10 * hop, -330, 1], handAbsR: 164, handAbsL: -164, xR: { k: "open", splay: 1, curl: 0.12, lag: 8 * (hop - 0.5) }, xL: { k: "open", splay: 1, curl: 0.12, lag: -8 * (hop - 0.5) }, legR: [6 + 8 * hop, -12 * hop, 10 * hop], legL: [-6 - 8 * hop, 12 * hop, -10 * hop], foreLegR: [1 - 0.12 * hop, 1 - 0.1 * hop], foreLegL: [1 - 0.2 * hop, 1 - 0.1 * hop] }} /></g>
      <g transform="translate(-300 1636)"><path d="M -64 -52 C -60 -128 60 -128 64 -52" fill="none" stroke="#8a5a2c" strokeWidth={10} /><path d="M -76 -56 H 76 L 62 22 H -62 Z" fill="#c98b45" /><path d="M -72 -34 H 72 M -68 -12 H 68 M -44 -56 L -36 22 M 0 -56 V 22 M 44 -56 L 36 22" stroke="#8a5a2c" strokeWidth={4} opacity={0.6} />{[-34, 4, 38].map((x) => <circle key={x} cx={x} cy={-62} r={23} fill="#ff9a2e" />)}</g>
      {[[-190, 1650], [-150, 1662]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={23} fill="#ff9a2e" /><path d={`M ${x - 9} ${y - 10} q 8 -8 17 -3`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" /></g>)}
    </g>
  );
};

// A big holiday counter that flips up, day by day.
const DayFlip: React.FC<{ f: number; days: number[] }> = ({ f, days }) => {
  const n = Math.max(1, days.filter((d) => f >= d).length), t = ramp(f, days[n - 1], days[n - 1] + 7, ease.inOut), prev = n - 1;
  const half = (v: number, top: boolean): React.CSSProperties => ({ position: "absolute", left: 0, right: 0, [top ? "top" : "bottom"]: 0, height: "50%", overflow: "hidden", background: top ? "#ffe07a" : L.yellow, borderRadius: top ? "26px 26px 0 0" : "0 0 26px 26px", backfaceVisibility: "hidden", zIndex: v });
  const num = (v: number, top: boolean) => <div style={{ position: "absolute", left: 0, right: 0, [top ? "top" : "bottom"]: 0, height: 224, lineHeight: "224px", textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 208, color: L.ink }}>{v}</div>;
  return (
    <div style={{ width: 290, transform: `scale(${1 + 0.07 * Math.sin(Math.min(1, t) * Math.PI)})` }}>
      <div style={{ textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 56, letterSpacing: 10, paddingLeft: 10, color: "#fff", lineHeight: 1, background: L.navy, borderRadius: "26px 26px 0 0", padding: "14px 0 12px 10px" }}>DAY</div>
      <div style={{ position: "relative", height: 224, marginTop: 6, perspective: 700, filter: "drop-shadow(0 22px 30px rgba(0,0,0,.35))" }}>
        <div style={half(0, true)}>{num(n, true)}</div>
        <div style={half(0, false)}>{num(t < 1 && prev > 0 ? prev : n, false)}</div>
        {t < 1 && prev > 0 && (t < 0.5
          ? <div style={{ ...half(2, true), transformOrigin: "50% 100%", transform: `rotateX(${-t * 180}deg)`, filter: `brightness(${1 - t * 0.7})` }}>{num(prev, true)}</div>
          : <div style={{ ...half(2, false), transformOrigin: "50% 0%", transform: `rotateX(${(1 - t) * 180}deg)`, filter: `brightness(${0.65 + 0.35 * t})` }}>{num(n, false)}</div>)}
        <div style={{ position: "absolute", left: 0, right: 0, top: 110, height: 4, background: "rgba(9,23,47,.28)", zIndex: 3 }} />
      </div>
    </div>
  );
};

// ---------- right: the bill ----------
const Receipt: React.FC<{ f: number; c: ReturnType<typeof billCues> }> = ({ f, c }) => {
  const W = 440, head = 176, rowH = 108;
  const shown = c.rows.reduce((s, r) => s + ramp(f, r - 3, r + 4, ease.out), 0);
  const shoot = ramp(f, c.bill - 1, c.bill + 8, ease.in);
  const H = head + 34 + shown * rowH + shoot * 2300;
  const sway = Math.sin(f / 11) * 1.1 + (f >= c.bill ? Math.sin((f - c.bill) * 1.3) * 1.6 : 0);
  const row = (t: string, y: number, on: number, k: number) => (
    <div key={k} style={{ position: "absolute", left: 30, right: 30, top: y, height: rowH, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "4px dashed #c3ccdb", boxSizing: "border-box", color: L.ink, fontFamily: F.dev, fontWeight: 800 }}>
      <span style={{ fontSize: t.length > 12 ? 36 : 46, whiteSpace: "nowrap" }}>{t}</span>
      <span style={{ fontSize: 40, color: L.red, whiteSpace: "nowrap", opacity: f >= on + 3 ? 1 : 0, transform: `scale(${1.6 - 0.6 * sp(f, on + 3, { damping: 11, stiffness: 260 })})` }}>रु. •••</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, transformOrigin: "50% 0%", transform: `rotate(${sway}deg)`, filter: "drop-shadow(0 30px 40px rgba(0,0,0,.5))" }}>
      <div style={{ position: "relative", width: W, height: H, overflow: "hidden", background: "linear-gradient(90deg,#e9edf4 0%,#ffffff 12%,#ffffff 88%,#dfe5ee 100%)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 66, letterSpacing: 4, lineHeight: 1, color: L.ink }}>HOTEL BILL</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 118, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 40, lineHeight: 1, color: "#52607d" }}>४ दिन</div>
        <div style={{ position: "absolute", left: 30, right: 30, top: head - 6, height: 5, background: L.ink }} />
        {ROWS.map((t, i) => row(t, head + i * rowH, c.rows[i], i))}
        {f >= c.bill - 1 && Array.from({ length: 22 }).map((_, i) => row(ROWS[i % 4], head + (i + 4) * rowH, 0, i + 10))}
      </div>
      {/* the roll the paper comes off */}
      <div style={{ position: "absolute", left: -9, top: H - 20, width: W + 18, height: 46, borderRadius: 23, background: "linear-gradient(180deg,#ffffff 0%,#d9e0ec 45%,#9aa7bf 100%)", boxShadow: "0 16px 26px rgba(0,0,0,.35)" }} />
      <div style={{ position: "absolute", left: W / 2 - 74, top: -30, width: 148, height: 50, borderRadius: 12, background: "linear-gradient(180deg,#59657c,#2c364a)" }} />
    </div>
  );
};

const Head: React.FC<{ t: string; x: number; w: number; bg: string; fg: string; o?: number }> = ({ t, x, w, bg, fg, o = 1 }) => (
  <div style={{ position: "absolute", left: x, width: w, top: 240, display: "flex", justifyContent: "center", opacity: o }}>
    <div style={{ background: bg, color: fg, borderRadius: 999, padding: "9px 28px 13px", fontFamily: F.dev, fontWeight: 800, fontSize: 44, lineHeight: 1.2, whiteSpace: "nowrap", boxShadow: "0 12px 34px rgba(0,0,0,.35)" }}>{t}</div>
  </div>
);

export const Bill: React.FC = () => {
  const f = useCurrentFrame();
  const c = billCues();
  const turn = ramp(f, c.here - 5, c.here + 11, ease.inOut);
  const D = 736 - 396 * turn - 34 * ramp(f, c.here + 11, c.end, (t) => t) + 24 * ramp(f, c.a - 7, c.here - 5, (t) => t); // divider
  const out = 1 - ramp(f, c.whose - 5, c.whose + 2);
  const shake = useShake([c.bill], 16, 12);
  const zl = 1.0 + 0.05 * ramp(f, c.a - 7, c.end, (t) => t), zr = 1.0 + 0.07 * ramp(f, c.here - 10, c.end, (t) => t);
  const n = Math.min(4, 1 + c.rows.filter((r) => f >= r).length), dayT = c.rows[Math.max(0, n - 2)];
  const day = 0.52 + 0.3 * Math.cos(((f - c.here) / 11) * Math.PI);
  const e = exprAt(f, [[0, { ...EX.sigh, gx: -0.4 }], [c.rows[0], { ...HX.worry, gx: -0.9, gy: 0.1 }, 7], [c.bill - 1, { ...EX.startle, gx: -0.6, gy: 0.5 }, 4]]);
  const line2 = f >= c.whose + 10;
  return (
    <AbsoluteFill style={{ background: L.night, overflow: "hidden", transform: `translate(${shake.x}px,${shake.y}px) scale(${1 + 0.03 * ramp(f, c.whose, c.bill)})` }}>
      {/* left pane */}
      <div style={{ position: "absolute", left: 0, top: 0, width: D, height: 1920, overflow: "hidden" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <g transform={`translate(${D / 2} 960) scale(${zl}) translate(${-20 * (1 - turn) - 20 * turn} -960)`}><Park f={f} a={c.a} /></g>
        </svg>
        <div style={{ position: "absolute", left: D / 2 - 145 - (D - 340) * 0.22 * (1 - turn), top: 326, opacity: out }}><DayFlip f={f} days={c.day} /></div>
      </div>
      {/* right pane */}
      <div style={{ position: "absolute", left: D, top: 0, width: 1080 - D, height: 1920, overflow: "hidden" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <g transform={`translate(${(1080 - D) / 2 + 262 * turn} 900) scale(${1.04 * zr}) translate(-540 -880)`}>
            <Room id="br" cal={false} f={f} day={Math.max(0, Math.min(1, day))} n={n} k={n > 1 ? ramp(f, dayT, dayT + 6, ease.in) : 1}>
              <HotelGuest id="bv" f={f} e={{ ...e, lid: e.lid * blinkAt(f, 17, c.a) }} tired={1 - 0.6 * ramp(f, c.rows[0], c.rows[1])} headYaw={-0.72 * ramp(f, c.rows[0] - 6, c.rows[0] + 6, ease.inOut)} rim="#a9cdff" />
            </Room>
          </g>
          <rect width={1080} height={1920} fill="#0a1436" opacity={0.1} />
        </svg>
      </div>
      <Head t="कर्मचारीको बिदा" x={0} w={D} bg="rgba(255,255,255,.95)" fg={L.ink} o={out} />
      <Head t="सेवाग्राहीको खर्च" x={D} w={1080 - D} bg={L.navy} fg="#fff" o={out * ramp(f, c.here, c.here + 9)} />
      {turn > 0.02 && <div style={{ position: "absolute", left: D + 26 + (1 - turn) * 700, top: 372 + 250 * (1 - out) }}><Receipt f={f} c={c} /></div>}
      {/* divider */}
      <div style={{ position: "absolute", left: D - 5, top: -40, width: 10, height: 2000, background: "#fff", boxShadow: "0 0 30px rgba(0,0,0,.6)" }} />
      <Pop text="बिदा बढ्दै छ।" at={c.day[3] - 2} out={c.whose - 5} size={54} color="#fff" style={{ position: "absolute", left: D / 2 - 200 - (D - 340) * 0.22 * (1 - turn), width: 400, top: 646, WebkitTextStroke: "11px #09172F", paintOrder: "stroke" }} />
      <Sparks at={c.bill} x={620} y={1500} n={26} c={L.yellow} v={30} life={16} />
      {f >= c.whose - 4 && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,11,24,.94) 0%, rgba(5,11,24,.8) 26%, rgba(5,11,24,0) 40%)", opacity: ramp(f, c.whose - 4, c.whose + 3) }} />}
      <Pop text="बिदा कसैको" at={c.whose - 1} size={122} color="#fff" style={{ position: "absolute", left: 30, right: 30, top: 238 }} />
      <Pop text="खर्च अर्कैको!" at={c.whose + 9} size={146} color={L.yellow} glow={line2 ? "rgba(255,212,71,.35)" : undefined} style={{ position: "absolute", left: 20, right: 20, top: 368 }} />
      <Note at={c.a} style={{ left: 48, top: 140, fontSize: 32, padding: "6px 20px 9px" }}>उदाहरण</Note>
    </AbsoluteFill>
  );
};
