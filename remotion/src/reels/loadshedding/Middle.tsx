import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { CitizenFront, EX } from "../silicon-valley/kit";
import { Crop, L, Mark, Motes, Note, Pane, Pop, Zap } from "./kit";
import { at, scenes } from "./timing";

const NightBg: React.FC<{ tint?: string }> = ({ tint = "rgba(57,216,255,.10)" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(80% 50% at 50% 40%, ${tint}, rgba(0,0,0,0) 70%), linear-gradient(180deg, #050b1a 0%, #0a1530 55%, #040914 100%)` }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(166,241,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(166,241,255,.045) 1px, transparent 1px)", backgroundSize: "72px 72px" }} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- S03 seven days
// "हाम्रोतिर त गएको सात दिनमा बत्ती नगएको दिन सम्झिनै गाह्रो छ।" A week calendar for the narrator's
// own neighbourhood (labelled so: not national data). Each day's evening bulb switches off on
// "सात दिनमा बत्ती"; a magnifier searches for a day without an outage and finds none.
export const weekCues = () => ({
  from: scenes().week,
  hamro: at("हाम्रोतिर"),
  saat: at("सात"),
  batti: at("बत्ती नगएको"),
  nagaeko: at("नगएको"),
  samjhi: at("सम्झिनै"),
  garo: at("गाह्रो"),
  to: scenes().demand,
});
const DAYS = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];

export const Bulb: React.FC<{ on: number; size?: number }> = ({ on, size = 70 }) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 70 92">
    {on > 0 ? <circle cx={35} cy={32} r={34} fill={L.yellow} opacity={0.35 * on} filter="blur(6px)" /> : null}
    <path d="M 35 4 C 18 4 8 16 8 30 C 8 42 16 48 22 56 L 48 56 C 54 48 62 42 62 30 C 62 16 52 4 35 4 Z" fill={on > 0.5 ? "#fff3c4" : "#2a3350"} stroke={on > 0.5 ? L.yellow : "#46506e"} strokeWidth={3} />
    <path d="M 27 56 L 27 38 L 35 46 L 43 38 L 43 56" fill="none" stroke={on > 0.5 ? "#d89a1a" : "#5a6582"} strokeWidth={2.5} />
    <rect x={23} y={58} width={24} height={8} rx={2} fill="#8a93a8" />
    <rect x={24} y={67} width={22} height={7} rx={2} fill="#6b748a" />
    <rect x={28} y={75} width={14} height={6} rx={3} fill="#4b5368" />
  </svg>
);

export const Week: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = weekCues();
  const card = spring({ frame: f - c.from, fps, config: { damping: 16, stiffness: 160 } });
  const offAt = (i: number) => c.saat + 3 + i * 4;
  // magnifier sweeps across the tiles on "नगएको दिन"
  const sweep = interpolate(f, [c.nagaeko - 2, c.samjhi + 2], [0, 6], { ...clamp, easing: ease.inOut });
  const magOn = f >= c.nagaeko - 4 && f < c.garo + 10;
  const drift = Math.sin(f / 30) * 6;
  return (
    <AbsoluteFill>
      <NightBg />
      <Motes n={20} color="rgba(166,241,255,.5)" seed={9} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center" }}>
        {f < c.saat + 4 ? <Pop text="हाम्रोतिर त…" at={c.hamro} out={c.saat - 2} size={110} color="#fff" /> : null}
        {f >= c.saat ? <Pop text="७ दिन" at={c.saat} size={190} color={L.yellow} glow="rgba(255,207,74,.45)" /> : null}
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 640 + drift, opacity: card, transform: `translateY(${(1 - card) * 80}px)` }}>
        <Pane style={{ position: "relative", padding: "26px 24px 30px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 40, color: "#fff" }}>हाम्रो टोल · पछिल्लो ७ दिन</div>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 26, color: L.cyanHi }}>साँझको बत्ती</div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            {DAYS.map((d, i) => {
              const off = f >= offAt(i);
              const k = f - offAt(i);
              const on = !off ? 1 : k < 5 ? [0.3, 0.9, 0.1, 0.5, 0][k] : 0;
              const hit = sweep > i - 0.5 && sweep < i + 0.5 && magOn;
              return (
                <div key={d} style={{ flex: 1, height: 360, borderRadius: 20, background: on > 0.5 ? "rgba(255,207,74,.12)" : "rgba(4,9,20,.6)", border: `1.5px solid ${hit ? L.cyan : on > 0.5 ? "rgba(255,207,74,.5)" : "rgba(255,255,255,.12)"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "16px 0 14px", boxShadow: hit ? `0 0 30px -6px ${L.cyan}` : "none" }}>
                  <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 32, color: "#fff" }}>{d}</div>
                  <Bulb on={on} size={92} />
                  <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 26, color: off ? L.red : L.yellow, opacity: off ? ramp(f, offAt(i) + 3, offAt(i) + 9) : 0.6 }}>{off ? "गयो" : "…"}</div>
                </div>
              );
            })}
          </div>
          {/* magnifier */}
          {magOn ? (
            <svg width={150} height={150} viewBox="0 0 150 150" style={{ position: "absolute", left: 24 + sweep * ((1000 - 48) / 7) + 6, top: 190, opacity: ramp(f, c.nagaeko - 4, c.nagaeko + 2) * (1 - ramp(f, c.garo + 4, c.garo + 10)) }}>
              <circle cx={62} cy={62} r={44} fill="rgba(166,241,255,.12)" stroke="#fff" strokeWidth={8} />
              <path d="M 94 94 L 136 136" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
            </svg>
          ) : null}
        </Pane>
        <div style={{ marginTop: 14, fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: L.dim, textAlign: "center" }}>प्रस्तोताको आफ्नै टोलको अनुभव · राष्ट्रिय तथ्यांक होइन</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1290, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <Pop text="बत्ती नगएको दिन?" at={c.nagaeko} size={92} color="#fff" />
        <Pop text="हरेक साँझ उही समस्या?" at={c.samjhi + 4} size={84} color={L.yellow} glow="rgba(255,207,74,.35)" />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S04 demand
// "अनि एउटा कारण के रे? जाडो बढ्यो, मान्छेले Heater बाल्न थाले, बिजुलीको Demand बढ्यो।"
// A glowing flowchart: thermometer → heater coil → houses on one line → rising load graph and a
// transformer meter. Below, the real Bizmandu report (17 Dec 2026) with "६९३ मेगावाट" marked.
export const demandCues = () => ({
  from: scenes().demand,
  karan: at("कारण"),
  kere: at("के रे?"),
  jado: at("जाडो बढ्यो,"),
  manche: at("मान्छेले Heater"),
  heater: at("Heater बाल्न"),
  balna: at("बाल्न"),
  bijuli: at("बिजुलीको Demand बढ्यो।"),
  demand: at("Demand बढ्यो।"),
  to: scenes().split,
});

const Thermo: React.FC<{ p: number; f: number }> = ({ p, f }) => (
  <svg width={120} height={120} viewBox="0 0 120 120">
    <rect x={50} y={14} width={20} height={72} rx={10} fill="rgba(255,255,255,.15)" stroke="#dfe9ff" strokeWidth={3} />
    <circle cx={60} cy={92} r={16} fill={L.cyan} />
    <rect x={55} y={30 + p * 44} width={10} height={64 - p * 44} rx={5} fill={L.cyan} />
    {[0, 1, 2].map((i) => {
      const y = ((f * 1.2 + i * 40) % 120) - 10;
      return <text key={i} x={[18, 92, 30][i]} y={y} fontSize={22} fill="#dff4ff" opacity={0.8 * p}>✻</text>;
    })}
  </svg>
);
const Coil: React.FC<{ p: number; f: number }> = ({ p, f }) => (
  <svg width={120} height={120} viewBox="0 0 120 120">
    <rect x={12} y={20} width={96} height={80} rx={12} fill="#2a2f3c" stroke="#8a93a8" strokeWidth={3} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M 24 ${40 + i * 20} q 6 -8 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0`} fill="none" stroke={p > 0 ? `rgb(255,${Math.round(120 + 60 * (1 - p))},${Math.round(60 * (1 - p))})` : "#5a6070"} strokeWidth={5} style={{ filter: p > 0 ? `drop-shadow(0 0 ${6 * p + 2 * Math.sin(f / 3)}px #ff6a2a)` : "none" }} />
    ))}
  </svg>
);
const Houses: React.FC<{ p: number; f: number }> = ({ p, f }) => (
  <svg width={120} height={120} viewBox="0 0 120 120">
    <path d="M 4 30 Q 60 44 116 30" fill="none" stroke={L.cyan} strokeWidth={2.5} strokeDasharray="6 6" strokeDashoffset={-f} opacity={0.6 + 0.4 * p} />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${10 + i * 36} 50)`}>
        <path d="M 0 22 L 16 6 L 32 22 V 52 H 0 Z" fill="#2b3554" />
        <rect x={10} y={28} width={12} height={12} fill={i < Math.ceil(p * 3) ? L.warm : "#16203a"} />
        <path d={`M 16 6 L 16 ${-10 + i * 2}`} stroke={L.cyan} strokeWidth={2} opacity={0.7} />
      </g>
    ))}
  </svg>
);
const Load: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  const pts = Array.from({ length: 24 }).map((_, i) => {
    const t = i / 23;
    const y = 96 - (20 + 60 * Math.pow(t, 2.2) * p + Math.sin(i * 1.7 + f / 6) * 3);
    return `${8 + t * 104},${y}`;
  });
  return (
    <svg width={120} height={120} viewBox="0 0 120 120">
      <path d="M 8 100 H 112 M 8 100 V 10" stroke="rgba(255,255,255,.3)" strokeWidth={2} />
      <polyline points={pts.join(" ")} fill="none" stroke={p > 0.7 ? L.red : L.yellow} strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
};

const Node: React.FC<{ at: number; icon: React.ReactNode; label: string; sub?: string; top: number; color?: string; last?: boolean }> = ({ at: a, icon, label, sub, top, color = "#fff", last }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < a - 2) return null;
  const p = spring({ frame: f - a + 2, fps, config: { damping: 14, stiffness: 190, mass: 0.7 } });
  return (
    <div style={{ position: "absolute", left: 70, right: 60, top, height: 150, display: "flex", alignItems: "center", gap: 34, opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * -60}px)` }}>
      <div style={{ width: 150, height: 150, borderRadius: 34, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(10,20,44,.6)", border: `1.5px solid ${last ? "rgba(255,59,59,.55)" : "rgba(166,241,255,.35)"}`, boxShadow: `0 0 40px -12px ${last ? L.red : L.cyan}`, backdropFilter: "blur(14px)" }}>{icon}</div>
      <div>
        <div style={{ fontFamily: /^[\x00-\x7F\s]+$/.test(label) ? F.en : F.dev, fontWeight: 800, fontSize: 64, color, lineHeight: 1.05 }}>{label}</div>
        {sub ? <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 28, color: L.text, marginTop: 6 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

export const Demand: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = demandCues();
  const tops = [420, 575, 730, 885];
  const wire = (a: number, i: number) => {
    const p = ramp(f, a, a + 10);
    return <div key={i} style={{ position: "absolute", left: 143, top: tops[i] + 150, width: 4, height: 20 * p, background: `linear-gradient(180deg, ${L.cyan}, rgba(57,216,255,.2))`, boxShadow: `0 0 12px ${L.cyan}` }} />;
  };
  const news = spring({ frame: f - (c.manche + 6), fps, config: { damping: 16, stiffness: 150 } });
  const crop: [number, number, number, number] = [20, 396, 1250, 420];
  const para: [number, number, number, number] = [0, 0, 1272, 260];
  const W = 860;
  const kp = W / para[2];
  return (
    <AbsoluteFill>
      <NightBg tint="rgba(57,216,255,.12)" />
      <div style={{ position: "absolute", left: 60, right: 60, top: 252, display: "flex", alignItems: "baseline", gap: 22 }}>
        <Pop text="एउटा कारण" at={Math.min(c.karan - 4, c.from + 3)} size={86} color="#fff" />
        <Pop text="के रे?" at={c.kere} size={86} color={L.yellow} />
      </div>
      <Note at={c.karan} tone="dark" style={{ left: 70, top: 356 }}>भनिएको कारण</Note>
      {wire(c.heater - 2, 0)}
      {wire(c.balna, 1)}
      {wire(c.demand - 2, 2)}
      <Node at={c.jado} top={tops[0]} icon={<Thermo p={ramp(f, c.jado, c.jado + 20)} f={f} />} label="जाडो बढ्यो" sub="तापक्रम घट्यो" />
      <Node at={c.heater - 2} top={tops[1]} icon={<Coil p={ramp(f, c.heater, c.heater + 12)} f={f} />} label="Heater बल्यो" />
      <Node at={c.balna} top={tops[2]} icon={<Houses p={ramp(f, c.balna, c.balna + 16)} f={f} />} label="धेरै घरमा एकैसाथ" />
      <Node at={c.demand - 2} top={tops[3]} icon={<Load p={ramp(f, c.bijuli, c.demand + 14)} f={f} />} label="Demand बढ्यो" color={L.red} last />
      {/* the real report */}
      {f >= c.manche + 6 ? (
        <div style={{ position: "absolute", left: 110, top: 1015, width: W, opacity: Math.min(1, news * 1.4), transform: `translateY(${(1 - news) * 70}px) rotate(${(1 - news) * 2}deg)` }}>
          <div style={{ borderRadius: 22, overflow: "hidden", background: "#fff", boxShadow: "0 30px 70px -24px rgba(0,0,0,.8)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 22px", background: "#22262f" }}>
              <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 30, color: "#fff", letterSpacing: -0.5 }}>bizmandu</div>
              <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: "#c9d3e6" }}>२०८३ पुस २ · Dec 17, 2026</div>
            </div>
            <Crop src="reels/loadshedding/captures/bizmandu-demand-headline.png" srcW={1290} crop={crop} w={W} />
            <Crop src="reels/loadshedding/captures/bizmandu-demand-693mw-para.png" srcW={1272} crop={para} w={W}>
              <Mark at={c.demand} dur={12} k={kp} x={30} y={163} w={316} h={76} crop={para} color="rgba(255,214,0,.6)" />
            </Crop>
          </div>
        </div>
      ) : null}
      <Zap at={c.demand} max={0.12} color="#ffd6d6" />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S05 citizen vs control room
