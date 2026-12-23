import React from "react";
import { AbsoluteFill, Audio, Img, spring, staticFile } from "remotion";
import { CLIPS, ClipName, markAt } from "./clips";
import { BrowserFrame, Clock, CursorTracker, FRAME, Film, FocusMask, InterfaceTransition, Key, Shot, SmartZoom, TextHighlighter, useT } from "./components/Screen";
import { Callout, CornerLogo, Feature, FeatureLabel, Logo, SectionIndicator, Subtitles, Tag } from "./components/Labels";
import { C, FONT, FPS, H, LATIN, W, ease, span, up, useFonts } from "./theme";

export const FEATURES: Feature[] = [
  { n: "01", ne: "आज", en: "Dashboard", from: 23.3, to: 31.1 }, { n: "02", ne: "नीति AI", en: "Your Legal AI Assistant", from: 31.1, to: 41.6 }, { n: "03", ne: "मुद्दा", en: "Client & Case Management", from: 41.6, to: 51.1 },
  { n: "04", ne: "मस्यौदा", en: "AI-Assisted Drafting", from: 51.1, to: 63.35, enTo: 53.1 }, { n: "05", ne: "कम्पनी दर्ता", en: "Company Registration", from: 63.35, to: 69.45 }, { n: "06", ne: "नजिर", en: "Precedent Search", from: 69.45, to: 81.5 },
  { n: "07", ne: "कानून", en: "Acts & Regulations", from: 81.5, to: 87.4 }, { n: "08", ne: "नोट्स", en: "Legal Notes", from: 87.4, to: 92.3 }, { n: "09", ne: "उपकरण", en: "Legal Utilities", from: 92.3, to: 97.8 },
];

const Backdrop: React.FC = () => { const t = useT(); return <AbsoluteFill style={{ background: "linear-gradient(160deg, #f7f9fd 0%, #eaf0f9 55%, #dfe7f4 100%)" }}>
  <div style={{ position: "absolute", left: -300 + 60 * Math.sin(t * 0.12), top: -420, width: 1300, height: 1100, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,255,255,.95), rgba(255,255,255,0))" }} />
  <div style={{ position: "absolute", right: -360 + 50 * Math.cos(t * 0.1), bottom: -520, width: 1400, height: 1100, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(31,73,198,.10), rgba(31,73,198,0))" }} /></AbsoluteFill>; };

/** one recording inside the window, with its camera moves, cursor and whatever is drawn on it */
const App: React.FC<{ clip: ClipName; keys: Key[]; hold?: number; cursor?: boolean; until?: number; children?: React.ReactNode }> = ({ clip, keys, hold, cursor = true, until, children }) => (
  <BrowserFrame><SmartZoom keys={keys} w={FRAME.w} h={FRAME.h}><Film clip={clip} hold={hold} />{children}{cursor && hold === undefined && <CursorTracker clip={clip} until={until} />}</SmartZoom></BrowserFrame>
);
const text = (c: ClipName, n: string) => CLIPS[c].texts![n].lines;
const rect = (c: ClipName, n: string) => CLIPS[c].rects[n];

// ---------------------------------------------------------------- opening
const LogoReveal: React.FC<{ to: number }> = ({ to }) => { const t = useT(); if (t > to + 0.1) return null; const a = up(t, 0.05, 0.9), z = up(t, to - 0.4, 0.45, ease), sweep = up(t, 0.75, 1.0, ease);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - z, transform: `scale(${1 + z * 0.05 + t * 0.008})` }}>
    <div style={{ position: "relative", width: 620, height: 368, opacity: a, transform: `translateY(${(1 - a) * 18}px) scale(${0.94 + 0.06 * a})` }}><Logo w={620} />
      <div style={{ position: "absolute", inset: 0, WebkitMaskImage: `url(${staticFile("brand/hello-wokil-logo-clear.png")})`, WebkitMaskSize: "100% 100%", overflow: "hidden" }}><div style={{ position: "absolute", top: -80, bottom: -80, width: 150, left: -260 + sweep * 1180, transform: "skewX(-18deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent)" }} /></div></div>
    <div style={{ marginTop: 44, fontFamily: LATIN, fontWeight: 800, fontSize: 58, letterSpacing: -1, color: C.navy, opacity: up(t, 0.85, 0.6), transform: `translateY(${(1 - up(t, 0.85, 0.7)) * 16}px)` }}>Welcome to HelloWokil</div>
  </AbsoluteFill>; };

