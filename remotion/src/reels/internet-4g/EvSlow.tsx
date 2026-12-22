import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { L, useShake } from "./kit";
import { at, scenes } from "./timing";
import { Chip, Ico, Sparks, T, sp } from "./EvParts";

// S14 "तर Data Slow हुँदैमा Automatically क्षतिपूर्ति पाइहालिन्छ भन्ने चाहिँ होइन।" A poster in two colours:
// slow data = nothing happens by itself; network down = the customer can claim (विनियम ११(३), which is
// about a pack that could not be used because the operator's network was down, and only on a claim).
export const slowCues = () => ({
  from: scenes().slow,
  tara: at("तर Data Slow"),
  data: at("Data Slow"),
  slow: at("Slow हुँदैमा"),
  auto: at("Automatically"),
  kshati: at("क्षतिपूर्ति पाइहालिन्छ"),
  paai: at("पाइहालिन्छ"),
  chahi: at("चाहिँ होइन"),
  hoina: at("चाहिँ होइन") + 5,
  to: scenes().proof,
});

// diagonal stripes sliding sideways without a seam (130.2 px = one horizontal period)
const Stripes: React.FC<{ c: string; x: number }> = ({ c, x }) => (
  <div style={{ position: "absolute", left: -300, right: -300, top: 0, height: 1980, transform: `translateX(${x % 130.2}px)`, backgroundImage: `repeating-linear-gradient(115deg, ${c} 0 46px, transparent 46px 118px)` }} />
);