// "जाडोमा बिजुलीको Demand बढ्छ भन्ने कुरा त एउटा सामान्य मान्छेले पनि बुझ्छ। अनि त्यत्रा Expert राखेर
// बसेको प्राधिकरणलाई चाहिँ जाडो आएपछि बल्ल Realization हुन्छ कि के हो?"
// Top: an ordinary person at home with a winter calendar and a heater, the three-step logic typing
// in. Bottom: an illustrative control room (engineers from behind, a video wall). On "जाडो आएपछि"
// the wall calendar flips to winter, years repeat; on "बल्ल Realization" a bulb comes on above them, late.
export const splitCues = () => ({
  from: scenes().split,
  jado: at("जाडोमा"),
  bijuli: at("बिजुलीको", 2),
  demand: at("Demand बढ्छ"),
  samanya: at("सामान्य"),
  bujhchha: at("बुझ्छ।"),
  ani: at("अनि त्यत्रा"),
  expert: at("Expert"),
  pradhi: at("प्राधिकरणलाई"),
  jadoAye: at("जाडो आएपछि"),
  balla: at("बल्ल Realization"),
  real: at("Realization"),
  kehola: at("कि के हो?"),
  to: scenes().notice,
});

const WallCal: React.FC<{ month: string; flip: number; snow?: boolean; w?: number }> = ({ month, flip, snow = false, w = 150 }) => (
  <div style={{ width: w, borderRadius: 12, overflow: "hidden", background: "#fffdf8", boxShadow: "0 12px 30px -12px rgba(0,0,0,.6)", transform: `perspective(600px) rotateX(${flip * -70}deg)`, transformOrigin: "50% 0" }}>
    <div style={{ background: L.red, color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: w * 0.2, textAlign: "center", padding: "4px 0 6px" }}>{month}</div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 3, padding: 8 }}>
      {Array.from({ length: 15 }).map((_, i) => (
        <div key={i} style={{ height: w * 0.08, borderRadius: 2, background: "rgba(14,26,51,.12)" }} />
      ))}
    </div>
    {snow ? <div style={{ textAlign: "center", fontSize: w * 0.22, color: "#5aa9e6", lineHeight: 1, paddingBottom: 6 }}>✻</div> : null}
  </div>
);