type Panel = { shot: string; at: number; tag: string; z: number; x: number; y: number };
const NEEDS: Panel[] = [
  { shot: "najir", at: 3.75, tag: "नजिर खोज", z: 1.55, x: 440, y: 330 }, { shot: "niti", at: 4.95, tag: "कानुनी अनुसन्धान", z: 1.75, x: 890, y: 230 },
  { shot: "draft", at: 6.55, tag: "लिखत तयारी", z: 1.8, x: 1050, y: 420 }, { shot: "case", at: 8.55, tag: "मुद्दा व्यवस्थापन", z: 1.6, x: 560, y: 260 },
];
const SLOTS: [number, number, number][][] = [[[960, 540, 1240]], [[510, 540, 840], [1410, 540, 840]], [[520, 300, 780], [1400, 300, 780], [960, 772, 780]], [[540, 296, 800], [1380, 296, 800], [540, 784, 800], [1380, 784, 800]]];
const MiniApp: React.FC<{ shot: string; w: number; z: number; x: number; y: number; at: number; drift?: number }> = ({ shot, w, z, x, y, at, drift = 0.008 }) => <SmartZoom keys={[{ t: at, z, x, y }]} w={w} h={(w * 9) / 16} drift={drift}><Shot name={shot} /></SmartZoom>;
const Needs: React.FC<{ join: number }> = ({ join }) => { const t = useT(); if (t < 3.4 || t > join + 1.15) return null;
  const j = up(t, join, 0.85, ease);
  return <AbsoluteFill>{NEEDS.map((p, i) => { if (t < p.at - 0.05) return null; const s = spring({ frame: Math.round((t - p.at) * FPS), fps: FPS, config: { damping: 17, stiffness: 110, mass: 0.8 } });
    let pos = SLOTS[i][i]; for (let n = i + 1; n < 4; n++) { const q = up(t, NEEDS[n].at - 0.15, 0.7, ease); const to = SLOTS[n][i]; pos = [0, 1, 2].map((k) => pos[k] + (to[k] - pos[k]) * q) as [number, number, number]; }
    // the four panels slide together into the four quarters of the app window
    const qx = FRAME.x + FRAME.w * (i % 2 ? 0.75 : 0.25), qy = FRAME.y + FRAME.h * (i > 1 ? 0.75 : 0.25); const [cx, cy, w0] = [pos[0] + (qx - pos[0]) * j, pos[1] + (qy - pos[1]) * j, pos[2] + (FRAME.w / 2 - pos[2]) * j]; const h0 = (w0 * 9) / 16;
    const float = Math.sin(t * 1.1 + i * 1.7) * 5 * (1 - j);
    return <div key={p.shot} style={{ position: "absolute", left: 0, top: 0, opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 70 + float}px)`, zIndex: i }}>
      <BrowserFrame box={{ x: cx - w0 / 2, y: cy - h0 / 2, w: w0, h: h0, r: 18 - 10 * j }}><MiniApp shot={p.shot} w={w0} z={p.z} x={p.x} y={p.y} at={p.at} /></BrowserFrame>
      <Tag from={p.at + 0.15} to={10.9} size={33} style={{ left: cx - w0 / 2 + 22, top: cy + h0 / 2 - 78 }}>{p.tag}</Tag></div>; })}
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: span(t, 10.75, join + 0.05, 0.4, 0.3), zIndex: 9 }}><div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 74, color: C.navy, background: "rgba(255,255,255,.94)", padding: "26px 54px 14px", borderRadius: 28, lineHeight: 1.2, boxShadow: "0 40px 90px -24px rgba(11,24,53,.5)", transform: `scale(${0.94 + 0.06 * up(t, 10.75, 0.5)})` }}>दैनिक कति समय<span style={{ color: C.red }}>?</span></div></div>
  </AbsoluteFill>; };

/** the nine places of the menu, lit one after the other */
const MENU_Y = [104, 148, 193, 238, 281, 354, 397, 441, 486];
const MenuSweep: React.FC<{ from: number; to: number }> = ({ from, to }) => { const t = useT(); const p = Math.min(1, Math.max(0, (t - from) / (to - from))) * 8; const i = Math.min(7, Math.floor(p)), k = ease(Math.min(1, Math.max(0, (p - i) * 1.5))); const y = MENU_Y[i] + (MENU_Y[i + 1] - MENU_Y[i]) * k; const o = span(t, from - 0.2, to + 0.5, 0.3, 0.4);
  return <div style={{ position: "absolute", left: 12, top: y - 21, width: 248, height: 42, borderRadius: 10, background: "rgba(255,255,255,.13)", boxShadow: "0 0 0 1.5px rgba(255,255,255,.55), 0 0 26px rgba(120,160,255,.45)", opacity: o }} />; };
const Platform: React.FC<{ from: number; to: number }> = ({ from, to }) => { const t = useT(); if (t < from || t > to) return null; const a = up(t, from, 0.45), back = up(t, 18.35, 0.8, ease) - up(t, 22.75, 0.6, ease);
  return <AbsoluteFill style={{ opacity: a }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 46, display: "flex", flexDirection: "column", alignItems: "center", opacity: span(t, 18.7, 22.95, 0.55, 0.35), transform: `translateY(${(1 - up(t, 18.7, 0.6)) * 24}px)` }}><Logo w={214} />
      <div style={{ marginTop: 16, fontFamily: LATIN, fontWeight: 800, fontSize: 56, letterSpacing: -1.2, color: C.navy, opacity: up(t, 21.1, 0.5), transform: `translateY(${(1 - up(t, 21.1, 0.6)) * 14}px)` }}>Your AI-Powered Legal Workspace</div></div>
    <AbsoluteFill style={{ transformOrigin: "50% 100%", transform: `translateY(${back * 4}px) scale(${1 - 0.24 * back})` }}>
      <App clip="closing" hold={2} cursor={false} keys={[{ t: 13, z: 1 }, { t: 15.0, z: 1.3, x: 420, y: 330, d: 0.9 }, { t: 17.9, z: 1, d: 0.8 }]}><MenuSweep from={15.3} to={17.7} /></App></AbsoluteFill></AbsoluteFill>; };

// ---------------------------------------------------------------- features
const Today = () => <App clip="today" keys={[{ t: 23, z: 1 }, { t: 24.75, z: 1.6, x: 640, y: 440, d: 0.65 }, { t: 26.1, z: 1.55, x: 740, y: 320 }, { t: 27.5, z: 1.7, x: 1210, y: 300 }, { t: 29.2, z: 1, d: 0.8 }]}>
  <Callout x={520} y={330} from={25.15} to={26.15}>दैनिक गतिविधि</Callout><Callout x={472} y={174} from={26.6} to={27.6}>पेशी तथा तारिख</Callout><Callout x={1003} y={128} from={28.0} to={29.35}>महत्वपूर्ण जानकारी</Callout></App>;

const Niti = () => <App clip="niti" keys={[{ t: 31, z: 1 }, { t: 31.95, z: 1.55, x: 890, y: 370, d: 0.7 }, { t: 34.95, z: 1.6, x: 890, y: 330, d: 0.6 }]} />;
const NitiAnswer = () => <App clip="nitians" keys={[{ t: 37, z: 1.62, x: 890, y: 260 }, { t: 39.7, z: 1.42, x: 890, y: 300, d: 0.8 }]}>
  <div style={{ opacity: 1 - up(useT(), 39.7, 0.2) }}><TextHighlighter lines={text("nitians", "key")} from={38.45} perLine={0.8} /></div></App>;

const Cases = () => <App clip="cases" keys={[{ t: 41, z: 1 }, { t: 42.3, z: 1.35, x: 620, y: 520, d: 0.6 }, { t: 43.75, z: 1, d: 0.5 }, { t: 44.45, z: 1.55, x: 560, y: 260 }, { t: 45.35, z: 1.45, x: 600, y: 620, d: 0.6 }, { t: 46.55, z: 1.6, x: 470, y: 260 }, { t: 48.4, z: 1, d: 0.8 }]}>
  <Callout x={536} y={248} from={44.75} to={45.4}>Client</Callout><Callout x={430} y={532} from={45.75} to={46.6}>कागजात</Callout><Callout x={300} y={158} from={47.0} to={48.3}>पेशी तथा तारिख</Callout></App>;

const STEPS = [["आवश्यक विवरण", 53.6], ["AI-Assisted Drafting", 58.3], ["प्रारम्भिक मस्यौदा", 60.6]] as [string, number][];
const DraftFlow: React.FC = () => { const t = useT(); const o = span(t, 53.3, 63.2, 0.45, 0.3); if (o <= 0) return null;
  return <div style={{ position: "absolute", left: 352, top: 0, height: FRAME.y, display: "flex", alignItems: "center", opacity: o, transform: `translateX(${(1 - up(t, 53.3, 0.5)) * 18}px)` }}><div style={{ display: "flex", alignItems: "center", gap: 16, background: C.navy, borderRadius: 16, padding: "6px 24px", whiteSpace: "nowrap" }}>
    {STEPS.map(([s, at], i) => { const on = up(t, at - 0.1, 0.4), next = STEPS[i + 1]?.[1] ?? 99; const now = t >= at - 0.1 && t < next - 0.1; return <React.Fragment key={s}>{i > 0 && <svg width="26" height="14" viewBox="0 0 34 18" style={{ opacity: 0.35 + 0.65 * on }}><path d="M2 9H30M22 2l8 7-8 7" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 29, lineHeight: "38px", paddingTop: 5, color: now ? "#fff" : "rgba(255,255,255,.62)", borderBottom: `3px solid ${now ? C.red : "transparent"}` }}>{s}</span></React.Fragment>; })}</div></div>; };
const DraftAsk = () => <App clip="draftask" keys={[{ t: 51, z: 1 }, { t: 52.35, z: 1.45, x: 760, y: 640, d: 0.7 }, { t: 57.75, z: 1.2, x: 760, y: 300, d: 0.5 }]}>
  <FocusMask box={rect("draftask", "firad")} from={55.0} to={55.85} pad={4} dim={0.12} r={20} /><FocusMask box={rect("draftask", "pratiuttar")} from={55.9} to={56.95} pad={4} dim={0.12} r={20} /><FocusMask box={{ x: 370, y: 408, w: 772, h: 72 }} from={57.05} to={57.8} pad={4} dim={0.12} r={12} /></App>;
const DraftWrite = () => <App clip="draftwrite" keys={[{ t: 58, z: 1.12, x: 800, y: 420 }, { t: 58.7, z: 1.5, x: 1040, y: 360, d: 0.7 }]} />;
const DraftEdit = () => <App clip="draftedit" until={62.35} keys={[{ t: 60, z: 1.45, x: 1040, y: 520 }, { t: 60.7, z: 1.6, x: 1040, y: 380, d: 0.8 }, { t: 62.9, z: 1.25, x: 1040, y: 380, d: 0.6 }]}>
  <TextHighlighter lines={text("draftedit", "added")} from={markAt("draftedit", "edited") - 0.7} perLine={0.78} /></App>;

const Paper: React.FC<{ name: string; from: number; x: number; y: number; r: number }> = ({ name, from, x, y, r }) => { const t = useT(); const s = spring({ frame: Math.round((t - from) * FPS), fps: FPS, config: { damping: 18, stiffness: 95 } }); if (t < from) return null;
  return <div style={{ position: "absolute", left: x, top: y + (1 - s) * 260, width: 620, height: 800, overflow: "hidden", borderRadius: 8, background: "#fff", opacity: Math.min(1, s * 1.5), transform: `rotate(${r * s}deg)`, boxShadow: "0 50px 90px -30px rgba(11,24,53,.65), 0 0 0 1px rgba(11,24,53,.10)", padding: "26px 0 0" }}><Img src={staticFile(`introduction/shots/paper-${name}.jpg`)} style={{ width: 620, filter: "brightness(1.045)" }} /></div>; };
/** DocumentPreview: the two documents the app wrote, as layered papers */
const DocumentPreview: React.FC<{ from: number }> = ({ from }) => { const t = useT(); const o = up(t, from, 0.35); if (o <= 0) return null;
  return <div style={{ position: "absolute", left: FRAME.x, top: FRAME.y, width: FRAME.w, height: FRAME.h, borderRadius: FRAME.r, overflow: "hidden" }}><div style={{ position: "absolute", inset: 0, background: "rgba(226,233,245,.93)", opacity: o }} /><Paper name="prabandha" from={from + 0.05} x={270} y={96} r={-3} /><Paper name="niyama" from={from + 0.25} x={840} y={120} r={2.4} /></div>; };
const Company = () => <><App clip="company" keys={[{ t: 63, z: 1 }, { t: 64.35, z: 1.18, x: 700, y: 330, d: 0.65 }, { t: 65.4, z: 1.55, x: 600, y: 520, d: 0.8 }]}><Callout x={190} y={412} from={66.35} to={67.0}>प्रबन्धपत्र</Callout><Callout x={190} y={412} from={67.35} to={68.0}>नियमावली</Callout></App><DocumentPreview from={67.75} /><Tag from={68.0} to={69.35} size={38} style={{ left: 470, top: 938 }}>प्रबन्धपत्र</Tag><Tag from={68.2} to={69.35} size={38} style={{ left: 1260, top: 938 }}>नियमावली</Tag></>;

const Najir = () => { const t = useT(); return <App clip="najir" keys={[{ t: 69, z: 1 }, { t: 70.2, z: 1.6, x: 480, y: 260, d: 0.7 }, { t: 74.0, z: 1.3, x: 560, y: 380, d: 0.6 }, { t: 76.3, z: 1.5, x: 470, y: 400, d: 0.7 }, { t: 77.55, z: 1.35, x: 1090, y: 480, d: 0.6 }, { t: markAt("najir", "full") - 0.25, z: 1, d: 0.3 }, { t: markAt("najir", "full") + 0.15, z: 1.62, x: 740, y: 590, d: 0.65 }]}>
  {t < 77.6 && <FocusMask box={{ x: 97, y: 316, w: 763, h: 312 }} from={77.05} to={77.6} dim={0.16} />}{t > markAt("najir", "full") && <TextHighlighter lines={text("najir", "principle")} from={markAt("najir", "full") + 0.5} perLine={0.42} />}</App>; };
const Law = () => { const t = useT(); const d = markAt("law", "dafa"); return <App clip="law" keys={[{ t: 81, z: 1 }, { t: 81.85, z: 1.18, x: 736, y: 370, d: 0.65 }, { t: d - 0.2, z: 1, d: 0.35 }, { t: d + 0.25, z: 1.6, x: 860, y: 300, d: 0.7 }]}>{t > d && <TextHighlighter lines={text("law", "marker")} from={d + 0.75} perLine={0.4} />}</App>; };
const Notes = () => <App clip="notes" keys={[{ t: 87, z: 1.0 }, { t: 88.0, z: 1.45, x: 850, y: 250, d: 0.7 }, { t: 88.9, z: 1.4, x: 850, y: 520, d: 0.8 }, { t: 91.5, z: 1, d: 0.7 }]} />;
const Tools = () => <App clip="tools" keys={[{ t: 92, z: 1 }, { t: 93.1, z: 1.18, x: 740, y: 380, d: 0.7 }]} />;

const TRIO: { clip: ClipName; tag: string; at: number; keys: Key[] }[] = [
  { clip: "toolfee", tag: "अदालती शुल्क", at: 94.35, keys: [{ t: 94, z: 1.5, x: 355, y: 520 }, { t: 95.45, z: 1.62, x: 995, y: 420, d: 0.65 }] },
  { clip: "tooldead", tag: "म्याद गणना", at: 94.6, keys: [{ t: 94, z: 1.17, x: 440, y: 560 }, { t: 95.6, z: 1.2, x: 1070, y: 480, d: 0.65 }] },
  { clip: "tooldate", tag: "मिति रूपान्तरण", at: 94.85, keys: [{ t: 94, z: 1.2, x: 450, y: 420 }, { t: 95.75, z: 1.64, x: 965, y: 430, d: 0.7 }] },
];
const Three: React.FC<{ from: number; to: number; items: { tag: string; at: number; /** named by the voice between these times */ on?: number; off?: number; node: React.ReactNode }[] }> = ({ from, to, items }) => { const t = useT(); if (t < from || t > to + 0.3) return null; const out = up(t, to - 0.15, 0.4, ease);
  return <AbsoluteFill style={{ opacity: 1 - out, transform: `scale(${1 - out * 0.03})` }}>{items.map((p, i) => { const s = spring({ frame: Math.round((t - p.at) * FPS), fps: FPS, config: { damping: 17, stiffness: 105 } }); if (t < p.at) return null; const w = 568, h = 700; const now = p.on ? up(t, p.on - 0.1, 0.35) - up(t, p.off! - 0.1, 0.35) : 0;
    return <div key={p.tag} style={{ position: "absolute", left: 0, top: 0, opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 80 + Math.sin(t * 1.2 + i) * 4 - now * 26}px)` }}><BrowserFrame box={{ x: 84 + i * 592, y: 170, w, h, r: 22 }}>{p.node}</BrowserFrame><div style={{ position: "absolute", left: 84 + i * 592, top: 894, width: w, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 46, lineHeight: "60px", color: C.navy, whiteSpace: "nowrap" }}><span style={{ borderBottom: `5px solid rgba(227,20,31,${now})`, padding: "0 10px" }}>{p.tag}</span></div></div>; })}</AbsoluteFill>; };
