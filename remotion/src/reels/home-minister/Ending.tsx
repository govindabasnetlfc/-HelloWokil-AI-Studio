import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease, ramp, rand } from "../traffic-jam/theme";
import map from "./districts.json";
import { Chip, F, P, Pop, Rise, Src } from "./kit";
import { Bust, GenZCrowd } from "./Props";
import { Hospital } from "./System";
import { at } from "./timing";

// S11 "जनता साथमा छन्, सरकार झन्डै दुई तिहाइको छ। अब system नै यस्तो बनाऔँ, कि मन्त्री आउँदा मात्र होइन,
// आम जनता जाँदा पनि अस्पताल सफा होस्।": the crowd at dawn, a symbolic House seat chart that stops just
// short of the two-thirds line (रातोपाटी, ९ डिसेम्बर: "दुई तिहाइ नजिक"), then the clean hospital where an
// ordinary family walks in.
export const togetherCues = () => ({
  janata: at("जनता साथमा"),
  sarkar: at("सरकार झन्डै"),
  tihai: at("दुई तिहाइको"),
  ab: at("अब system नै"),
  banau: at("बनाऔँ,"),
  mantri: at("मन्त्री आउँदा"),
  aam: at("आम जनता"),
  aspatal: at("अस्पताल सफा होस्"),
  end: at("अनि हामी जनताले"),
});

// 275 seats in 7 arcs; `fill` share lit in red from the left; the two-thirds line marked.
const House: React.FC<{ fill: number }> = ({ fill }) => {
  const seats: { x: number; y: number; a: number }[] = [];
  const rings = 7;
  let total = 0;
  const per: number[] = [];
  for (let r = 0; r < rings; r++) {
    const rad = 200 + r * 46;
    per.push(Math.round((Math.PI * rad) / 46));
    total += per[r];
  }
  for (let r = 0; r < rings; r++) {
    const rad = 200 + r * 46;
    const n = Math.round((per[r] * 275) / total);
    for (let i = 0; i < n; i++) {
      const a = Math.PI - (i / (n - 1)) * Math.PI;
      seats.push({ x: Math.cos(a) * rad, y: -Math.sin(a) * rad, a });
    }
  }
  seats.sort((p, q) => q.a - p.a);
  const lit = Math.round(seats.length * fill);
  const twoThirdsA = Math.PI - (2 / 3) * Math.PI;
  return (
    <svg width={900} height={520} viewBox="-450 -500 900 520">
      {seats.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={15} fill={i < lit ? P.red : "rgba(255,255,255,.18)"} />
      ))}
      <line x1={0} y1={0} x2={Math.cos(twoThirdsA) * 520} y2={-Math.sin(twoThirdsA) * 520} stroke={P.yellow} strokeWidth={5} strokeDasharray="14 10" />
      <text x={Math.cos(twoThirdsA) * 520 + 10} y={-Math.sin(twoThirdsA) * 520 - 6} fontFamily={F.dev} fontWeight={800} fontSize={30} fill={P.yellow}>
        दुई तिहाइ
      </text>
    </svg>
  );
};

