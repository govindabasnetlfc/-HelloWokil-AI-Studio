import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Box, CLIPS, ClipName } from "./clips";
import { C, FONT, back, ease, mix, span, up, useFonts, useT } from "./theme";
import { Subtitles } from "./Captions";
import { Backdrop, K, Lift, Ring, Shine, WIN, Window, glass } from "./v2/Glass";
import { CornerLogo, FEATURES, Guide, Steps } from "./v2/Panel";
import { Pulse, Seg, Stage } from "./v2/Stage";
import { Scene3D, Sheet, Tag } from "./v2/Papers";
import { Bridge, LogoIn, Needs, Platform } from "./v2/Opening";
import { Begin, Finish, Wall } from "./v2/Ending";

const R = (c: ClipName, n: string): Box => CLIPS[c].rects[n];
const W = (clip: ClipName, from: number, to: number, children?: React.ReactNode) => <Window clip={clip} from={from} to={to}>{children}</Window>;

/** a number too good to leave in the narration only; counts up on glass */
const Count: React.FC<{ from: number; to: number }> = ({ from, to }) => { const t = useT(); const o = span(t, from, to, 0.2, 0.25); if (o <= 0) return null; const n = Math.round(10000 * up(t, from, 0.55, ease)); const s = String(n).replace(/(\d)(?=(\d{3})$)/, "$1,").replace(/\d/g, (d) => "०१२३४५६७८९"[+d]);
  return <div style={{ position: "absolute", left: 0, right: 0, top: 330 * K, display: "flex", justifyContent: "center", opacity: o }}><div style={{ position: "relative", ...glass(46, 1), background: "linear-gradient(140deg, rgba(20,45,120,.93), rgba(9,20,58,.95))", padding: "30px 80px 18px", textAlign: "center", fontFamily: FONT, color: "#fff", transform: `scale(${mix(0.6, 1, up(t, from, 0.5, back))})` }}><div style={{ fontWeight: 800, fontSize: 168, lineHeight: 1.05, color: C.gold }}>{s}+</div><div style={{ fontWeight: 800, fontSize: 56, lineHeight: 1.3 }}>सर्वोच्च अदालतका नजिर</div><Shine at={from + 0.5} r={46} /></div></div>; };