/** a tall window onto a wide screen: the camera keeps (x, y) in the middle */
const Crop: React.FC<{ keys: Key[]; children: React.ReactNode }> = ({ keys, children }) => <SmartZoom keys={keys} w={568} h={700} base={700 / 810}>{children}</SmartZoom>;
const ToolsTrio = () => <Three from={94.3} to={97.75} items={TRIO.map((p) => ({ tag: p.tag, at: p.at, node: <Crop keys={p.keys}><Film clip={p.clip} />{p.clip !== "tooldate" && <CursorTracker clip={p.clip} until={95.6} />}</Crop> }))} />;

// ---------------------------------------------------------------- closing
/** the nine parts of the app, in the order of the menu */
const WALL: [string, number, number, number][] = [["today", 1.5, 640, 330], ["niti", 1.5, 890, 260], ["case", 1.35, 560, 300], ["draft", 1.5, 1040, 420], ["company", 1.35, 640, 500], ["najir", 1.4, 500, 380], ["law", 1.4, 860, 330], ["notes", 1.4, 850, 450], ["tools", 1.15, 740, 400]];
const Montage: React.FC<{ from: number; to: number }> = ({ from, to }) => { const t = useT(); if (t < from - 0.2 || t > to + 0.4) return null; const o = Math.min(up(t, from - 0.1, 0.4), 1 - up(t, to, 0.35, ease)); const w = 640, h = 360, g = 34, k = (t - from) / (to - from);
  return <AbsoluteFill style={{ opacity: o, perspective: 2400 }}><div style={{ position: "absolute", left: 960, top: 540, width: 3 * w + 2 * g, height: 3 * h + 2 * g, transform: `translate(-50%, -50%) rotateX(${11 - 5 * k}deg) rotateZ(${-3.4 + 1.8 * k}deg) scale(${1.16 - 0.2 * k})` }}>
    {WALL.map(([s, z, x, y], i) => { const c = i % 3, l = Math.floor(i / 3), a = up(t, from + (c + l) * 0.09, 0.6); return <div key={s} style={{ position: "absolute", left: c * (w + g), top: l * (h + g) + (1 - a) * 60, width: w, height: h, opacity: a }}><BrowserFrame box={{ x: 0, y: 0, w, h, r: 16 }}><MiniApp shot={s} w={w} z={z} x={x} y={y} at={from} drift={0.01} /></BrowserFrame></div>; })}</div></AbsoluteFill>; };