const Engineer: React.FC<{ x: number; y: number; s: number; shirt: string; look: number; hair?: string; f: number; seed: number }> = ({ x, y, s, shirt, look, hair = "#1c1a1f", f, seed }) => {
  const sway = Math.sin(f / 25 + seed) * 2;
  const turn = look * 10 + Math.sin(f / 40 + seed * 2) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* chair back */}
      <rect x={-70} y={-40} width={140} height={150} rx={30} fill="#141a28" />
      {/* shoulders and back */}
      <path d={`M -78 60 C -80 0 -60 -30 -30 -38 L 30 -38 C 60 -30 80 0 78 60 Z`} fill={shirt} transform={`rotate(${sway})`} />
      <path d="M -20 -40 L 20 -40 L 16 -56 L -16 -56 Z" fill="#8a5a3c" />
      {/* back of the head: hair, ears */}
      <g transform={`translate(0 -96) rotate(${turn}) translate(0 ${-look * 4})`}>
        <ellipse cx={-38 + turn * 0.4} cy={8} rx={8} ry={13} fill="#9a6444" />
        <ellipse cx={38 + turn * 0.4} cy={8} rx={8} ry={13} fill="#9a6444" />
        <ellipse cx={0} cy={0} rx={38} ry={44} fill={hair} />
        <path d="M -30 -20 Q 0 -40 30 -20" fill="none" stroke="#3a3540" strokeWidth={4} opacity={0.6} />
      </g>
    </g>
  );
};