export const Together: React.FC = () => {
  const f = useCurrentFrame();
  const c = togetherCues();
  const toH = ramp(f, c.ab - 8, c.ab + 6, ease.inOut);
  return (
    <AbsoluteFill style={{ background: P.night }}>
      {/* the people at dawn + the near-two-thirds House */}
      {toH < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - toH }}>
          <AbsoluteFill style={{ transform: "scale(1.09)", transformOrigin: "50% 70%" }}>
            <GenZCrowd t={f - c.janata + 200} dawn={1} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,15,.55) 0%, rgba(4,7,15,.25) 45%, rgba(4,7,15,.2) 70%, rgba(4,7,15,.5) 100%)" }} />
          <div style={{ position: "absolute", left: 40, right: 40, top: 210, textAlign: "center", textShadow: "0 6px 30px rgba(0,0,0,.7)" }}>
            <Rise at={c.janata} dur={12}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 104, color: "#fffdf8" }}>जनता साथमा छन्,</div>
            </Rise>
          </div>
          <div style={{ position: "absolute", left: 90, top: 400, opacity: ramp(f, c.sarkar - 4, c.sarkar + 8) }}>
            <div style={{ padding: "26px 0 10px", borderRadius: 30, background: "rgba(6,11,24,.62)", backdropFilter: "blur(14px)", border: "1.5px solid rgba(255,255,255,.16)" }}>
              <House fill={0.655 * ramp(f, c.sarkar, c.tihai + 10, ease.out)} />
              <div style={{ textAlign: "center", marginTop: -40, paddingBottom: 18 }}>
                <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 58, color: "#fff" }}>सरकार </span>
                <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 58, color: P.yellow }}>झन्डै दुई तिहाइको</span>
              </div>
            </div>
            <div style={{ marginTop: 14, textAlign: "center" }}>
              <Src>प्रतिनिधि सभामा "दुई तिहाइ नजिक बहुमत" · रातोपाटी, ९ डिसेम्बर २०२६ · प्रतीकात्मक चित्र</Src>
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
      {/* the system: a clean hospital for everyone */}
      {toH > 0 ? (
        <AbsoluteFill style={{ opacity: toH }}>
          <div style={{ position: "absolute", left: 0, top: 300 }}>
            <Hospital clean={1} t={f - c.ab + 60} />
          </div>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,15,.85) 0%, rgba(4,7,15,.2) 22%, rgba(4,7,15,0) 60%, rgba(4,7,15,.5) 100%)" }} />
          <div style={{ position: "absolute", left: 40, right: 40, top: 160, textAlign: "center" }}>
            <Rise at={c.ab} dur={12}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 70, color: "#fff" }}>
                अब <span style={{ fontFamily: F.en, color: P.greenHi }}>system</span> नै यस्तो बनाऔँ,
              </div>
            </Rise>
          </div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 1460, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <Pop at={c.mantri}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 26px 14px", borderRadius: 22, background: "rgba(255,253,248,.95)" }}>
                <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 44, color: P.sub, textDecoration: "line-through", textDecorationColor: P.red, textDecorationThickness: 5 }}>मन्त्री आउँदा मात्र</span>
                <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 44, color: P.red }}>होइन</span>
              </div>
            </Pop>
            <Pop at={c.aam}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 26px 14px", borderRadius: 22, background: P.green, boxShadow: "0 20px 50px -12px rgba(31,157,97,.7)" }}>
                <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: "#fff" }}>आम जनता जाँदा पनि अस्पताल सफा</span>
                <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 52, color: "#fff" }}>✓</span>
              </div>
            </Pop>
          </div>
          <div style={{ position: "absolute", right: 46, top: 1120, fontFamily: F.dev, fontWeight: 600, fontSize: 21, color: "rgba(14,26,51,.6)" }}>चित्रण</div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// S12 "अनि हामी जनताले पनि आफ्नो काम इमानदारीसाथ गरौँ। देश बालेन र सुधनको मात्र होइन, हामी सबैको हो।
// अरूलाई दोष मात्र नदिऔँ, देश बनाउन आफू पनि १००% दिऔँ।": six fictional citizens at work, Nepal lighting up
// district by district, "दोष" struck out, and the 100% that was struck earlier now filled to the end.
export const citizensCues = () => ({
  ani: at("अनि हामी जनताले"),
  aafno: at("आफ्नो काम"),
  imandari: at("इमानदारीसाथ"),
  desh: at("देश बालेन"),
  balen: at("बालेन र"),
  hami: at("हामी सबैको"),
  arulai: at("अरूलाई"),
  dosh: at("दोष"),
  nadiau: at("नदिऔँ,"),
  desh2: at("देश बनाउन"),
  aafu: at("आफू पनि"),
  pct: at("१००%", 2),
  diau: at("दिऔँ।"),
});

const JOBS: { label: string; shirt: string; skin: string; hair: "short" | "long" | "grey"; prop: string }[] = [
  { label: "शिक्षक", shirt: "#34508a", skin: "#b77b55", hair: "short", prop: "book" },
  { label: "किसान", shirt: "#5d6b2f", skin: "#9a6040", hair: "grey", prop: "paddy" },
  { label: "नर्स", shirt: "#e9eef2", skin: "#c98d64", hair: "long", prop: "cross" },
  { label: "सफाइकर्मी", shirt: "#2a8c7a", skin: "#a86d4b", hair: "short", prop: "broom" },
  { label: "विद्यार्थी", shirt: "#8b2f3c", skin: "#c98d64", hair: "long", prop: "bag" },
  { label: "व्यापारी", shirt: "#c08a2e", skin: "#8d5637", hair: "short", prop: "scale" },
];