const SERVE = [["sources", "कानुनी विश्लेषण", 103.15, 1.6, 1080, 320], ["notes", "बहसको तयारी", 104.45, 1.75, 716, 430], ["case", "Client को सेवा", 105.8, 1.5, 312, 300]] as [string, string, number, number, number, number][];
const Serve = () => <Three from={102.7} to={107.95} items={SERVE.map(([s, tag, at, z, x, y], i) => ({ tag, at: 102.75 + i * 0.14, on: at, off: SERVE[i + 1]?.[2] ?? 107.4, node: <Crop keys={[{ t: at, z, x, y }]}><Shot name={s} /></Crop> }))} />;
const Closing = () => <App clip="closing" keys={[{ t: 108, z: 1 }, { t: 109.05, z: 1.5, x: 420, y: 300, d: 0.8 }, { t: 112.4, z: 1, d: 0.9 }]}><FocusMask box={rect("closing", "najir")} from={109.75} to={110.95} pad={3} dim={0.18} r={10} /><FocusMask box={rect("closing", "draft")} from={111.25} to={112.45} pad={3} dim={0.18} r={10} /></App>;
const EndFrame: React.FC<{ from: number }> = ({ from }) => { const t = useT(); if (t < from - 0.05) return null; const a = up(t, from, 0.7), sweep = up(t, from + 0.7, 1.1, ease), out = up(t, 119.05, 0.4, ease);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: a * (1 - out * 0.0) }}><div style={{ position: "relative", width: 600, height: 356, transform: `scale(${0.95 + 0.05 * a + (t - from) * 0.004})` }}><Logo w={600} />
    <div style={{ position: "absolute", inset: 0, WebkitMaskImage: `url(${staticFile("brand/hello-wokil-logo-clear.png")})`, WebkitMaskSize: "100% 100%", overflow: "hidden" }}><div style={{ position: "absolute", top: -80, bottom: -80, width: 140, left: -260 + sweep * 1150, transform: "skewX(-18deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,.7), transparent)" }} /></div></div>
    <div style={{ marginTop: 52, fontFamily: LATIN, fontWeight: 800, fontSize: 60, letterSpacing: -1.2, color: C.navy, opacity: up(t, from + 0.95, 0.6), transform: `translateY(${(1 - up(t, from + 0.95, 0.7)) * 16}px)` }}>Your AI-Powered Legal Workspace</div></AbsoluteFill>; };

