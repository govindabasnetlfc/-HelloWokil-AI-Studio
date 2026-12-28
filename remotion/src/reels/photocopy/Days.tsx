import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Big as KBig, Bubble as KBubble, Clip, Dark, F, L, Tag as KTag, Tick, boing, ease, ramp, type Fx, type TypeStyle } from "./kit";
import type { How } from "./shot";
import { FACE, Person, PhoneInHand, mixFace, mixPose, ps, talk, track, walk, type Pose } from "./Person";
import { Charter, Clock, Counter, Monitor, NoticeBoard, OfficeBack, hipY } from "./Sets";
import { S, atFrom } from "./timing";

// Scene 04: two days in one office. Each sentence gets one calm picture: the message, day one at the counter, day two and the server.
export type Cut = { a: number; how: How; at?: [number, number]; type?: TypeStyle; punch?: number[]; half?: number; el: React.ReactNode };
// the kit's open-ended defaults (Infinity) can't be interpolated, so an end far past the film is always passed
const END = 99999;
export const Big: typeof KBig = (p) => <KBig out={END} {...p} />;
export const Bubble: typeof KBubble = (p) => <KBubble b={END} {...p} />;
export const Tag: typeof KTag = (p) => <KTag b={END} {...p} />;
export const np = (n: number | string) => String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[+d]);
export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, ...style }}>{children}</svg>;
export const Tx: React.FC<{ x: number; y: number; s: number; c?: string; w?: number; a?: "middle" | "start" | "end"; en?: boolean; children: React.ReactNode; o?: number }> = ({ x, y, s, c = L.ink, w = 800, a = "middle", en, children, o = 1 }) => <text x={x} y={y} fontSize={s} fill={c} fontWeight={w} textAnchor={a} fontFamily={en ? F.en : F.dev} opacity={o}>{children}</text>;
const d1 = (p: string) => atFrom(p, S.day1 - 6), d2 = (p: string) => atFrom(p, S.day2 - 6);
const T = { milayo: d1("मिलायो"), line: d1("लाइन"), balla: d1("बल्ल"), palo: d1("पालो"), euta: d1("एउटा"), doc: d1("Document"), pugena: d1("पुगेन"), gayo: d2("गयो"), server: d2("Server"), down: d2("Down") };
const DAY1 = T.line - 11, DAY2 = S.day2 + 2; // where the pictures change

// The day, top left, in the same place on both days: the page turns once.
const DayCard: React.FC<{ turnAt?: number; second?: boolean }> = ({ turnAt = END, second }) => {
  const f = useCurrentFrame(), k = ramp(f, turnAt, turnAt + 7, ease.in), m = ramp(f, turnAt + 7, turnAt + 15, ease.out), over = second && f >= turnAt + 7;
  return (
    <div style={{ position: "absolute", left: 54, top: 226, height: 150, padding: "0 40px", borderRadius: 28, background: L.ivory, boxShadow: "0 22px 50px -20px rgba(5,11,24,.5)", display: "flex", alignItems: "center", gap: 26, fontFamily: F.en, fontWeight: 800, fontSize: 104, letterSpacing: -3, color: L.ink }}>
      DAY<span style={{ display: "inline-block", minWidth: 124, color: L.red, transform: `perspective(700px) rotateX(${over ? (1 - m) * -88 : k * 88}deg)` }}>{over ? "02" : "01"}</span>
    </div>
  );
};