const preview: Box = { x: 700, y: 121, w: 466, h: 622 };
/** what fills the window, in order. The move between two parts is different every time */
const SEGS: Seg[] = [
  { id: "today", at: 17.46, move: "cut", el: W("today", 18.4, 26.4, <><Ring b={R("today", "day")} from={20.0} to={21.25} n={1} /><Ring b={R("today", "week")} from={21.6} to={23.15} n={2} /><Lift clip="today" b={R("today", "due")} from={23.17} to={25.55} z={1.85} cx={760} cy={330} tilt={-24} /></>) },
  { id: "niti", at: 26.0, move: "slats", d: 0.95, el: W("niti", 26.6, 38.5, <><Ring b={R("niti", "box")} from={29.1} to={30.72} n={1} /><Ring b={{ x: 240, y: 214, w: 776, h: 379 }} from={32.35} to={33.75} n={2} dim={0.2} /><Ring b={{ x: 244, y: 114, w: 774, h: 486 }} from={35.75} to={37.12} n={3} /><Ring b={R("niti", "acts")} from={37.22} to={38.15} n={4} /></>) },
  { id: "cases", at: 38.25, move: "cube", d: 0.8, el: W("cases", 38.9, 51.2, <><Ring b={R("cases", "number")} from={39.8} to={41.65} n={1} /><Ring b={R("cases", "head")} from={42.75} to={44.02} n={2} /><Ring b={R("cases", "docs")} from={44.3} to={45.42} n={3} /><Ring b={R("cases", "event")} from={45.62} to={47.05} n={4} /><Lift clip="cases" b={{ x: 160, y: 332, w: 306, h: 122 }} from={47.6} to={48.75} z={2.3} cx={600} cy={360} tilt={22} /><Ring b={R("cases", "ways")} from={49.15} to={50.6} n={5} /></>) },
  { id: "draftask", at: 50.9, move: "sweep", d: 0.8, el: W("draftask", 51.5, 60, <><Ring b={R("draftask", "box")} from={52.3} to={55.0} n={1} dim={0.24} /><Ring b={R("draftask", "kinds")} from={55.34} to={57.9} n={2} /><Ring b={{ x: 226, y: 326, w: 632, h: 102 }} from={58.42} to={59.25} n={3} /></>) },
  { id: "draftwrite", at: 59.12, move: "cut", el: <Window clip="draftwrite" from={0} to={0} cursor={false} /> },
  { id: "draftedit", at: 62.3, move: "cut", el: W("draftedit", 62.5, 64.9, <><Ring b={{ x: R("draftedit", "word").x, y: 4, w: 139, h: 46 }} from={63.66} to={64.5} n={5} /></>) },
  { id: "company", at: 64.5, move: "flip", d: 0.85, el: W("company", 65.1, 72, <><Ring b={R("company", "form")} from={66.2} to={67.4} n={1} /><Ring b={R("company", "word")} from={70.85} to={71.62} n={4} /></>) },
  { id: "najir", at: 71.7, move: "shatter", d: 0.95, el: W("najir", 72.4, 87.2, <><Ring b={R("najir", "q")} from={74.2} to={75.85} n={1} /><Ring b={R("najir", "mean")} from={76.55} to={78.0} n={2} /><Lift clip="najir" b={R("najir", "hit")} from={78.05} to={79.15} z={1.5} cx={560} cy={390} tilt={20} hold={80.7} /><Count from={79.18} to={80.62} /><Ring b={preview} from={80.8} to={82.85} n={4} /><Ring b={R("najir", "sar")} from={83.42} to={84.75} n={5} /><Lift clip="najir" b={R("najir", "cite")} pad={-3} from={85.22} to={86.05} z={1.85} cx={640} cy={330} tilt={-18} /><Ring b={R("najir", "ask")} from={86.15} to={86.95} n={7} /></>) },
  { id: "law", at: 86.9, move: "fly", d: 0.8, el: W("law", 87.5, 94.3, <><Ring b={R("law", "q")} from={88.5} to={89.85} n={1} /><Lift clip="law" b={{ x: 670, y: 306, w: 448, h: 372 }} pad={0} from={89.95} to={91.0} z={1.45} cx={740} cy={390} tilt={-20} /><Ring b={{ x: 455, y: 276, w: 212, h: 42 }} from={92.2} to={93.0} n={3} /><Ring b={{ x: 791, y: 124, w: 144, h: 44 }} from={93.0} to={93.75} n={3} /></>) },
  { id: "notes", at: 93.95, move: "deck", d: 0.85, el: W("notes", 94.6, 99.9, <><Ring b={R("notes", "body")} from={95.95} to={97.7} n={1} dim={0.24} /><Lift clip="notes" b={R("notes", "saved")} pad={-4} from={97.95} to={98.75} z={3.6} cx={600} cy={300} tilt={16} /><Ring b={R("notes", "sar")} from={98.8} to={99.42} n={3} /></>) },
  { id: "tools", at: 99.55, move: "cube", d: 0.8, el: W("tools", 100.1, 101.4, <Ring b={R("tools", "fee")} from={100.35} to={101.1} />) },
  { id: "toolfee", at: 101.1, move: "cut", el: W("toolfee", 101.1, 103, <Ring b={{ ...R("toolfee", "out"), h: 480 }} from={102.12} to={102.9} n={1} />) },
  { id: "tooldead", at: 102.8, move: "slats", d: 0.62, el: W("tooldead", 103, 104.5, <Ring b={R("tooldead", "out")} from={103.5} to={104.3} n={2} />) },
  { id: "tooldate", at: 104.2, move: "slats", d: 0.62, el: W("tooldate", 104.4, 106, <Ring b={R("tooldate", "out")} from={104.8} to={105.7} n={3} />) },
];
const PARTS = FEATURES.map((f) => f.from);
/** when a document is in front, the app steps back */
const AWAY: [number, number][] = [[33.72, 35.45], [59.3, 62.42], [67.98, 70.62]];

const Documents: React.FC = () => <><Scene3D>
  {/* the AI answer on one page, its sources on the next */}
  <Sheet src="niti-2" h={900} at={34.25} to={35.4} z={1} from={{ x: 560, y: 520, ry: 40, s: 0.7, z: -300 }} steps={[[34.25, { x: 1010, y: 520, r: 3, ry: -16, s: 0.94 }]]} />
  <Sheet src="niti-1" h={920} at={33.72} to={35.45} z={3} steps={[[33.72, { x: 640, y: 512, ry: 0 }], [34.25, { x: 470, y: 512, r: -1.2, ry: 5 }]]} shine={34.0} />
  {/* the plaint writes itself, then opens to its three pages */}
  <Sheet src="firad-3" h={900} at={60.86} to={62.42} z={1} from={{ x: 724, y: 505, s: 0.92, z: -160 }} steps={[[60.86, { x: 1096, y: 512, r: 2.4, ry: -14 }]]} />
  <Sheet src="firad-2" h={908} at={60.86} to={62.46} z={2} from={{ x: 724, y: 505, s: 0.95, z: -80 }} steps={[[60.86, { x: 736, y: 508, r: 0.5, ry: -4, z: -20 }]]} />
  <Sheet src="firad-1" h={924} at={59.3} to={62.5} z={3} steps={[[59.3, { x: 724, y: 504 }], [60.86, { x: 374, y: 504, r: -1.6, ry: 7, z: 10 }]]} write={[59.55, 60.95]} shine={61.1} />
  {/* the two company documents, on the words that name them */}
  <Sheet src="moa-2" h={880} at={68.2} to={70.6} z={1} from={{ x: 400, y: 520, s: 0.95, z: -120 }} steps={[[68.2, { x: 470, y: 512, r: 4, z: -120 }]]} /><Sheet src="moa-1" h={900} at={67.98} to={70.62} z={3} steps={[[67.98, { x: 372, y: 508, r: -1.4, ry: 6 }]]} shine={68.3} />
  <Sheet src="aoa-2" h={880} at={69.3} to={70.65} z={2} from={{ x: 1000, y: 520, s: 0.95, z: -120 }} steps={[[69.3, { x: 1140, y: 512, r: 4, z: -120 }]]} /><Sheet src="aoa-1" h={900} at={69.08} to={70.68} z={4} from={{ x: 700, y: 640, ry: -50, s: 0.35, z: -500 }} steps={[[69.08, { x: 1040, y: 508, r: 1, ry: -5 }]]} shine={69.4} />