const Prop: React.FC<{ kind: string }> = ({ kind }) => {
  const st = { fill: "none", stroke: "#fff", strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={64} height={64} viewBox="0 0 64 64">
      {kind === "book" ? <g {...st}><path d="M 8 14 L 30 18 L 30 54 L 8 50 Z M 56 14 L 34 18 L 34 54 L 56 50 Z" /></g> : null}
      {kind === "paddy" ? <g {...st}><path d="M 32 58 L 32 20 M 32 30 C 22 26 18 16 20 8 M 32 26 C 42 22 46 12 44 6 M 32 42 C 22 38 16 30 16 22 M 32 40 C 42 36 48 28 48 20" /></g> : null}
      {kind === "cross" ? <g fill="#E3141F"><rect x={26} y={10} width={12} height={44} rx={2} /><rect x={10} y={26} width={44} height={12} rx={2} /></g> : null}
      {kind === "broom" ? <g {...st}><path d="M 46 6 L 28 38 M 18 34 L 38 44 L 30 58 L 8 50 Z" /></g> : null}
      {kind === "bag" ? <g {...st}><rect x={14} y={18} width={36} height={40} rx={8} /><path d="M 24 18 C 24 6 40 6 40 18" /></g> : null}
      {kind === "scale" ? <g {...st}><path d="M 32 8 L 32 56 M 12 16 L 52 16 M 12 16 L 4 36 C 8 42 16 42 20 36 Z M 52 16 L 44 36 C 48 42 56 42 60 36 Z M 22 56 L 42 56" /></g> : null}
    </svg>
  );
};

type D = { d: string; c: [number, number] };
const DIST = (map as unknown as { districts: Record<string, D> }).districts;
const MH = (map as unknown as { h: number }).h;
const WARM = ["#E3141F", "#e8743b", "#f2b134", "#1f9d61", "#2a64d6", "#b3121c", "#ffb03a"];