// ---------- 1. the message, on a rooftop at first light (real Kathmandu behind him) ----------
const Leave: React.FC = () => {
  const f = useCurrentFrame(), a = S.day1, send = T.milayo - 1, reply = T.milayo + 9;
  const words = ["आज", "सरकारी", "काम", "छ,", "Leave", "चाहियो।"], shown = words.filter((_, i) => f >= a + 1 + i * 4.2), sent = boing(f, send, 11), rep = boing(f, reply, 11), open = ramp(f, a - 8, a + 6, ease.out);
  const tap = f < send + 2 ? Math.max(0, Math.sin((f - a) * 1.75)) : 0, up = ramp(f, reply + 2, reply + 16, ease.inOut);
  const look = ps({ n: { x: 46, y: 104 + tap * 4, b: -1, h: "grip", a: -158 + tap * 4 }, nod: 11 - tap, lean: Math.sin(f / 13) * 0.8, tilt: 1 }), lift = ps({ n: { x: 58, y: 142, b: -1, h: "grip", a: -128 }, nod: -3, lean: -2, hturn: 0.55 });
  return (
    <AbsoluteFill style={{ background: L.navy }}>
      <Clip src="emergency-response/kathmandu-aerial-rooftops-hills-morning.mp4" a={a - 10} b={DAY1 + 14} from={2} zoom={[1.06, 1.14]} pos="62% 50%" grade="warm" blur={3} />
      <Dark top={0.3} bottom={0.72} />
      <Svg><Person id="lv" f={f} x={286} y={1490} s={2.42} shadow={false} pose={mixPose(look, lift, up)} face={mixFace(FACE.look, FACE.hope, up)} propN={<PhoneInHand on={sent ? "#bff0d8" : "#dfeaff"} />} /></Svg>
      <div style={{ position: "absolute", left: 492, top: 560, width: 540, height: 800, transformOrigin: "-20% 90%", transform: `scale(${0.3 + 0.7 * open}) rotate(${(1 - open) * -14 + 2.5}deg)`, opacity: open, borderRadius: 46, background: "#eef2f8", overflow: "hidden", boxShadow: "0 50px 100px -30px rgba(0,0,0,.75), 0 0 0 10px #10141d" }}>
        <div style={{ height: 118, background: "#14315f", display: "flex", alignItems: "center", gap: 20, padding: "0 30px", color: "#fff", fontFamily: F.en, fontWeight: 800, fontSize: 40 }}><div style={{ width: 66, height: 66, borderRadius: 33, background: "#5d86c9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>HR</div>Office HR</div>
        {sent > 0 && <div style={{ position: "absolute", right: 24, top: 168, width: 420, padding: "18px 26px 22px", borderRadius: "30px 30px 8px 30px", background: "#cdf3dc", fontFamily: F.dev, fontWeight: 700, fontSize: 46, lineHeight: 1.3, color: L.ink, transformOrigin: "100% 100%", transform: `translateY(${(1 - Math.min(1, sent)) * 330}px) scale(${0.6 + 0.4 * sent})` }}>आज सरकारी काम छ,<br />Leave चाहियो।<svg width={46} height={26} style={{ position: "absolute", right: 16, bottom: 10 }}><path d="M 3 13 L 11 21 L 26 4 M 18 18 L 21 21 L 37 4" fill="none" stroke={L.blue} strokeWidth={4} strokeLinecap="round" /></svg></div>}
        {rep > 0 && <div style={{ position: "absolute", left: 24, top: 400, padding: "16px 30px 20px", borderRadius: "30px 30px 30px 8px", background: "#fff", fontFamily: F.dev, fontWeight: 700, fontSize: 46, color: L.ink, transformOrigin: "0 100%", transform: `scale(${rep})`, boxShadow: "0 8px 22px -12px rgba(5,11,24,.5)" }}>ठिक छ।</div>}
        <div style={{ position: "absolute", left: 20, right: 20, bottom: 24, minHeight: 92, borderRadius: 34, background: "#fff", padding: "14px 96px 16px 28px", boxSizing: "border-box", fontFamily: F.dev, fontWeight: 700, fontSize: 42, lineHeight: 1.3, color: sent ? L.dim : L.ink }}>{sent ? "Message" : shown.join(" ")}{!sent && <span style={{ display: "inline-block", width: 4, height: 40, marginLeft: 6, verticalAlign: "middle", background: L.blue, opacity: f % 10 < 6 ? 1 : 0 }} />}
          <div style={{ position: "absolute", right: 12, bottom: 12, width: 70, height: 70, borderRadius: 35, background: L.green, transform: `scale(${1 - 0.22 * Math.max(0, 1 - Math.abs(f - send) / 4)})` }}><svg width={70} height={70}><path d="M 22 21 L 52 35 L 22 49 L 27 35 Z" fill="#fff" /></svg></div></div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. day one, one picture: the line, his turn, and one paper short ----------
const SearchFolder: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => {
  const on = f >= a && f < b, k = (f - a) / 11;
  return (
    <g transform="rotate(4 0 20)">
      <rect x={-62} y={-10} width={120} height={140} rx={7} fill="#2f6fc0" />
      {[4, 3, 2, 1, 0].map((i) => { const u = on ? ((k - i * 0.5) % 2.5 + 2.5) % 2.5 : 9, r = u < 1 ? Math.sin(u * Math.PI) * -40 : 0; return <g key={i} transform={`translate(0 ${-i * 2}) rotate(${r} -54 124)`}><rect x={-52 + i} y={-22 - i * 2} width={100} height={138} rx={2} fill={i % 2 ? "#fbfaf5" : "#edf0f5"} stroke="#c3cad8" /><path d={`M ${-40 + i} 4 H 30 M ${-40 + i} 20 H 38 M ${-40 + i} 36 H 18 M ${-40 + i} 52 H 34 M ${-40 + i} 68 H 26`} stroke="#9aa6ba" strokeWidth={4} strokeLinecap="round" /></g>; })}
      <path d="M -62 70 H 58 V 123 Q 58 130 51 130 H -55 Q -62 130 -62 123 Z" fill="#3f86dd" /><path d="M -62 70 H 58" stroke="#8fc0ff" strokeWidth={3} />
    </g>
  );
};
const DayOne: React.FC = () => {
  const f = useCurrentFrame(), s = 1.3, hy = hipY(s), go = T.balla + 8, len = 34, x0 = 376, x1 = 556;
  const wp = ramp(f, go, go + len, (t) => t), steps = ((x1 - x0) / (78 * s)) * wp, walking = f >= go && f < go + len;
  const rum = Math.sin(f * 0.4), br = Math.sin(f / 11);
  const wait: Pose = ps({ lean: -2 + br * 0.8, nod: 6, tilt: br, n: { x: 30, y: 150, b: -1, h: "grip", a: -14 } });
  const hold: Pose = ps({ lean: 2, nod: 0, n: { x: 34, y: 142, b: -1, h: "grip", a: -14 }, f: { x: 74, y: 110, b: -1, h: "open", a: -70 } });
  const dig: Pose = ps({ lean: 5, nod: 16, tilt: rum * 1.2, n: { x: 34, y: 140, b: -1, h: "grip", a: -14 }, f: { x: 24 + rum * 20, y: 128 + Math.cos(f * 0.34) * 10, b: -1, h: "grip", a: 20 + rum * 12 } });
  const sad: Pose = ps({ lean: -3, nod: 14, tilt: 5, hy: 8, n: { x: 20, y: 172, b: -1, h: "grip", a: -8 }, f: { x: 22, y: 214, b: -1, h: "rest" } });
  let pose: Pose = wait;
  if (f >= go) pose = mixPose(mixPose(wait, walk(steps, { n: { x: 30, y: 150, b: -1, h: "grip", a: -14 } }), ramp(f, go, go + 6)), hold, walking ? ramp(f, go + len - 8, go + len) : 1);
  pose = mixPose(pose, dig, ramp(f, T.euta + 8, T.euta + 20, ease.inOut)); pose = mixPose(pose, sad, ramp(f, T.pugena + 2, T.pugena + 16, ease.inOut));
  const face = track(f, [[0, FACE.tired], [go - 4, FACE.hope, 10], [T.euta + 8, FACE.worry, 10], [T.pugena + 2, FACE.tired, 12]] as [number, typeof FACE.look, number?][], mixFace);
  const z = ramp(f, go, go + 58, ease.inOut), k = 1 + 0.24 * z, cx = 560 - 249 * z, cy = 715 + 85 * z, speak = f >= T.euta && f < T.pugena + 10 ? 0.25 + 0.25 * Math.sin(f * 0.8) : 0;
  return (
    <AbsoluteFill style={{ background: L.cream }}>
      <Svg>
        <g transform={`translate(${cx} ${cy}) scale(${k}) translate(-560 -619)`}>
          <OfficeBack f={f} clock={490 + (f - DAY1) * 0.8} token={f >= T.balla + 2 ? "४७" : "४६"} dusk={0} fan={false} />
          <Person id="t-o" look="officer" f={f} seed={4} x={934} y={1060} s={1.3} flip hideLegs pose={track(f, [[0, ps({ nod: 9, n: { x: 50, y: 152, b: -1, h: "rest" }, f: { x: 60, y: 150, b: -1, h: "rest" } })], [T.euta - 4, ps({ nod: -1, lean: 3, n: { x: 74, y: 108, b: -1, h: "open", a: -96 }, f: { x: 60, y: 150, b: -1, h: "rest" } }), 14]] as [number, Pose, number?][], mixPose)} face={talk(FACE.flat, speak)} />
          <Counter><Monitor x={880} y={920} s={0.95} back /></Counter>
          <Person id="t-d" look="didi" f={f} seed={7} x={26} y={hipY(1.2)} s={1.2} pose={ps({ lean: Math.sin(f / 13) * 1.2, nod: 4 })} face={FACE.tired} />
          <Person id="t-b" look="baje" f={f} seed={9} x={202} y={hipY(1.2)} s={1.2} pose={ps({ lean: Math.sin(f / 12 + 2) * 1.4, nod: 5 })} face={FACE.tired} />
          <Person id="t-c" f={f} x={x0 + (x1 - x0) * wp} y={hy} s={s} pose={pose} face={face} propN={<SearchFolder f={f} a={T.euta + 14} b={T.pugena + 8} />} />
        </g>
      </Svg>
      <DayCard />
      <Bubble a={T.euta} text={"एउटा Document\nपुगेन।"} size={56} tail="right" style={{ left: 500, top: 584 }} />
    </AbsoluteFill>
  );
};

// ---------- 3. day two, one picture: he comes back with everything, and the screen goes down ----------
const ServerDown: React.FC = () => {
  const f = useCurrentFrame(), a = DAY2, put = T.gayo - 4, near = ramp(f, a - 8, put, ease.inOut), dn = ramp(f, T.server, T.server + 10), s = 1.35 + 0.7 * near, y = 1092 + 288 * near, st = (f - a) * 0.082;
  const mv = 1 - ramp(f, put - 8, put), step = Math.abs(Math.sin(st * Math.PI)) * 8 * mv, sway = Math.sin(st * Math.PI) * 2.2 * mv;
  const pose = track(f, [
    [0, ps({ turn: 0.12, tilt: sway, lean: sway * 0.5, hy: -step, n: { x: -10 + sway * 6, y: 206, b: -1, h: "rest" }, f: { x: -26, y: 146, b: 1, h: "grip", a: 60 } })],
    [put - 6, ps({ turn: 0.1, lean: 2, nod: -2, n: { x: -46, y: 184, b: -1, h: "rest", a: -10 }, f: { x: 46, y: 184, b: 1, h: "rest", a: 10 } }), 14],
    [T.down + 6, ps({ turn: 0.14, lean: -1, nod: 9, tilt: 4, hy: 6, n: { x: -40, y: 186, b: -1, h: "rest", a: -8 }, f: { x: 42, y: 186, b: 1, h: "rest", a: 8 } }), 22],
  ] as [number, Pose, number?][], mixPose);
  const face = track(f, [[0, FACE.hope], [T.down - 6, FACE.look, 8], [T.down + 8, FACE.tired, 14]] as [number, typeof FACE.look, number?][], mixFace);
  return (
    <AbsoluteFill style={{ background: L.cream }}>
      <Svg>
        <rect width={1080} height={1920} fill={L.cream} /><rect y={900} width={1080} height={420} fill={L.mint} /><rect y={888} width={1080} height={14} fill={L.mintDeep} /><path d="M 0 1290 H 1080 V 1920 H 0 Z" fill="#cbb899" />
        {/* the entrance, with daylight, and the line behind him */}
        <rect x={680} y={400} width={330} height={892} fill={L.woodDeep} /><g transform="translate(40 0)"><rect x={660} y={420} width={290} height={872} fill="#d9eef8" /><path d="M 660 900 L 760 820 L 850 870 L 950 790 V 1292 H 660 Z" fill="#b9cfd6" /><path d="M 660 1292 V 1080 H 730 V 1030 H 800 V 1100 H 880 V 1050 H 950 V 1292 Z" fill="#c98663" opacity={0.75} /></g><path d="M 845 420 V 1292" stroke={L.woodDeep} strokeWidth={10} />
        <Clock x={590} y={560} r={56} m={622 + (f - a) * 0.5} /><NoticeBoard x={42} y={660} w={210} /><Charter x={474} y={650} w={170} />
        {(["didi", "worker", "baje"] as const).map((w, i) => <Person key={w} id={`sd-${w}`} look={w} f={f} seed={i + 3} x={[470, 1000, 330][i]} y={[1000, 1030, 1010][i]} s={[1, 1.08, 1.02][i]} flip={i === 1} dim={0.08} pose={ps({ turn: 0.25, lean: Math.sin(f / (12 + i) + i) * 1.4, nod: 4 })} face={mixFace(FACE.tired, FACE.annoyed, dn)} />)}
        <Person id="sd-c" f={f} x={760} y={y} s={s} pose={pose} face={face} shadow={false} propF={f < put ? <g transform="rotate(-60 0 20)"><rect x={-56} y={-8} width={112} height={140} rx={8} fill="#2f6fc0" /><rect x={-34} y={26} width={68} height={24} fill="#fff" /></g> : undefined} />
        {/* counter top and his folder on it */}
        <path d="M -20 1398 H 1100 V 1470 H -20 Z" fill="#c48b55" /><rect y={1466} width={1080} height={460} fill={L.wood} /><rect y={1466} width={1080} height={16} fill={L.woodDeep} opacity={0.7} />
        {f >= put && (() => { const p = ramp(f, put, put + 9, ease.out); return <g opacity={ramp(f, put, put + 3)} transform={`translate(${800} ${1360 + p * 40})`}><path d="M -140 -22 L 140 -22 L 172 44 L -172 44 Z" fill="#3f86dd" /><path d="M -120 -34 L 122 -34 L 150 24 L -148 24 Z" fill="#fbfaf5" /><path d="M -100 -22 H 104 M -108 -8 H 90 M -118 6 H 122" stroke="#aab4c6" strokeWidth={5} /><path d="M -172 44 H 172 V 54 H -172 Z" fill="#255a9f" /></g>; })()}
        <Monitor x={48} y={986} s={2.36}>
          <rect x={4} y={4} width={204} height={22} fill="#1c4f94" /><Tx x={106} y={20} s={12} c="#fff">सेवा प्रणाली</Tx><g transform={`translate(106 66) rotate(${f * 6})`}><circle r={17} fill="none" stroke="#c6d5ec" strokeWidth={6} /><path d="M 0 -17 A 17 17 0 0 1 17 0" fill="none" stroke={L.blue} strokeWidth={6} strokeLinecap="round" /></g><Tx x={106} y={112} s={17} en>Server …</Tx>
          {dn > 0 && <g opacity={dn}><rect x={4} y={4} width={204} height={130} rx={4} fill="#2a0a12" /><path d="M 106 16 L 132 60 H 80 Z" fill="none" stroke={L.red} strokeWidth={5.5} strokeLinejoin="round" /><path d="M 106 32 V 46 M 106 52 V 53" stroke={L.red} strokeWidth={5.5} strokeLinecap="round" /><Tx x={106} y={90} s={27} c="#fff" en>SERVER</Tx><Tx x={106} y={123} s={35} c="#ff5a68" en>DOWN</Tx></g>}
        </Monitor>
      </Svg>
      {/* everything he was told to bring is there */}
      <Tick a={put + 8} s={104} style={{ position: "absolute", left: 936, top: 1296 }} />
      <DayCard second turnAt={S.day2 + 4} />
      <Tag style={{ left: 54, top: 1486 }} size={29}>दृश्यात्मक प्रस्तुति</Tag>
    </AbsoluteFill>
  );
};

export const daysShots = (): Cut[] => [
  { a: S.day1, how: "stack", el: <Leave /> },
  { a: DAY1, how: "fade", half: 9, el: <DayOne /> },
  { a: DAY2, how: "fade", half: 7, el: <ServerDown /> },
];
export const daysFx = (): Fx[] => [
  ...[0, 2, 4].map((i) => ({ f: Math.round(S.day1 + 1 + i * 4.2), s: "key", v: 0.4 })), { f: T.milayo - 1, s: "upload", v: 0.6 }, { f: T.milayo + 9, s: "pop", v: 0.5 },
  { f: T.balla + 1, s: "token", v: 0.6 }, { f: T.balla + 20, s: "step", v: 0.5 }, { f: T.balla + 36, s: "step", v: 0.5 },
  { f: T.euta, s: "pop", v: 0.5 }, { f: T.euta + 16, s: "folder", v: 0.6 },
  { f: S.day2 + 6, s: "flip", v: 0.7 }, { f: S.day2 + 18, s: "step", v: 0.45 }, { f: S.day2 + 30, s: "step", v: 0.45 }, { f: T.gayo - 2, s: "thud", v: 0.4 }, { f: T.gayo + 5, s: "confirm", v: 0.5 }, { f: T.server, s: "error", v: 0.5 },
];