</Scene3D>  <Tag x={490} y={950} from={34.05} to={35.35} size={34} tone="white">जवाफ पूरा पानामा</Tag><Tag x={1010} y={950} from={34.5} to={35.35} size={34} tone="gold">स्रोत अलग्गै</Tag>
  <Tag x={724} y={76} from={59.6} to={60.8} size={44}>AI ले लेख्दैछ…</Tag>
  <Tag x={374} y={950} from={61.1} to={62.35} size={36} tone="white">अदालतको ढाँचा</Tag><Tag x={740} y={950} from={61.35} to={62.35} size={36} tone="white">दफा र नजिर, नीलो रङमा</Tag><Tag x={1130} y={950} from={61.6} to={62.35} size={36} tone="gold">थाहा नभएको कुरा खाली</Tag>
  <Tag x={390} y={944} from={68.15} to={70.5} size={46}>प्रबन्धपत्र</Tag><Tag x={1056} y={944} from={69.24} to={70.5} size={46}>नियमावली</Tag></>;

export const Intro: React.FC<{ subtitles: boolean; sound: boolean }> = ({ subtitles, sound }) => { useFonts(); const t = useT();
  const away = Math.max(...AWAY.map(([a, b]) => Math.min(up(t, a, 0.5, ease), 1 - up(t, b, 0.5, ease))));
  const arrive = up(t, 17.46, 0.8, ease), lead = t < 18.3 ? { transform: `translate(${mix(236, 0, arrive)}px, ${mix(40, 0, arrive)}px) scale(${mix(0.78, 1, arrive)})`, opacity: up(t, 17.46, 0.3) } : undefined;
  return <AbsoluteFill style={{ background: "#050b1d" }}>
    <Backdrop pulse={[0.5, 13.12, ...PARTS, 105.6, 114]} />
    <LogoIn at={0} to={3.55}><KineticHello /></LogoIn>
    <Needs join={12.85} /><Platform from={13.05} to={17.48} />
    <Pulse at={[13.1, ...PARTS, 105.6]} />
    <div style={{ position: "absolute", inset: 0, ...lead }}><Stage segs={SEGS} end={105.95} away={away} /></div>
    {t < 107 && <Guide />}<Documents />
    <Steps at={13.35} to={105.4} /><Bridge /><CornerLogo from={17.7} to={105.5} early={18.19} />
    <Wall from={105.5} to={106.95} />
    <ClosingWindow /><Begin /><CornerLogo from={107.2} to={113.8} /><Finish />
    {subtitles && <Subtitles />}{sound && <Audio src={staticFile("introduction/audio/mix.wav")} />}
  </AbsoluteFill>; };

const KineticHello: React.FC = () => { const t = useT(); const w: [string, number, string?][] = [["HelloWokil मा", 1.04], ["तपाईंलाई", 1.85], ["स्वागत छ", 2.52, C.gold]]; const hi = up(t, 0.34, 0.45, back), off = up(t, 0.92, 0.22, ease); return <div style={{ position: "relative", marginTop: 44, display: "flex", gap: 26, fontFamily: FONT, fontWeight: 800, fontSize: 88, lineHeight: 1.3, color: "#fff", textShadow: "0 8px 40px rgba(0,5,30,.8)" }}><span style={{ position: "absolute", left: -300, right: -300, textAlign: "center", fontSize: 108, lineHeight: 1.06, color: C.gold, opacity: up(t, 0.34, 0.15) * (1 - off), transform: `translateY(${(1 - hi) * 50 - off * 60}px) scale(${mix(0.7, 1, hi)})` }}>नमस्कार!</span>{w.map(([s, a, c]) => <span key={s} style={{ color: c, opacity: up(t, a - 0.05, 0.16), transform: `translateY(${(1 - up(t, a - 0.05, 0.42, back)) * 46}px)` }}>{s}</span>)}</div>; };
const ClosingWindow: React.FC = () => { const t = useT(); if (t < 106.95 || t > 114.3) return null; const p = up(t, 106.95, 0.7, ease), z = up(t, 113.7, 0.55, ease);
  return <AbsoluteFill style={{ perspective: 2300 }}><div style={{ position: "absolute", left: WIN.x, top: WIN.y + 20, opacity: Math.min(1, p * 1.8) * (1 - z), transform: `translateZ(${mix(-900, 0, p) - z * 700}px) translateX(${z * 260}px) rotateY(${z * 38}deg) scale(${1 + Math.max(0, t - 107.6) * 0.0015})`, width: WIN.w }}>{W("closing", 107.4, 113.6)}</div></AbsoluteFill>; };