export const Split: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = splitCues();
  const topIn = spring({ frame: f - c.from, fps, config: { damping: 16, stiffness: 160 } });
  const botIn = spring({ frame: f - (c.ani - 4), fps, config: { damping: 16, stiffness: 160 } });
  const heat = 0.75 + 0.25 * Math.sin(f / 5);
  const bulb = f >= c.real ? lightBulb(f - c.real) : 0;
  const look = ramp(f, c.real + 2, c.real + 12, ease.out);
  const flip = ramp(f, c.jadoAye, c.jadoAye + 10, ease.inOut);
  const years = ["२०७९", "२०८०", "२०८१", "२०८२", "२०८३"];
  return (
    <AbsoluteFill>
      <NightBg />
      {/* ---------- top: the ordinary person ---------- */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 250, height: 620, opacity: topIn, transform: `translateY(${(1 - topIn) * -60}px)` }}>
        <Pane style={{ inset: 0, background: "linear-gradient(180deg, rgba(255,214,150,.18), rgba(40,26,18,.55))", border: "1.5px solid rgba(255,207,74,.35)" }}>
          {/* room */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, background: "linear-gradient(180deg, #5a3b28, #3a2618)" }} />
          <div style={{ position: "absolute", left: 40, top: 70 }}>
            <WallCal month="पुस" flip={0} snow w={140} />
          </div>
          {/* heater */}
          <svg width={180} height={200} viewBox="0 0 180 200" style={{ position: "absolute", left: 30, top: 380 }}>
            <ellipse cx={90} cy={90} rx={90} ry={70} fill="#ff7a2a" opacity={0.25 * heat} filter="blur(14px)" />
            <rect x={20} y={20} width={140} height={150} rx={18} fill="#2a2f3c" stroke="#8a93a8" strokeWidth={4} />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M 36 ${48 + i * 30} q 9 -10 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0`} fill="none" stroke={`rgb(255,${Math.round(110 + 40 * heat)},40)`} strokeWidth={6} style={{ filter: "drop-shadow(0 0 6px #ff6a2a)" }} />
            ))}
            <rect x={40} y={170} width={14} height={20} fill="#1a1d26" />
            <rect x={126} y={170} width={14} height={20} fill="#1a1d26" />
          </svg>
          <svg width={420} height={620} viewBox="0 0 420 620" style={{ position: "absolute", left: 120, top: 0 }}>
            <CitizenFront f={f} id="ls-cit" x={130} y={270} scale={0.5} expr={[[c.from, EX.neutral], [c.samanya, EX.unimpressed], [c.bujhchha, EX.deadpan]]} look={-0.2} gesture={ramp(f, c.samanya, c.samanya + 10)} />
          </svg>
          {/* the logic */}
          <div style={{ position: "absolute", left: 540, top: 70, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
            <Step at={c.jado} text="जाडो आउँछ" />
            <Arrow at={c.bijuli - 2} />
            <Step at={c.bijuli} text="Heater चल्छ" />
            <Arrow at={c.demand - 2} />
            <Step at={c.demand} text="Demand बढ्छ" color={L.yellow} />
          </div>
          <div style={{ position: "absolute", left: 540, top: 470 }}>
            <Pop text="सबैलाई थाहा छ ✓" at={c.bujhchha} size={46} color={L.green} style={{ textAlign: "left" }} />
          </div>
          <div style={{ position: "absolute", left: 24, top: 20, fontFamily: F.dev, fontWeight: 800, fontSize: 30, color: "#fff", padding: "4px 16px 7px", borderRadius: 999, background: "rgba(6,11,24,.55)" }}>सामान्य मान्छे</div>
        </Pane>
      </div>
      {/* ---------- bottom: the control room ---------- */}
      {f >= c.ani - 4 ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 900, height: 640, opacity: botIn, transform: `translateY(${(1 - botIn) * 80}px)` }}>
          <Pane style={{ inset: 0, background: "linear-gradient(180deg, #071630, #030914)" }}>
            <svg width={1000} height={640} viewBox="0 0 1000 640" style={{ position: "absolute", inset: 0 }}>
              {/* video wall */}
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(${70 + i * 290} 70)`}>
                  <rect width={270} height={170} rx={10} fill="#06122a" stroke="#2a4a7a" strokeWidth={3} />
                  {i === 1 ? (
                    // valley zones map
                    <g>
                      {Array.from({ length: 12 }).map((_, j) => (
                        <rect key={j} x={20 + (j % 4) * 60} y={20 + Math.floor(j / 4) * 46} width={52} height={38} rx={6} fill={rand(j * 3.1) > 0.4 ? "rgba(57,216,255,.35)" : "rgba(255,207,74,.35)"} />
                      ))}
                    </g>
                  ) : (
                    <polyline points={Array.from({ length: 20 }).map((_, j) => `${14 + j * 13},${140 - (30 + 70 * Math.pow(j / 19, 1.8) + Math.sin(j + f / 8 + i) * 6)}`).join(" ")} fill="none" stroke={i === 0 ? L.cyan : L.yellow} strokeWidth={4} />
                  )}
                </g>
              ))}
              {/* desks with monitors */}
              <rect x={0} y={470} width={1000} height={20} fill="#1a2236" />
              {[180, 500, 820].map((x, i) => (
                <g key={i}>
                  <rect x={x - 70} y={380} width={140} height={86} rx={6} fill="#0b1a33" stroke="#3a5a8a" strokeWidth={3} />
                  <rect x={x - 60} y={390} width={120} height={66} fill="rgba(57,216,255,.18)" />
                  <rect x={x - 8} y={466} width={16} height={8} fill="#2a3350" />
                </g>
              ))}
              {/* engineers from behind */}
              <Engineer x={180} y={560} s={1.05} shirt="#3f5f8f" look={look} f={f} seed={1} />
              <Engineer x={500} y={570} s={1.1} shirt="#7a8fa8" look={look} f={f} seed={2} hair="#2a2428" />
              <Engineer x={820} y={560} s={1.05} shirt="#5a4a6a" look={look} f={f} seed={3} />
              {/* the bulb that comes on late */}
              <g transform="translate(500 270)">
                <line x1={0} y1={-270} x2={0} y2={-20} stroke="#3a4462" strokeWidth={3} />
                {bulb > 0 ? <circle cx={0} cy={10} r={90} fill={L.yellow} opacity={0.3 * bulb} filter="blur(16px)" /> : null}
                <path d="M 0 -20 C -26 -20 -40 0 -40 18 C -40 34 -28 42 -22 54 L 22 54 C 28 42 40 34 40 18 C 40 0 26 -20 0 -20 Z" fill={bulb > 0.5 ? "#fff3c4" : "#2a3350"} stroke={bulb > 0.5 ? L.yellow : "#46506e"} strokeWidth={3} />
                <rect x={-16} y={56} width={32} height={14} rx={3} fill="#8a93a8" />
              </g>
            </svg>
            {/* winter calendar on the wall: flips to पुस on "जाडो आएपछि" */}
            <div style={{ position: "absolute", right: 22, top: 250 }}>
              <div style={{ position: "relative", width: 110 }}>
                <div style={{ position: "absolute", inset: 0 }}>
                  <WallCal month="पुस" flip={0} snow w={110} />
                </div>
                <div style={{ opacity: 1 - flip }}>
                  <WallCal month="मंसिर" flip={flip} w={110} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", left: 24, top: 20, fontFamily: F.dev, fontWeight: 800, fontSize: 30, color: "#fff", padding: "4px 16px 7px", borderRadius: 999, background: "rgba(6,11,24,.55)" }}>प्राधिकरण · Experts</div>
            <Note at={c.expert} tone="dark" style={{ left: 24, bottom: 18, fontSize: 20 }}>प्रतीकात्मक दृश्य</Note>
          </Pane>
        </div>
      ) : null}
      {/* "जाडो त हरेक वर्ष आउँछ नि!" with the winters of five years */}
      {f >= c.jadoAye ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 812, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex", gap: 10 }}>
            {years.map((y, i) => {
              const p = ramp(f, c.jadoAye + i * 3, c.jadoAye + i * 3 + 8, ease.snap);
              return (
                <div key={y} style={{ padding: "6px 14px 9px", borderRadius: 14, background: "rgba(10,20,44,.85)", border: "1.5px solid rgba(166,241,255,.4)", color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 30, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
                  {y} <span style={{ color: L.cyanHi }}>पुस ✻</span>
                </div>
              );
            })}
          </div>
          <Pop text="जाडो त हरेक वर्ष आउँछ नि!" at={c.jadoAye + 6} size={66} color={L.yellow} style={{ padding: "6px 26px 12px", borderRadius: 22, background: "rgba(4,9,20,.82)" }} />
        </div>
      ) : null}
      {/* "?" on "बल्ल Realization" */}
      {f >= c.real ? (
        <div style={{ position: "absolute", left: 150, top: 1010 }}>
          <Pop text="?" at={c.real} size={220} color={L.yellow} glow="rgba(255,207,74,.5)" />
        </div>
      ) : null}
      <Zap at={c.real} max={0.1} color="#fff3c4" />
    </AbsoluteFill>
  );
};

const lightBulb = (k: number) => (k < 8 ? [0.2, 0, 0.5, 0.1, 0.8, 0.4, 1, 0.9][k] : 1);

const Step: React.FC<{ at: number; text: string; color?: string }> = ({ at: a, text, color = "#fff" }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  // type-on, grapheme by grapheme
  const seg = Array.from(new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(text)).map((s) => s.segment);
  const n = Math.min(seg.length, Math.floor((f - a) * 1.6) + 1);
  return (
    <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 54, color, lineHeight: 1.15, whiteSpace: "nowrap" }}>
      {seg.slice(0, n).join("")}
      {n < seg.length ? <span style={{ color: L.cyan }}>|</span> : null}
    </div>
  );
};
const Arrow: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  const p = ramp(f, a, a + 8);
  return <div style={{ marginLeft: 20, width: 6, height: 40 * p, background: L.cyan, borderRadius: 3, boxShadow: `0 0 10px ${L.cyan}`, opacity: p }} />;
};