/** component, from, to, and how it meets its neighbours */
const SCENES: [React.FC, number, number, ("first" | "last")?][] = [
  [Today, 23.3, 31.1, "first"], [Niti, 31.1, 37.8], [NitiAnswer, 37.8, 41.6], [Cases, 41.6, 51.1], [DraftAsk, 51.1, 58.25], [DraftWrite, 58.25, 60.45], [DraftEdit, 60.45, 63.35], [Company, 63.35, 69.45], [Najir, 69.45, 81.5], [Law, 81.5, 87.4], [Notes, 87.4, 92.3], [Tools, 92.3, 94.35, "last"], [Closing, 108.05, 115.1, "last"],
];
export const Intro: React.FC<{ subtitles?: boolean; sound?: boolean }> = ({ subtitles = false, sound = true }) => { useFonts(); const t = useT();
  return <AbsoluteFill style={{ width: W, height: H, overflow: "hidden" }}><Clock.Provider value={0}><Backdrop />
    <LogoReveal to={3.55} /><Needs join={13.55} /><Platform from={14.15} to={23.35} />
    {SCENES.map(([S, a, b, edge], i) => t >= a - 0.25 && t <= b + 0.3 ? <InterfaceTransition key={i} from={a} to={b} first={edge === "first"} last={edge === "last"}><S /></InterfaceTransition> : null)}
    <ToolsTrio /><Montage from={97.85} to={102.55} /><Serve /><EndFrame from={115.15} />
    {FEATURES.map((f) => <FeatureLabel key={f.n} f={f} />)}<SectionIndicator list={FEATURES} /><CornerLogo from={31.1} to={97.8} />
    <Tag from={32.8} to={35.2} size={38} style={{ left: "50%", top: 905, translate: "-50% 0", fontFamily: LATIN }}>Your Personal Legal AI Assistant</Tag><DraftFlow />
    <Tag from={75.65} to={77.2} size={64} style={{ left: 1120, top: 640, fontWeight: 800 }}>१०,०००+ <span style={{ fontWeight: 700, fontSize: 48 }}>प्रकाशित नजिर</span></Tag>
    {subtitles && <Subtitles />}{sound && <Audio src={staticFile("introduction/audio/mix.wav")} />}</Clock.Provider></AbsoluteFill>; };
