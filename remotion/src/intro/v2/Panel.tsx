import React from "react";
import { C, FONT, LATIN, back, ease, mix, span, up, useNow, useT } from "../theme";
import { glass, Logo, Shine } from "./Glass";

export type Point = [number, string];
export type Feature = { n: number; ne: string; short: string; en: string; use: string; from: number; to: number; ask?: [string, string, number]; points: Point[] };
const D = "०१२३४५६७८९";

/** the nine menu items in their real order; every line under them is something shown on the real screen at that moment */
export const FEATURES: Feature[] = [
  { n: 1, ne: "आज", short: "आज", en: "Dashboard", use: "दिनभरिको काम एक नजरमा", from: 17.9, to: 26.0, points: [[20.29, "आजको पेशी र तारेख"], [21.74, "सात दिनको पात्रो"], [23.17, "नजिकिएको म्याद, कति दिन बाँकी"]] },
  { n: 2, ne: "नीति AI", short: "नीति AI", en: "Legal AI Assistant", use: "कानुनी प्रश्न सोध्ने ठाउँ", from: 26.0, to: 38.25, points: [[29.15, "आफ्नै शब्दमा सोध्नुस्, नेपाली वा English"], [32.3, "बुँदा र तालिकामा स्पष्ट जवाफ"], [35.61, "हरेक कुराको स्रोत: दफा र नजिर"], [37.17, "जवाफ सीधै मस्यौदा वा नोट्समा"]] },
  { n: 3, ne: "मुद्दा", short: "मुद्दा", en: "Client & Case", use: "", from: 38.25, to: 50.9, ask: ["मिति त अदालतको साइटमा पनि हुन्छ।", "यहाँ के सजिलो?", 38.9], points: [[39.75, "मुद्दा नम्बर राख्नुस्, अदालतमा आफैँ खोजिन्छ"], [42.55, "Client र पक्षको विवरण"], [44.18, "कागजातबाटै नजिर र कानून खोज्ने"], [45.54, "पेशी, तारेख, कति दिन बाँकी"], [49.05, "Client लाई खबर: SMS, WhatsApp, Viber"]] },
  { n: 4, ne: "मस्यौदा", short: "मस्यौदा", en: "AI Drafting", use: "घटना लेख्नुस्, लिखत पाउनुस्", from: 50.9, to: 64.5, points: [[52.2, "घटना आफ्नै शब्दमा लेख्नुस्"], [55.34, "फिराद, प्रतिउत्तर, निवेदन… १५४ ढाँचा"], [58.4, "नपुगेको कुरा AI ले सोध्छ"], [60.93, "पूरा लिखत, दफा र नजिरसहित"], [62.65, "आफैँ सच्याउनुस्, Word मा निकाल्नुस्"]] },
  { n: 5, ne: "कम्पनी दर्ता", short: "कम्पनी", en: "Company Registration", use: "दर्ताका कागजात एकै ठाउँमा", from: 64.5, to: 71.7, points: [[66.2, "दुई–तीन वाक्य भन्नुस्, AI ले फाराम भर्छ"], [68.06, "प्रबन्धपत्र"], [69.16, "नियमावली"], [70.7, "Word वा PDF मा निकाल्नुस्"]] },
  { n: 6, ne: "नजिर", short: "नजिर", en: "Precedents", use: "", from: 71.7, to: 86.9, ask: ["नजिर त NKP मा पनि हुन्छ।", "यहाँ के सजिलो?", 72.37], points: [[74.08, "निर्णय नं. चाहिँदैन, आफ्नै शब्दमा खोज्नुस्"], [76.5, "अर्थ मिल्ने नजिर भेटिन्छ"], [78.05, "कसले जित्यो, सूचीमै"], [80.7, "सारांश नखोली पढ्नुस्"], [83.4, "लामो फैसलाको AI सार"], [85.12, "उद्धरण एक थिचाइमा कपी"], [86.1, "“मेरो मुद्दामा लाग्छ?” AI लाई सोध्नुस्"]] },
  { n: 7, ne: "कानून", short: "कानून", en: "Acts & Regulations", use: "ऐन, नियमावली र दफा", from: 86.9, to: 93.95, points: [[88.5, "ऐन र दफा एकैचोटि लेख्नुस्"], [89.94, "दफाको पाठ खोजमै देखिन्छ"], [92.19, "उद्धरण कपी, बुकमार्क, मूल PDF"]] },
  { n: 8, ne: "नोट्स", short: "नोट्स", en: "Legal Notes", use: "बहसको तयारी राख्ने ठाउँ", from: 93.95, to: 99.55, points: [[95.91, "मुद्दाका तथ्य र बहसका बुँदा"], [97.8, "आफैँ सुरक्षित हुन्छ"], [98.75, "AI ले छोटो सार बनाउँछ"]] },
  { n: 9, ne: "उपकरण", short: "उपकरण", en: "Digital Tools", use: "दैनिक हिसाब एकै ठाउँमा", from: 99.55, to: 105.55, points: [[101.6, "अदालती शुल्क"], [103.35, "म्यादको अन्तिम दिन"], [104.6, "वि.सं. र ई.सं. मिति"], [105.0, "ब्याज, जग्गा, शब्दकोश पनि"]] },
];