export const Slow: React.FC = () => {
  const f = useCurrentFrame();
  const c = slowCues();
  const inn = ramp(f, c.from - 3, c.from + 6, ease.out);
  const split = ramp(f, c.auto - 8, c.auto + 6, ease.inOut); // the mint half rises, yellow takes the top
  const seamY = interpolate(split, [0, 1], [1920, 940]);
  const load = interpolate(f, [c.from, c.to], [0.06, 0.2], clamp) + 0.008 * Math.sin(f / 2);
  const on = ramp(f, c.auto + 4, c.auto + 9, ease.inOut) * (1 - ramp(f, c.hoina, c.hoina + 4, ease.inOut));
  const no = f >= c.hoina;
  const sh = useShake([c.hoina], 20, 10);
  const lift = split * 1;
  const bounce = no ? Math.sin((f - c.hoina) * 1.5) * 10 * Math.exp(-(f - c.hoina) / 4) : 0;
  const tick = sp(f, c.kshati, { damping: 10, stiffness: 220 });
  const out = ramp(f, c.to - 8, c.to - 1, ease.inOut);
  // the whole poster shrinks into the screen of the phone that opens the next scene
  const pw = 1080 + (459 - 1080) * out;
  const ph = 1920 + (930 - 1920) * out;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #0a1a38 0%, ${L.navy} 45%, #050b1b 100%)` }}>
    <div style={{ position: "absolute", left: 540 - pw / 2, top: 960 + 20 * out - ph / 2, width: pw, height: ph, borderRadius: 48 * out, overflow: "hidden", boxShadow: out > 0 ? `0 0 0 ${17 * out}px #04070f, 0 0 0 ${22 * out}px #39496f` : undefined }}>
    <AbsoluteFill style={{ left: (pw - 1080) / 2, top: (ph - 1920) / 2, width: 1080, height: 1920, transform: `scale(${Math.max(pw / 1080, ph / 1920)})`, background: "#0a2233", overflow: "hidden" }}>
      {/* ---------- yellow: slow ---------- */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: seamY + 60, background: L.yellow, clipPath: `polygon(0 0, 100% 0, 100% ${seamY - 34}px, 0 ${seamY + 34}px)`, transform: `translateX(${(1 - inn) * 1080}px)` }}>
        <Stripes c="rgba(255,255,255,.22)" x={f * 0.7} />
        <div style={{ position: "absolute", inset: 0, transform: `translate(${sh.x}px, ${sh.y + (1 - lift) * 420}px) scale(${1.06 - 0.06 * lift})`, transformOrigin: "50% 20%" }}>
          <T t="तर…" at={c.tara} x={60} w={600} y={240} size={250} color={L.ink} shadow={false} align="left" out={c.data - 4} />
          <T t="DATA" at={c.data} x={60} w={500} y={218} size={176} color={L.ink} shadow={false} align="left" mode="left" />
          {/* "SLOW" arrives letter by letter, late */}
          {["S", "L", "O", "W"].map((ch, i) => (
            <T key={ch} t={ch} at={c.slow + i * 5} x={[62, 206, 338, 504][i]} w={240} y={384} size={214} color="#c4500c" shadow={false} align="left" mode="right" />
          ))}
          {/* stuck spinner */}
          <svg width={300} height={300} viewBox="0 0 100 100" style={{ position: "absolute", left: 740, top: 300 }}>
            <circle cx={50} cy={50} r={37} fill="none" stroke="rgba(11,26,53,.16)" strokeWidth={13} />
            <circle cx={50} cy={50} r={37} fill="none" stroke={L.ink} strokeWidth={13} strokeLinecap="round" strokeDasharray="60 400" transform={`rotate(${f * 2.4 + 24 * Math.max(0, Math.sin(f / 7))} 50 50)`} />
          </svg>
          <div style={{ position: "absolute", left: 62, top: 634, width: 956, height: 54, borderRadius: 27, background: "rgba(11,26,53,.16)", overflow: "hidden" }}>
            <div style={{ width: `${load * 100}%`, height: "100%", borderRadius: 27, background: "#c4500c" }} />
          </div>
          {/* the automatic switch */}
          {f >= c.auto - 4 ? (
            <div style={{ position: "absolute", left: 62, top: 712, width: 956, height: 156, opacity: ramp(f, c.auto - 4, c.auto + 3), display: "flex", alignItems: "center", gap: 28 }}>
              <div style={{ position: "relative", width: 218, height: 116, borderRadius: 58, flex: "none", background: on > 0.5 ? "#17b886" : "#33415f", boxShadow: "inset 0 8px 20px rgba(0,0,0,.35)", transform: `rotate(${bounce * 0.4}deg)` }}>
                <div style={{ position: "absolute", top: 11, left: 11 + on * 102, width: 94, height: 94, borderRadius: "50%", background: "#fff", boxShadow: "0 8px 20px rgba(0,0,0,.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Ico k={on > 0.5 ? "check" : "x"} s={56} c={on > 0.5 ? "#17b886" : L.red} />
                </div>
              </div>
              <div style={{ position: "relative", fontFamily: F.dev, fontWeight: 800, fontSize: no ? 84 : 98, lineHeight: 1.1, color: L.ink, whiteSpace: "nowrap" }}>
                स्वतः क्षतिपूर्ति
                {no ? null : <span style={{ opacity: ramp(f, c.paai, c.paai + 5) }}>?</span>}
              </div>
              {no ? <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 138, lineHeight: 1.05, color: "#cf1525", whiteSpace: "nowrap", transform: `scale(${1.6 - 0.6 * sp(f, c.hoina, { damping: 11, stiffness: 280 })})`, transformOrigin: "0% 50%" }}>हुँदैन</div> : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* ---------- mint: down ---------- */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1920, clipPath: `polygon(0 ${seamY + 40}px, 100% ${seamY - 28}px, 100% 100%, 0 100%)`, background: "linear-gradient(180deg, #0b5a4a 0%, #0b3b45 40%, #08182c 100%)" }}>
        <Stripes c="rgba(55,233,176,.09)" x={-f * 1.8} />
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${seamY - 940}px)` }}>
          <T t="NETWORK DOWN" at={c.auto - 2} y={1016} x={62} w={960} size={116} align="left" mode="left" />
          {/* signal bars falling to zero */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {[0, 1, 2, 3].map((i) => {
              const p = 1 - ramp(f, c.auto + 6 + (3 - i) * 4, c.auto + 12 + (3 - i) * 4);
              const h = 52 + i * 40;
              return (
                <g key={i}>
                  <rect x={70 + i * 52} y={1358 - h} width={38} height={h} rx={9} fill="rgba(255,255,255,.14)" />
                  <rect x={70 + i * 52} y={1358 - h * p} width={38} height={h * p} rx={9} fill={L.green} />
                </g>
              );
            })}
            <g transform={`translate(174 1270) scale(${sp(f, c.auto + 24, { damping: 11 })})`} stroke={L.red} strokeWidth={26} strokeLinecap="round">
              <path d="M-62 -62 L62 62 M62 -62 L-62 62" fill="none" />
            </g>
            {/* arrow */}
            <path d={`M318 1270 h${96 * ramp(f, c.kshati - 8, c.kshati)}`} stroke="#fff" strokeWidth={14} strokeLinecap="round" />
            <path d="M392 1238 l34 32 l-34 32" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={ramp(f, c.kshati - 3, c.kshati)} />
          </svg>
          <T t={"दाबी गर्न\nसकिन्छ"} at={c.kshati} x={462} w={400} y={1156} size={114} align="left" color={L.green} glow="rgba(55,233,176,.3)" mode="right" style={{ lineHeight: 1.02 }} />
          {f >= c.kshati ? (
            <div style={{ position: "absolute", left: 868, top: 1196, width: 150, height: 150, borderRadius: "50%", background: L.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${tick * (1 + 0.04 * Math.sin(f / 4))})`, boxShadow: "0 0 70px rgba(55,233,176,.65)" }}>
              <Ico k="check" s={100} c="#04281c" />
            </div>
          ) : null}
          <Chip t="विनियम ११(३) · Package अवधिमा सेवा नपाएमा" at={c.kshati + 6} y={1440} size={44} tone="white" />
        </div>
      </div>
      {/* seam light */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: split }}>
        <line x1={0} y1={seamY + 36} x2={1080} y2={seamY - 32} stroke="#fff" strokeWidth={10} />
      </svg>
      <Sparks at={c.hoina} x={860} y={800} c={L.red} v={20} n={24} seed={6} />
    </AbsoluteFill>
    </div>
    </AbsoluteFill>
  );
};