export const Citizens: React.FC = () => {
  const f = useCurrentFrame();
  const c = citizensCues();
  const toMap = ramp(f, c.desh - 8, c.desh + 6, ease.inOut);
  const toDosh = ramp(f, c.arulai - 8, c.arulai + 4, ease.inOut);
  const toPct = ramp(f, c.desh2 - 8, c.desh2 + 4, ease.inOut);
  const strike = ramp(f, c.nadiau - 2, c.nadiau + 8, ease.out);
  const bar = ramp(f, c.aafu, c.pct + 14, ease.inOut);
  const cx = DIST.Kathmandu.c[0];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(80% 55% at 50% 40%, #1d2c55 0%, #07091a 80%)" }}>
      {/* C1: citizens at work */}
      {toMap < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - toMap }}>
          <div style={{ position: "absolute", left: 40, right: 40, top: 180, textAlign: "center" }}>
            <Rise at={c.ani} dur={12}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 78, color: "#fff" }}>हामी जनताले पनि</div>
            </Rise>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 330, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
            {JOBS.map((j, i) => {
              const p = ramp(f, c.ani + 4 + i * 4, c.ani + 16 + i * 4, ease.out);
              return (
                <div key={j.label} style={{ height: 380, borderRadius: 28, background: "rgba(255,255,255,.08)", border: "1.5px solid rgba(255,255,255,.16)", overflow: "hidden", position: "relative", opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
                  <svg width={300} height={300} viewBox="-150 -20 300 400" style={{ position: "absolute", left: 0, top: 10 }}>
                    <Bust x={0} s={0.95} shirt={j.shirt} skin={j.skin} hair={j.hair} />
                  </svg>
                  <div style={{ position: "absolute", right: 14, top: 14, width: 76, height: 76, borderRadius: 20, background: "rgba(6,11,24,.55)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Prop kind={j.prop} />
                  </div>
                  <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 38, color: "#fff" }}>{j.label}</div>
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center" }}>
            <Pop at={c.imandari}>
              <Chip tone="green" size={52}>आफ्नो काम इमानदारीसाथ ✓</Chip>
            </Pop>
          </div>
          <div style={{ position: "absolute", right: 46, top: 1110, fontFamily: F.dev, fontWeight: 600, fontSize: 21, color: "rgba(255,255,255,.6)" }}>चित्रण</div>
        </AbsoluteFill>
      ) : null}

      {/* C2: Nepal lights up — "हामी सबैको हो" */}
      {toMap > 0 && toDosh < 1 ? (
        <AbsoluteFill style={{ opacity: toMap * (1 - toDosh) }}>
          <div style={{ position: "absolute", left: 40, top: 420 }}>
            <svg width={1000} height={MH} viewBox={`0 0 1000 ${MH}`}>
              {Object.entries(DIST).map(([k, v], i) => {
                const d = Math.abs(v.c[0] - cx) / 1000;
                const on = ramp(f, c.hami - 10 + d * 40, c.hami + d * 40 + 6, ease.out);
                return <path key={k} d={v.d} fill={on > 0 ? WARM[Math.floor(rand(i * 3.7) * WARM.length)] : "#1c2b52"} opacity={0.35 + 0.65 * on} stroke="rgba(255,255,255,.35)" strokeWidth={1.2} />;
              })}
            </svg>
          </div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 220, textAlign: "center" }}>
            <Rise at={c.desh} dur={12}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 66, color: "#fff" }}>देश बालेन र सुधनको मात्र होइन,</div>
            </Rise>
          </div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 1080, textAlign: "center" }}>
            <Rise at={c.hami} dur={12}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 120, color: P.yellow, textShadow: "0 10px 40px rgba(0,0,0,.6)" }}>हामी सबैको हो।</div>
            </Rise>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* C3: "अरूलाई दोष मात्र नदिऔँ," */}
      {toDosh > 0 && toPct < 1 ? (
        <AbsoluteFill style={{ opacity: toDosh * (1 - toPct), justifyContent: "center", alignItems: "center" }}>
          <div style={{ marginTop: -120, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <Rise at={c.arulai} dur={10}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 80, color: "#fff" }}>अरूलाई</div>
            </Rise>
            <div style={{ position: "relative" }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 230, lineHeight: 1.1, color: "#ffb4ae", opacity: ramp(f, c.dosh - 2, c.dosh + 6) }}>दोष</div>
              <div style={{ position: "absolute", left: -30, right: -30, top: "52%", height: 24, borderRadius: 12, background: P.red, boxShadow: `0 0 30px ${P.red}`, transform: `rotate(-8deg) scaleX(${strike})`, transformOrigin: "0 50%" }} />
            </div>
            <Rise at={c.nadiau - 4} dur={10}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 80, color: "#fff" }}>मात्र नदिऔँ,</div>
            </Rise>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* C4: "देश बनाउन आफू पनि १००% दिऔँ।" — the 100% filled */}
      {toPct > 0 ? (
        <AbsoluteFill style={{ opacity: toPct, background: "radial-gradient(70% 50% at 50% 45%, rgba(255,190,110,.22), rgba(0,0,0,0) 70%)" }}>
          <div style={{ position: "absolute", left: 60, right: 60, top: 420, textAlign: "center" }}>
            <Rise at={c.desh2} dur={12}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 80, color: "#fff" }}>देश बनाउन</div>
            </Rise>
            <Rise at={c.aafu} dur={12}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 96, color: P.yellow }}>आफू पनि</div>
            </Rise>
          </div>
          <div style={{ position: "absolute", left: 90, right: 90, top: 760 }}>
            <div style={{ height: 110, borderRadius: 55, background: "rgba(255,255,255,.12)", border: "2px solid rgba(255,255,255,.25)", overflow: "hidden" }}>
              <div style={{ width: `${100 * bar}%`, height: "100%", borderRadius: 55, background: `linear-gradient(90deg, ${P.green}, ${P.greenHi})`, boxShadow: `0 0 ${40 * bar}px rgba(65,217,141,.7)` }} />
            </div>
            <div style={{ marginTop: 30, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 230, lineHeight: 1, color: "#fff", textShadow: `0 0 ${50 * bar}px rgba(65,217,141,.6)` }}>
              {String(Math.round(100 * bar)).replace(/[0-9]/g, (d) => "०१२३४५६७८९"[Number(d)])}%
            </div>
            <Rise at={c.diau} dur={12}>
              <div style={{ marginTop: 20, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 92, color: P.greenHi }}>दिऔँ।</div>
            </Rise>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
