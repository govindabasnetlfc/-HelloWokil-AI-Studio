import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import { Chip, Glow, GridFloor, Phone, Rays, Sparks, T, devNum, sheet, sp } from "../internet-4g/EvParts";
import { freeHang, phoneNear } from "../internet-4g/moves";
import { HX, STAND, Villager, type Pose } from "./People";
import { Crop, L, Mark, MediaAt, Motes, Src } from "./kit";
import { at, endOf, scenes } from "./timing";

const Bright: React.FC<{ children?: React.ReactNode; c?: string }> = ({ children, c = "#1b56a8" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 72% at 50% 34%, ${c} 0%, #0d2b5c 50%, #071430 100%)`, overflow: "hidden" }}>{children}</AbsoluteFill>
);

// ---------- S13a: keep the two-day weekend ----------
const WD = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];
export const keepCues = () => ({ in: scenes().keep, two: at("दुई दिन Weekend राखौँ"), wk: at("Weekend राखौँ"), keep: at("राखौँ"), end: scenes().review });
export const Keep: React.FC = () => {
  const f = useCurrentFrame();
  const c = keepCues();
  return (
    <Bright>
      <Rays cy={760} c="rgba(127,178,255,.13)" speed={0.5} />
      <div style={{ position: "absolute", left: 0, top: 470, width: 1080, transform: `scale(${1 + 0.03 * ramp(f, c.in, c.end)})` }}>
        {WD.map((d, i) => {
          const we = i === 0 || i === 6;
          const k = sp(f, c.in - 4 + i * 1.6, { damping: 14 });
          const on = we ? sp(f, c.two + (i ? 5 : 0), { damping: 9, stiffness: 230 }) : 0;
          const w = we ? 218 : 104;
          const x = i === 0 ? 40 : i === 6 ? 822 : 270 + (i - 1) * 110;
          return (
            <div key={d} style={{ position: "absolute", left: x, top: we ? -40 : 60, width: w, height: we ? 330 : 200, borderRadius: we ? 48 : 26, background: on > 0.2 ? "linear-gradient(180deg,#c4dcff,#6fa8ff)" : "rgba(255,255,255,.88)", transform: `translateY(${(1 - k) * 500 - on * 14}px) scale(${1 + on * 0.05})`, boxShadow: on > 0.2 ? "0 34px 80px -14px rgba(80,150,255,.95), inset 0 5px 0 rgba(255,255,255,.7)" : "0 20px 50px -20px rgba(0,0,0,.7)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: we ? 82 : 36, color: "#0b2450" }}>
              {d}
              {we ? <svg width={104} height={104} viewBox="0 0 100 100" style={{ marginTop: 14, transform: `scale(${sp(f, c.keep - 6 + (i ? 4 : 0), { damping: 9 })})` }}><circle cx={50} cy={50} r={46} fill="#0f9d78" /><path d="M27 52 L44 68 L74 34" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
            </div>
          );
        })}
      </div>
      <T t="२ दिन WEEKEND" at={c.two} y={880} size={136} color={L.yellow} style={{ fontFamily: F.dev }} />
      <T t="राखौँ!" at={c.keep - 4} y={1050} size={250} color="#fff" />
    </Bright>
  );
};

// ---------- S13b: one review of the list ----------
export const reviewCues = () => ({ in: scenes().review, ph: at("Public Holiday को पनि"), once: at("एकपटक"), rev: at("समीक्षा"), end: scenes().essential });
export const Review: React.FC = () => {
  const f = useCurrentFrame();
  const c = reviewCues();
  const m = ramp(f, c.ph + 4, c.end + 2, ease.inOut);
  const gx = 300 + 470 * m, gy = 560 + Math.sin(m * Math.PI * 2) * 120 + 180 * m;
  return (
    <Bright c="#1a4f9c">
      <Glow x={880} y={420} r={560} c="rgba(255,212,71,.22)" />
      <div style={{ position: "absolute", inset: 0, perspective: 1600 }}>
        {[2, 1, 0].map((k) => (
          <div key={k} style={{ position: "absolute", left: 130 + k * 26, top: 300 - k * 26, width: 820, height: 690, borderRadius: 40, background: k ? "#cfdcf3" : "#fffdf9", transform: `translateY(${(1 - sp(f, c.in - 4 - k * 2, { damping: 15 })) * 900}px) rotate(${-3 + k * 2.4}deg)`, boxShadow: "0 50px 110px -34px rgba(0,0,0,.85)" }}>
            {k === 0 ? (
              <>
                <div style={{ height: 128, borderRadius: "40px 40px 0 0", background: "linear-gradient(110deg,#2f6fdd,#4a97ff)", padding: "0 40px", display: "flex", alignItems: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 60, color: "#fff" }}>सार्वजनिक बिदाको सूची</div>
                {["राष्ट्रिय बिदा", "सामुदायिक बिदा", "प्रदेश तथा स्थानीय बिदा"].map((t, i) => {
                  const o = sp(f, c.ph + 6 + i * 9, { damping: 13 });
                  return (
                    <div key={t} style={{ position: "absolute", left: 40, right: 40, top: 164 + i * 168, height: 142, borderRadius: 30, background: "#eaf1fd", display: "flex", alignItems: "center", gap: 28, padding: "0 30px", opacity: Math.min(1, o * 1.4), transform: `translateX(${(1 - o) * 160}px)` }}>
                      <svg width={78} height={78} viewBox="0 0 60 60"><rect x={5} y={9} width={50} height={46} rx={9} fill={["#3185FF", "#FFD447", "#37E9B0"][i]} /><rect x={5} y={22} width={50} height={33} rx={7} fill="#fff" stroke={["#3185FF", "#FFD447", "#37E9B0"][i]} strokeWidth={4} /><path d="M18 4v11M42 4v11" stroke="#51617f" strokeWidth={6} strokeLinecap="round" /></svg>
                      <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: i === 2 ? 52 : 62, color: "#1c2740", whiteSpace: "nowrap" }}>{t}</div>
                    </div>
                  );
                })}
              </>
            ) : null}
          </div>
        ))}
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${gx} ${gy}) rotate(${-8 + 12 * m})`} style={{ filter: "drop-shadow(0 26px 30px rgba(0,0,0,.5))" }}>
          <path d="M92 92 L204 204" stroke="#26375f" strokeWidth={46} strokeLinecap="round" /><path d="M100 100 L200 200" stroke="#5a76b5" strokeWidth={18} strokeLinecap="round" />
          <circle r={128} fill="rgba(200,226,255,.24)" stroke="#FFD447" strokeWidth={24} /><path d="M-80 -42 A92 92 0 0 1 -20 -88" stroke="#fff" strokeWidth={13} strokeLinecap="round" fill="none" opacity={0.85} />
        </g>
      </svg>
      <T t="PUBLIC HOLIDAY को" at={c.ph} y={1096} size={86} color="#fff" mode="rise" style={{ fontFamily: F.dev }} />
      <T t="एकपटक" at={c.once} x={60} w={400} y={1212} size={118} color={L.text} mode="left" />
      <T t="समीक्षा" at={c.rev} x={430} w={600} y={1184} size={190} color={L.yellow} />
      <Chip t="सबै समुदायसँग सल्लाह गरेर" at={c.rev + 8} y={1430} size={48} tone="white" />
    </Bright>
  );
};

// ---------- S13c: respect every faith AND keep essential work running ----------
// Five places of worship, drawn alike and at one size, in alphabetical-free, equal order.
const Faith: React.FC<{ k: number; c: string }> = ({ k, c }) => (
  <g fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
    {k === 0 ? <><path d="M0 -92 V-78 M-26 -56 L0 -78 L26 -56 Z M-48 -22 L-22 -50 H22 L48 -22 Z M-72 18 L-40 -16 H40 L72 18 Z M-46 18 V72 H46 V18 M-14 72 V38 H14 V72 M-68 72 H68" /></> : null}
    {k === 1 ? <><path d="M0 -94 V-74 M-10 -74 H10 L18 -26 H-18 Z M-22 -26 H22 V-6 H-22 Z M-64 52 C-64 6 -34 -6 0 -6 C34 -6 64 6 64 52 Z M-74 52 H74 V72 H-74 Z" /><path d="M-12 -16 q6 -5 10 0 M2 -16 q6 -5 10 0" strokeWidth={4} /></> : null}
    {k === 2 ? <><path d="M0 -92 V-76 M-34 -22 C-46 -48 -14 -58 0 -76 C14 -58 46 -48 34 -22 Z M-44 -22 H44 V72 H-44 Z M-14 72 V36 C-14 22 0 18 0 12 C0 18 14 22 14 36 V72 M-68 72 V-20 M68 72 V-20 M-76 -20 H-60 L-68 -42 Z M60 -20 H76 L68 -42 Z M-76 72 H76" /></> : null}
    {k === 3 ? <><path d="M0 -94 V-58 M-13 -80 H13 M-24 -20 L0 -56 L24 -20 M-24 72 V-20 H24 V72 M-24 14 L-68 40 V72 H68 V40 L24 14 M-11 72 V46 C-11 32 11 32 11 46 V72" /><circle cx={0} cy={4} r={9} /></> : null}
    {k === 4 ? <><path d="M0 -92 V-70 M-70 -4 L0 -70 L70 -4 M-54 -14 V72 H54 V-14 M-15 72 V30 H15 V72 M-70 72 H70 M-70 -4 L-82 -18 M70 -4 L82 -18" /><path d="M-32 14 l9 9 l-9 9 l-9 -9 z M32 14 l9 9 l-9 9 l-9 -9 z" strokeWidth={4} /></> : null}
  </g>
);
export const essentialCues = () => ({ in: scenes().essential, all: at("सबै समुदायको"), cul: at("संस्कृति", 2), faith: at("आस्थालाई"), res: at("सम्मान"), day: at("बिदाको दिनमा"), jan: at("जनताको"), ess: at("अत्यावश्यक"), kaam: at("काम नरोकिने"), non: at("नरोकिने"), sys: at("व्यवस्था गरौँ"), gar: endOf("व्यवस्था गरौँ"), end: scenes().online });
const SERVICES = ["नागरिकता", "राहदानी", "अस्पताल", "सवारी अनुमतिपत्र"];
export const Essential: React.FC = () => {
  const f = useCurrentFrame();
  const c = essentialCues();
  const turn = ramp(f, c.day - 7, c.day + 8, ease.inOut);
  const law = sp(f, c.sys - 6, { damping: 16 }) * (f >= c.sys - 6 ? 1 : 0);
  const k = 940 / 1250;
  return (
    <Bright c="#1d4f97">
      {/* respect */}
      {turn < 1 ? (
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 70% at 50% 34%, #8a4a17 0%, #552217 48%, #1f1026 100%)", opacity: 1 - turn, transform: `translateY(${-turn * 300}px)` }}>
          <Rays cy={690} c="rgba(255,226,160,.12)" speed={0.4} />
          <Glow x={540} y={690} r={620} c="rgba(255,200,110,.5)" />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <circle cx={540} cy={690} r={330} fill="none" stroke="rgba(255,226,160,.4)" strokeWidth={3} strokeDasharray="4 16" strokeLinecap="round" transform={`rotate(${f * 0.4} 540 690)`} />
            {[0, 1, 2, 3, 4].map((i) => {
              const a = ((-90 + i * 72) * Math.PI) / 180, s = sp(f, c.all - 4 + i * 6, { damping: 12 });
              return <g key={i} transform={`translate(${540 + Math.cos(a) * 330} ${690 + Math.sin(a) * 330}) scale(${s})`}><circle r={136} fill="rgba(60,20,16,.92)" stroke="#ffe2a0" strokeWidth={5} /><Faith k={i} c="#ffe2a0" /></g>;
            })}
            <g transform={`translate(540 700) scale(${sp(f, c.faith, { damping: 10 }) * (1 + 0.04 * Math.sin(f / 5))})`}><path d="M0 74 C-116 -6 -78 -92 0 -42 C78 -92 116 -6 0 74 Z" fill="#FFD447" /><path d="M-46 -30 C-58 -14 -54 4 -40 18" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.8} /></g>
          </svg>
          <Motes n={30} color="rgba(255,214,130,.9)" seed={3} />
          <T t="सबै समुदायको" at={c.all} y={1190} size={108} color="#fff" mode="rise" />
          <T t="सम्मान" at={c.res} y={1306} size={190} color={L.yellow} />
        </div>
      ) : null}
      {/* essential work keeps running on a holiday */}
      {turn > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: turn, transform: `translateY(${(1 - turn) * 420}px)` }}>
          <GridFloor top={1240} o={0.35} />
          <T t="बिदाको दिनमा पनि" at={c.day} x={40} w={870} y={128} size={104} color="#fff" mode="rise" />
          <T t="अत्यावश्यक काम चालु" at={c.ess} x={40} w={870} y={250} size={92} color={L.green} mode="rise" />
          <div style={{ position: "absolute", left: 60, top: 408, width: 960, transform: `scale(${1 - 0.0 * law})` }}>
            {SERVICES.map((t, i) => {
              const a = sp(f, c.day + 3 + i * 5, { damping: 14 });
              const on = sp(f, c.ess + 3 + i * 6, { damping: 12, stiffness: 240 });
              return (
                <div key={t} style={{ position: "absolute", left: 0, top: i * 154, width: 960, height: 136, borderRadius: 40, background: on > 0.3 ? "rgba(55,233,176,.17)" : "rgba(255,255,255,.09)", border: `3px solid ${on > 0.3 ? "rgba(55,233,176,.8)" : "rgba(255,255,255,.24)"}`, transform: `translateX(${(1 - a) * 1100}px)`, display: "flex", alignItems: "center", padding: "0 34px 0 40px", fontFamily: F.dev, fontWeight: 800, fontSize: 68, color: "#fff" }}>
                  <span style={{ flex: 1, whiteSpace: "nowrap" }}>{t}</span>
                  <span style={{ fontSize: 48, color: L.green, marginRight: 24, opacity: on }}>खुला</span>
                  <span style={{ position: "relative", width: 150, height: 80, borderRadius: 40, background: on > 0.3 ? L.green : "#4a5b80" }}><i style={{ position: "absolute", left: 8 + 70 * Math.min(1, on), top: 8, width: 64, height: 64, borderRadius: 32, background: "#fff", boxShadow: "0 6px 14px rgba(0,0,0,.35)" }} /></span>
                </div>
              );
            })}
          </div>
          {/* shifts */}
          <div style={{ position: "absolute", left: 60, top: 1040, width: 960, display: "flex", gap: 24, opacity: ramp(f, c.kaam - 4, c.kaam + 4) * (1 - law) }}>
            {["पालो १", "पालो २"].map((t, i) => (
              <div key={t} style={{ flex: 1, height: 250, borderRadius: 40, background: "rgba(255,255,255,.1)", border: "2px solid rgba(255,255,255,.26)", position: "relative", overflow: "hidden", transform: `translateY(${(1 - sp(f, c.kaam - 4 + i * 5)) * 200}px)` }}>
                <svg width={468} height={250} style={{ position: "absolute", inset: 0 }}>{[0, 1, 2].map((j) => <Staff key={j} x={92 + j * 142} y={152 + Math.sin(f / 7 + j + i * 2) * 4} c={i ? "#7a5be0" : "#2f7be6"} />)}</svg>
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 6, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 48, color: "#fff", background: "linear-gradient(180deg, transparent, rgba(9,23,47,.9) 40%)" }}>{t}</div>
              </div>
            ))}
          </div>
          {law > 0 ? (
            <div style={{ position: "absolute", left: 70, top: 1026, width: 940, transform: `translateY(${(1 - law) * 700}px) rotate(-1deg)`, ...sheet }}>
              <Crop src="reels/holidays/captures/gazette-7-07.png" srcW={1819} crop={[170, 270, 1250, 210]} w={940} />
              <div style={{ textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 30, lineHeight: "26px", color: "#8b94a9" }}>…</div>
              <Crop src="reels/holidays/captures/gazette-7-07.png" srcW={1819} crop={[170, 1866, 1250, 148]} w={940}>
                <Mark at={c.sys + 4} dur={8} k={k} x={414} y={1880} w={990} h={66} crop={[170, 1866, 1250, 148]} />
                <Mark at={c.sys + 11} dur={8} k={k} x={414} y={1960} w={940} h={66} crop={[170, 1866, 1250, 148]} />
              </Crop>
              <div style={{ padding: "8px 24px 12px", background: "#f2f5fb", fontFamily: F.dev, fontWeight: 700, fontSize: 27, color: "#43506b" }}>स्रोत: नेपाल राजपत्र, २०८२ फागुन १८ · प्रकरण १०.१ (तोकिएका बिदा)</div>
            </div>
          ) : null}
        </div>
      ) : null}
      <Src at={c.day + 10} style={{ position: "absolute", left: 0, right: 0, top: 1506, textAlign: "center", fontSize: 28 }}>पालो मिलाएर सेवा · प्रस्तावित व्यवस्था</Src>
    </Bright>
  );
};
const Staff: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-52 84 C-52 34 -30 22 0 22 C30 22 52 34 52 84 Z" fill={c} /><path d="M-12 22 L0 46 L12 22 Z" fill="#fff" />
    <circle cy={-18} r={34} fill="#b77b55" /><path d="M-35 -18 C-38 -62 38 -62 35 -18 C24 -36 -12 -30 -35 -18 Z" fill="#1c1a1f" />
    <circle cx={-12} cy={-12} r={3.6} fill="#1c1a1f" /><circle cx={12} cy={-12} r={3.6} fill="#1c1a1f" /><path d="M-10 2 q10 8 20 0" stroke="#7a3f2a" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

// ---------- S13d: the same citizen, at home ----------
export const onlineCues = () => ({ in: scenes().online, home: at("घरबाटै सरकारी"), kaam: at("काम गर्न"), can: at("सकिने"), on: at("Online"), sys: at("System"), eff: at("प्रभावकारी"), make: at("बनाऔँ"), step: [at("घरबाटै सरकारी") + 7, at("काम गर्न") - 6, at("सकिने") - 1, at("Online") - 3, at("System") + 1], done: at("प्रभावकारी") + 1, end: scenes().website });
const STEPS = ["Online आवेदन", "कागजात Upload", "Application Tracking", "Digital Signature", "कागजात Download"];
export const Online: React.FC = () => {
  const f = useCurrentFrame();
  const c = onlineCues();
  const t0 = c.step;
  const n = t0.filter((t) => f >= t).length;
  const prog = t0.reduce((v, t) => v + ramp(f, t, t + 9), 0) / 5;
  const smile = ramp(f, c.on, c.on + 14);
  const e = f % 97 < 60 ? HX.happy : HX.smug;
  return (
    <Bright>
      <MediaAt a={c.in - 8} b={c.end + 8} src="holidays/nepal-hill-village-houses-aerial.mp4" zoom={[1.1, 1.22]} pos="42% 50%" grade="warm" blur={3} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(9,23,47,.72) 0%, rgba(9,23,47,.12) 32%, rgba(9,23,47,.2) 62%, rgba(9,23,47,.9) 88%)" }} />
      {/* his own veranda, with the village behind */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="vw" x1={0} x2={1}><stop offset="0" stopColor="#5b3420" /><stop offset="0.4" stopColor="#9a623a" /><stop offset="1" stopColor="#5e3622" /></linearGradient>
          <linearGradient id="vf" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#c9834c" /><stop offset="1" stopColor="#7a4327" /></linearGradient>
        </defs>
        <rect x={0} y={330} width={1080} height={62} fill="url(#vw)" /><path d="M0 330 h1080" stroke="#d79a68" strokeWidth={5} />
        <rect x={14} y={380} width={62} height={1200} fill="url(#vw)" /><path d="M14 392 h62 l22 40 h-106 z" fill="#7d4a2c" />
        <rect x={0} y={1330} width={1080} height={600} fill="url(#vf)" /><path d="M0 1330 h1080" stroke="#e7b27f" strokeWidth={6} />
        {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M0 ${1400 + i * 86} H1080`} stroke="rgba(60,26,12,.35)" strokeWidth={4} />)}
        <g transform="translate(262 1310) scale(1.62)">
          <Villager id="vhome" f={f} light={1} rim="#ffe0b0" hideLegs e={{ ...e, gx: 0.35, gy: 0.35 * (1 - smile * 0.5) }} pose={{ ...STAND, yaw: 0.22, headYaw: 0.3, head: 2 + Math.sin(f / 22), nod: 5, spine: Math.sin(f / 30), ...freeHang(f), ...phoneNear(f, -99, t0[0], c.done) } as Pose} />
        </g>
        {/* low wall in front of him */}
        <rect x={0} y={1346} width={520} height={600} fill="#a65b39" /><rect x={-10} y={1322} width={540} height={34} rx={8} fill="#d99a6a" />
        {Array.from({ length: 5 }).map((_, r) => Array.from({ length: 5 }).map((_, i) => <rect key={`${r}-${i}`} x={-40 + i * 118 + (r % 2) * 58} y={1368 + r * 46} width={108} height={38} rx={5} fill={(i + r) % 3 ? "#b56a45" : "#9d5334"} />))}
        <rect x={520} y={1330} width={560} height={600} fill="rgba(9,23,47,0)" />
      </svg>
      {/* what is on his phone */}
      <Phone w={530} h={1050} screen="#f3f7fe" style={{ left: 506, top: 418, transform: `translateY(${(1 - sp(f, c.in, { damping: 15 })) * 900}px) rotate(${2 - 2 * ramp(f, c.in, c.in + 20)}deg)` }}>
        <div style={{ position: "absolute", inset: 0, fontFamily: F.dev }}>
          <div style={{ height: 172, background: "linear-gradient(110deg,#1c4fa8,#3185FF)", padding: "62px 30px 0", color: "#fff", fontWeight: 800, fontSize: 45, lineHeight: 1.2, whiteSpace: "nowrap" }}>Online सेवा</div>
          <div style={{ position: "absolute", left: 28, right: 28, top: 196, height: 20, borderRadius: 10, background: "#d5deef" }}><div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 10, background: "linear-gradient(90deg,#3185FF,#23c795)" }} /></div>
          {STEPS.map((t, i) => {
            const d = sp(f, t0[i], { damping: 11, stiffness: 240 }) * (f >= t0[i] ? 1 : 0), cur = i === n;
            return (
              <div key={t} style={{ position: "absolute", left: 24, right: 24, top: 246 + i * 128, height: 112, borderRadius: 28, background: d > 0 ? "#dcf9ee" : "#fff", border: `3px solid ${d > 0 ? "#37d3a0" : cur ? "#3185FF" : "#dbe3f1"}`, display: "flex", alignItems: "center", gap: 18, padding: "0 18px", transform: `scale(${1 + 0.03 * (d > 0 && d < 0.98 ? 1 : 0)})` }}>
                <div style={{ width: 62, height: 62, borderRadius: 31, background: d > 0 ? "#14b482" : "#e4eaf5", color: d > 0 ? "#fff" : "#6b7893", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 36, flex: "none" }}>{d > 0 ? <svg width={40} height={40} viewBox="0 0 100 100"><path d="M20 54 L42 76 L82 28" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={120} strokeDashoffset={120 - 120 * Math.min(1, d)} /></svg> : devNum(i + 1)}</div>
                <div style={{ fontWeight: 800, fontSize: i === 2 ? 34 : 40, color: "#1c2740", whiteSpace: "nowrap" }}>{t}</div>
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 24, right: 24, top: 886, height: 96, borderRadius: 30, background: f >= c.done ? "#14b482" : "#dbe3f1", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 46, transform: `scale(${f >= c.done ? 0.85 + 0.15 * sp(f, c.done, { damping: 9 }) : 1})` }}>{f >= c.done ? "काम सम्पन्न ✓" : ""}</div>
        </div>
      </Phone>
      <Sparks at={c.done + 1} x={770} y={1330} n={24} c={L.green} v={20} />
      <T t="घरबाटै" at={c.home} x={40} w={400} y={120} size={128} color={L.yellow} align="left" mode="left" />
      <T t="सरकारी काम" at={c.home + 12} x={420} w={490} y={142} size={92} color="#fff" align="left" mode="rise" />
      <Chip t="प्रस्तावित Online सेवा प्रणाली" at={c.on - 2} x={36} w={800} y={264} size={42} tone="yellow" style={{ justifyContent: "flex-start" }} />
      <Chip t="यात्रा छैन" at={c.on} x={86} w={400} y={470} size={46} tone="mint" style={{ justifyContent: "flex-start" }} />
      <Chip t="पर्खाइ छैन" at={c.sys} x={86} w={400} y={562} size={46} tone="mint" style={{ justifyContent: "flex-start" }} />
    </Bright>
  );
};