const ICON: Record<number, string> = {
  1: "M4 11l8-7 8 7v9h-5v-6H9v6H4z", 2: "M12 3l2.2 6.3L20.5 12l-6.3 2.6L12 21l-2.2-6.4L3.5 12l6.3-2.7zM19 3v4M17 5h4", 3: "M3 19V6h6l2 2.5h10V19zM3 11h18", 4: "M4 20l4-1L20 7l-3-3L5 16zM13 20h7", 5: "M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18",
  6: "M4 4h4v16H4zM10 4h4v16h-4zM16.5 5l3.5-.8 2 15-3.5.8z", 7: "M12 3v18M7 21h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z", 8: "M5 3h10l4 4v14H5zM8 10h8M8 14h8M8 18h5", 9: "M3 8h18v12H3zM8 8V5h8v3M3 13h18M12 11v4",
};
export const Icon: React.FC<{ n: number; s: number; c?: string }> = ({ n, s, c = "#fff" }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flex: "none" }}><path d={ICON[n]} /></svg>;

export const PX = 1446, PW = 434;
/** right side: which feature, what it is for, and what to look at now */
export const Guide: React.FC = () => { const t = useT(); return <>{FEATURES.map((f) => { if (t < f.from - 0.05 || t > f.to + 0.3) return null; const p = up(t, f.from + 0.12, 0.55, back), z = up(t, f.to - 0.02, 0.28, ease); const now = f.points.reduce((a, q, i) => (t >= q[0] - 0.05 ? i : a), -1); const small = f.points.length > 5, big = f.points.length < 4;
  return <div key={f.n} style={{ position: "absolute", left: PX, top: 166, width: PW, opacity: Math.min(1, p) * (1 - z), transform: `perspective(1400px) translateX(${(1 - p) * 90 + z * 60}px) rotateY(${(1 - p) * -28 - z * 24}deg)`, transformOrigin: "100% 50%", fontFamily: FONT }}>
    <div style={{ position: "relative", ...glass(28), padding: "16px 22px 12px", marginBottom: small ? 11 : 15 }}><Shine at={f.from + 0.55} r={28} />
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}><div style={{ width: 70, height: 70, borderRadius: 20, background: "linear-gradient(145deg, #ff4552, #c60d1a)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "inset 0 2px 0 rgba(255,255,255,.45), 0 14px 28px -10px rgba(227,20,31,.8)" }}><Icon n={f.n} s={40} /></div>
        <div style={{ whiteSpace: "nowrap" }}><div style={{ fontWeight: 800, fontSize: f.ne.length > 9 ? 47 : 54, lineHeight: 1.16, color: "#fff", paddingTop: 5 }}>{f.ne}</div><div style={{ fontFamily: LATIN, fontWeight: 600, fontSize: 21, color: C.ice, marginTop: -4 }}>{f.en}</div></div></div>
      {f.use && <div style={{ fontWeight: 700, fontSize: 29, lineHeight: 1.3, color: C.gold, marginTop: 10 }}>{f.use}</div>}
      {f.ask && <div style={{ marginTop: 8, opacity: up(t, f.ask[2], 0.3), transform: `translateY(${(1 - up(t, f.ask[2], 0.4)) * 14}px)` }}><div style={{ fontWeight: 500, fontSize: 25, lineHeight: 1.3, color: C.ice, whiteSpace: "nowrap" }}>{f.ask[0]}</div><div style={{ fontWeight: 800, fontSize: 35, lineHeight: 1.25, color: C.gold }}>{f.ask[1]}</div></div>}
    </div>
    {f.points.map(([at, s], i) => { const a = up(t, at - 0.05, 0.42, back), o = up(t, at - 0.05, 0.18), on = i === now, l = up(t, at - 0.05, 0.3), off = on ? 0 : now > i ? up(t, f.points[i + 1][0] - 0.05, 0.3) : 0; const wait = 0.34 * up(t, f.from + 0.5 + i * 0.08, 0.35);
      return <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", gap: 14, minHeight: small ? 64 : big ? 104 : 80, padding: small ? "7px 16px 5px 12px" : "10px 18px 8px 14px", marginBottom: small ? 8 : 11, opacity: Math.max(wait, o), transform: `translateX(${(1 - a) * (o > 0 ? 34 : 0)}px) scale(${1 + 0.03 * l * (1 - off)})`, ...glass(20, mix(0.55, 1, l)), ...(o > 0.02 ? { background: `linear-gradient(140deg, rgba(255,255,255,${mix(0.94, 0.2, off)}), rgba(214,228,255,${mix(0.86, 0.13, off)}))` } : {}) }}>
        <div style={{ width: 42, height: 42, flex: "none", borderRadius: 21, background: off > 0.5 ? "rgba(255,255,255,.2)" : o > 0.02 ? C.red : "rgba(255,255,255,.14)", color: "#fff", fontWeight: 800, fontSize: 25, lineHeight: "44px", textAlign: "center" }}>{off > 0.5 ? "✓" : D[i + 1]}</div>
        <div style={{ fontWeight: 700, fontSize: small ? 26.5 : big ? 34 : 30, lineHeight: 1.22, paddingTop: 3, color: o > 0.02 && off < 0.5 ? C.navy : "#fff", opacity: o > 0.02 ? 1 : 0 }}>{s}</div>{o > 0.02 && <Shine at={at} d={0.7} r={20} />}</div>; })}
  </div>; })}</>; };

const SW = 1832 / 9;
/** what each one is for, on the bridge cards */
const FOR = ["दिनभरिको काम हेर्न", "कानुनी प्रश्न सोध्न", "Client र मुद्दा सम्हाल्न", "अदालती लिखत तयार गर्न", "प्रबन्धपत्र, नियमावली बनाउन", "मिल्दो नजिर खोज्न", "ऐन, नियम र दफा हेर्न", "बहसका बुँदा राख्न", "शुल्क, म्याद, मिति निकाल्न"];
export const CARDS = { open: 17.5, first: 18.3, step: 0.2 };
/** the nine menu items along the bottom, always in view; they unfold in the opening, open into nine cards for the bridge, and then keep score */
export const Steps: React.FC<{ at: number; to: number }> = ({ at, to }) => { const t = useT(), now = useNow(); const o = 1 - up(t, to, 0.4, ease); if (t < at || o <= 0) return null;
  return <div style={{ position: "absolute", inset: 0, opacity: o }}>{FEATURES.map((f, i) => { const a = up(t, at + i * 0.17, 0.5, back), vis = up(t, at + i * 0.17, 0.2); const on = t >= f.from && t < f.to, was = t >= f.to, p = Math.min(1, Math.max(0, (t - f.from) / (f.to - f.from)));
    const col = i % 3, row = Math.floor(i / 3), open = up(now, CARDS.open + (col + row) * 0.06, 0.72, ease), dock = up(t, 17.22 + (8 - i) * 0.018, 0.8, ease), g = open * (1 - dock);
    const lit = up(now, CARDS.first + i * CARDS.step, 0.34, back), seen = up(now, CARDS.first + i * CARDS.step, 0.16), glow = seen * (1 - up(now, CARDS.first + i * CARDS.step + 0.3, 0.55, ease)) * (1 - dock), start = i === 0 ? up(now, 21.72, 0.3) * (1 - dock) : 0;
    const x = mix(mix(186 + i * 172, 78 + col * 594, open), 44 + i * SW + 3, dock), y = mix(mix(742, 276 + row * 232, open), 984, dock) + (1 - a) * 160 + Math.sin(now * 1.8 + i * 0.7) * mix(6, 3, open) * (1 - dock), w = mix(mix(158, 576, open), SW - 6, dock), h = mix(mix(176, 214, open), 64, dock); const lift = on ? up(t, f.from, 0.35, back) : 0;
    const box = mix(56, 104, open), ix = mix(mix(158 / 2 - 28, 34, open), 14, dock), iy = mix(mix(28, 55, open), 17, dock), is = mix(box * mix(1, 0.62, open), 30, dock); const tx = mix(mix(79, 166, open), (40 + SW - 6) / 2, dock), white = glow > 0.35;
    return <div key={f.n} style={{ position: "absolute", left: x, top: y - lift * 5, width: w, height: h, opacity: vis, transform: `perspective(900px) rotateX(${(1 - a) * -70}deg) rotateY(${Math.sin(open * (1 - dock) * Math.PI) * -22}deg) scale(${1 + (Math.sin(Math.min(1, lit) * Math.PI) * 0.045 + start * 0.035) * (1 - dock)})`, zIndex: start > 0 ? 2 : 1, ...glass(mix(mix(26, 34, open), 18, dock), mix(1, 1.35, g)), overflow: "hidden" }}>
      {glow > 0 && <div style={{ position: "absolute", inset: 0, opacity: glow, background: "linear-gradient(140deg, rgba(255,255,255,.96), rgba(206,223,255,.9))" }} />}{start > 0 && <div style={{ position: "absolute", inset: 0, opacity: start, background: "linear-gradient(100deg, #c60d1a, #ff3a48)" }} />}
      {(on || was) && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(was ? 1 : p) * 100}%`, background: on ? "linear-gradient(90deg, #c60d1a, #ff3a48)" : "rgba(120,160,255,.2)" }} />}
      {g > 0 && <div style={{ position: "absolute", left: ix, top: iy, width: box, height: box, borderRadius: 28, opacity: g, background: "linear-gradient(145deg, #ff4552, #c60d1a)", boxShadow: "inset 0 2px 0 rgba(255,255,255,.45), 0 14px 28px -10px rgba(227,20,31,.8)" }} />}
      <div style={{ position: "absolute", left: ix + (box - box * mix(1, 0.62, open)) / 2 * (1 - dock), top: iy + (box - box * mix(1, 0.62, open)) / 2 * (1 - dock) }}><Icon n={f.n} s={is} c={on || dock < 0.5 ? "#fff" : C.ice} /></div>
      <div style={{ position: "absolute", left: tx, bottom: mix(mix(20, 96, open), 8, dock), transform: `translateX(${-50 * (1 - g)}%)`, fontFamily: FONT, fontWeight: 800, fontSize: mix(mix(32, 58, open), 28, dock), color: white ? C.navy : "#fff", whiteSpace: "nowrap", opacity: (on || dock < 0.5 ? 1 : 0.82) * (1 - Math.min(1, 5 * g * (1 - g))) }}>{g > 0.55 ? f.ne : f.short}</div>
      {g > 0 && <div style={{ position: "absolute", left: 166, top: 119, fontFamily: FONT, fontWeight: 700, fontSize: 39, lineHeight: 1.3, whiteSpace: "nowrap", color: white ? "#b30a16" : start > 0.5 ? "#fff" : C.gold, opacity: seen * (1 - up(t, 17.2, 0.18)), transform: `translateX(${(1 - lit) * 60}px)` }}>{FOR[i]}</div>}</div>; })}</div>; };

export const CornerLogo: React.FC<{ from: number; to: number; /** already there from this second of the finished video */ early?: number }> = ({ from, to, early }) => { const t = useT(), now = useNow(); const o = early !== undefined && t < to - 1 ? (now >= early ? 1 : 0) : span(t, from, to, 0.5, 0.3); return o > 0 ? <Logo w={186} style={{ position: "absolute", left: PX + PW / 2 - 93, top: 38, opacity: o, transform: `translateY(${(1 - o) * -20}px)` }} /> : null; };
