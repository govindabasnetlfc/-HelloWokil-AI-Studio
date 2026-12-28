import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Clip, Dark, F, L, Tick, boing, ease, isEn, ramp, rand, type Fx } from "./kit";
import { FACE, Person, PhoneInHand, mixFace, mixPose, ps, track, walk, type Look, DH } from "./Person";
import { Files, GovBuilding, Monitor, Shelf, WallCal } from "./Sets";
import { S, atFrom } from "./timing";
import { Big, Tag, type CutB } from "./World";

// Scene 09: an empty office system and a local team that can build it; the missing link; the proposed service; what each side would gain.
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const T: React.FC<{ x: number; y: number; s: number; c?: string; w?: number; a?: "middle" | "start" | "end"; children: string }> = ({ x, y, s, c = L.ink, w = 800, a = "middle", children }) => <text x={x} y={y} fontSize={s} fill={c} fontWeight={w} textAnchor={a} fontFamily={isEn(children) ? F.en : F.dev}>{children}</text>;
const G: React.FC<{ x: number; y: number; s: number; r?: number; o?: number; children: React.ReactNode }> = ({ x, y, s, r = 0, o = 1, children }) => (s <= 0.001 ? null : <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>{children}</g>);
const Ok: React.FC<{ x: number; y: number; a: number; r?: number }> = ({ x, y, a, r = 34 }) => { const f = useCurrentFrame(), p = boing(f, a, 12); return <G x={x} y={y} s={p * (r / 34)}><circle r={34} fill={L.green} stroke="#fff" strokeWidth={5} /><path d="M -15 1 L -4 12 L 17 -11" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></G>; };
const DEV2: Look = { skin: "#c78d63", skinSh: "#a56c46", lip: "#a24e47", hair: "bun", hairC: "#1a171c", hairHi: "#40363f", lash: true, glasses: false, top: "kurta", c1: "#2f7f6d", c1Sh: "#1f5c4e", c2: "#fff3dc", leg: "#efe6d2", legSh: "#cdc1a7", shoe: "#8a3b34", shawlD: DH.classic, tika: true };
const DEV3: Look = { skin: "#a86e49", skinSh: "#865233", lip: "#7e4535", hair: "crop", hairC: "#19181d", hairHi: "#3c3a44", beard: 0.6, mous: 0.7, top: "istkot", c1: "#5a4636", c1Sh: "#3f3026", c2: "#dfe9f7", leg: "#41434f", legSh: "#2d2f39", shoe: "#ffffff", topi: DH.blue };

// ---------- 09a a quiet moment over the valley ----------
export const Think: React.FC = () => {
  const a = S.think;
  return (
    <AbsoluteFill style={{ background: L.night }}>
      <Clip src="silicon-valley/kathmandu-aerial-rise-rooftops-swayambhu-hill.mp4" a={a - 12} b={a + 80} from={2} rate={0.7} zoom={[1.16, 1.05]} pos="62% 50%" grade="cool" />
      <Dark top={0.72} all={0.3} bottom={0.7} />
      <Big rows={[[["अब", a + 4], ["एउटा", atFrom("एउटा", a)], ["कुरा", atFrom("कुरा", a)]], [["सोचौँ", atFrom("सोचौँ", a), L.yellow], ["त।", atFrom("त", a), L.yellow]]]} top={560} size={[112, 148]} gap={0.22} />
    </AbsoluteFill>
  );
};

// ---------- 09b the office that needs a system, the team that can build it ----------
export const gapCues = () => {
  const a = atFrom("एकातिर", S.think) - 4;
  return { a, gov: atFrom("सरकारी", a), sys: atFrom("System", a), make: atFrom("बनाउन", a), left: atFrom("बाँकी", a), turn: atFrom("अर्कोतिर", a) - 3, build: atFrom("त्यही", a), can: atFrom("सक्ने", a), np: atFrom("नेपाली IT", a), st: atFrom("Startup", a), inv: atFrom("Investment", a), proj: atFrom("Project", a), no: atFrom("नपाएर", a), hard: atFrom("संघर्ष", a), end: S.build };
};
const BLK = [[0, 0, 92, 34, "#2f6fd6"], [98, 0, 92, 34, "#17B978"], [0, 40, 58, 74, "#f4b740"], [64, 40, 126, 34, "#e4483f"], [64, 80, 126, 34, "#5b7fc4"]] as const;
export const Gap: React.FC = () => {
  const f = useCurrentFrame(), c = gapCues(), d = ramp(f, c.turn, c.turn + 14, ease.inOut), dv = lerp(1190, 760, d), k = lerp(1.62, 1, d), cx = lerp(700, 540, d), on = ramp(f, c.turn + 4, c.turn + 14), fall = ramp(f, c.left, c.left + 12, ease.in), end = ramp(f, c.no, c.no + 10);
  // the data packet leaves the team's screen, reaches the missing links and drops
  const run = (s: number) => ramp(f, s, s + 15, ease.inOut), p1 = run(c.proj - 6), p2 = run(c.hard - 6), pk = f < c.hard - 6 ? p1 : p2, drop = f < c.hard - 6 ? ramp(f, c.proj + 10, c.proj + 24, ease.in) : ramp(f, c.hard + 10, c.hard + 24, ease.in);
  const pos: [number, number] = pk < 0.55 ? [lerp(700, 1030, pk / 0.55), 1150] : pk < 0.85 ? [1030, lerp(1150, 760, (pk - 0.55) / 0.3)] : [lerp(1030, 968, (pk - 0.85) / 0.15), 760];
  const off = ps({ n: { x: 70, y: 132, b: -1, h: "rest", a: -70 }, f: { x: 60, y: 130, b: -1, h: "rest", a: -70 } });
  const oPose = track(f, [[c.a, off], [c.sys - 4, ps({ n: { x: 122, y: 56, b: -1, h: "point", a: -96 }, f: { x: 40, y: 150, b: -1, h: "rest", a: -60 } }), 10], [c.left - 2, ps({ n: { x: 112, y: 92, b: -1, h: "open", a: -118 }, f: { x: -60, y: 110, b: 1, h: "open", a: 100 }, tilt: 5 }), 10]], mixPose);
  const type = (i: number) => ({ x: 74 + 9 * Math.sin(f * 0.9 + i * 2), y: 118 + 5 * Math.cos(f * 1.3 + i), b: -1 as const, h: "rest" as const, a: -76 });
  const work = ps({ n: type(0), f: type(1), nod: 7, lean: 3 }), dPose = track(f, [[c.a, work], [c.can - 3, ps({ n: { x: 108, y: 10, b: -1, h: "open", a: -140 }, f: type(1), lean: 0 }), 11], [c.inv - 4, ps({ n: { x: 146, y: -62, b: -1, h: "open", a: -150 }, f: { x: 60, y: 130, b: -1, h: "rest", a: -70 }, tilt: -7 }), 13], [c.no, ps({ n: { x: 46, y: 150, b: -1, h: "rest", a: -40 }, f: { x: 50, y: 140, b: -1, h: "rest", a: -50 }, nod: 12, hy: 6 }), 14], [c.hard - 2, ps({ n: { x: 78, y: 118, b: -1, h: "rest", a: -76 }, f: { x: 70, y: 116, b: -1, h: "rest", a: -76 }, nod: 8 }), 9]], mixPose);
  const dFace = track(f, [[c.a, FACE.look], [c.can - 2, FACE.smile, 8], [c.inv - 4, FACE.hope, 8], [c.no, FACE.worry, 8], [c.hard, FACE.tired, 10]], mixFace);
  const slot = (x: number, w: number, a: number, t: string) => { const p = boing(f, a, 13), pulse = 0.5 + 0.5 * Math.sin((f - a) / 3.4); return <G x={x + w / 2} y={760} s={p}><rect x={-w / 2} y={-46} width={w} height={92} rx={46} fill="#2a0f18" stroke={L.red} strokeWidth={6 + 3 * pulse * end} strokeDasharray="20 13" strokeDashoffset={f} /><T x={0} y={17} s={49} c="#fff">{t}</T></G>; };
  return (
    <AbsoluteFill style={{ background: L.ink }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs><clipPath id="gpt"><rect width={1080} height={dv} /></clipPath><clipPath id="gpb"><rect y={dv} width={1080} height={1920} /></clipPath></defs>
        <g clipPath="url(#gpt)">
          <rect width={1080} height={1920} fill={L.cream} /><rect y={dv - 330 * k} width={1080} height={900} fill={L.mint} /><rect y={dv - 336 * k} width={1080} height={11} fill={L.mintDeep} />
          <g transform={`translate(540 ${dv}) scale(${k}) translate(${-cx} -760)`}>
            <Shelf x={40} y={430} w={250} rows={3} rh={104} />
            <Person id="gofs" look="officer" f={f} x={846} y={722} s={0.98} flip hideLegs shadow={false} pose={oPose} face={track(f, [[c.a, FACE.calm], [c.left, FACE.tired, 8]], mixFace)} />
            <rect x={330} y={650} width={780} height={26} rx={6} fill="#c48b55" /><rect x={346} y={676} width={760} height={120} fill={L.wood} /><g transform="translate(958 652)"><Files x={0} y={0} w={110} h={96} seed={9} /></g>
            <Monitor x={410} y={424} s={1.28}><g transform="translate(10 11)">{BLK.map(([x, y, w, h], i) => { const p = ramp(f, c.sys + i * 4, c.sys + i * 4 + 6) , q = fall * (60 + rand(i) * 40); return <rect key={i} x={x} y={y + q} width={w} height={h} rx={5} fill="none" stroke={f > c.left ? "#c0566a" : "#6f8fc6"} strokeWidth={4} strokeDasharray="9 7" opacity={p * (1 - fall * 0.65)} transform={`rotate(${fall * (rand(i * 3) - 0.5) * 34} ${x + w / 2} ${y + h / 2})`} />; })}{f > c.left + 8 && <g transform="translate(94 56)"><circle r={24} fill={L.red} /><path d="M 0 -12 V 3 M 0 12 V 13" stroke="#fff" strokeWidth={7} strokeLinecap="round" /></g>}</g></Monitor>
          </g>
          <rect width={1080} height={400} fill="url(#gpg)" /><defs><linearGradient id="gpg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#0c2a5c" /><stop offset=".84" stopColor="#0c2a5c" stopOpacity=".95" /><stop offset="1" stopColor="#0c2a5c" stopOpacity="0" /></linearGradient></defs>
        </g>
        <g clipPath="url(#gpb)">
          <rect width={1080} height={1920} fill="#0f2450" /><rect y={760} width={1080} height={740} fill="#1a3a78" /><rect y={1500} width={1080} height={420} fill="#0a1a3b" />
          {[0, 1, 2].map((i) => <g key={i} transform={`translate(${150 + i * 390} 1000)`}><path d="M 0 -240 V 0" stroke="#0a1a3b" strokeWidth={5} /><path d="M -40 0 C -36 -34 36 -34 40 0 Z" fill="#ffcf5c" /><path d="M -40 0 L -130 420 H 130 L 40 0 Z" fill="#ffe6a3" opacity={0.09 * on} /></g>)}
          {/* the finished system on their wall */}
          <g transform="translate(540 1134)"><rect x={-206} y={-128} width={412} height={262} rx={16} fill="#0a1020" stroke="#456fb8" strokeWidth={5} /><rect x={-192} y={-114} width={384} height={234} rx={8} fill={f >= c.can ? "#e9fff5" : "#eaf2ff"} />{BLK.map(([x, y, w, h, col], i) => { const p = boing(f, c.build + i * 6, 12); return <G key={i} x={-176 + (x + w / 2) * 1.85} y={-100 + (y + h / 2) * 1.84} s={p}><rect x={(-w / 2) * 1.8} y={(-h / 2) * 1.76} width={w * 1.8} height={h * 1.76} rx={8} fill={col} /><rect x={(-w / 2) * 1.8 + 12} y={-6} width={w * 0.95} height={9} rx={4} fill="#fff" opacity={0.85} /></G>; })}<Ok x={186} y={-112} a={c.can} r={40} /></g>
          <clipPath id="gd2c"><rect width={1080} height={1400} /></clipPath><g clipPath="url(#gd2c)"><Person id="gd2" look={DEV2} f={f} seed={3} x={868} y={1424} s={1.1} flip hideLegs shadow={false} pose={track(f, [[c.a, ps({ n: type(2), f: type(3), nod: 6 })], [c.can, ps({ n: { x: 60, y: 60, b: -1, h: "fist", a: -160 }, f: type(3) }), 9], [c.no + 3, ps({ n: { x: 60, y: 140, b: -1, h: "rest", a: -60 }, f: { x: 50, y: 140, b: -1, h: "rest", a: -60 }, nod: 9 }), 12]], mixPose)} face={track(f, [[c.a, FACE.look], [c.can, FACE.smile, 8], [c.no + 3, FACE.worry, 8]], mixFace)} /></g>
          <Person id="gd1" look="dev" f={f} x={206} y={1424} s={1.16} hideLegs shadow={false} pose={dPose} face={dFace} />
          <rect x={0} y={1392} width={1080} height={26} fill="#d9a066" /><rect x={24} y={1418} width={1032} height={82} fill="#8a5a34" />
          {[[330, 0], [650, 1]].map(([x, i]) => <g key={i} transform={`translate(${x} 1392)`}><path d={i ? "M 100 0 L 126 -92 H 20 L 0 0 Z" : "M 0 0 L -26 -92 H 80 L 100 0 Z"} fill="#c9d1de" /><circle cx={i ? 62 : 38} cy={-46} r={10} fill="#fff" /><rect x={-10} y={-6} width={120} height={8} rx={4} fill="#9aa5b8" /></g>)}
          <rect y={dv} width={1080} height={1200} fill="#050b18" opacity={0.86 * (1 - on)} />
        </g>
        {/* the cable between them: two links are missing */}
        <g opacity={ramp(f, c.st + 4, c.st + 12)}>
          <path d="M 746 1150 H 1010 Q 1030 1150 1030 1130 V 780 Q 1030 760 1010 760 H 964" fill="none" stroke="#061022" strokeWidth={24} strokeLinecap="round" /><path d="M 746 1150 H 1010 Q 1030 1150 1030 1130 V 780 Q 1030 760 1010 760 H 964" fill="none" stroke={L.greenHi} strokeWidth={9} strokeLinecap="round" strokeDasharray="18 14" strokeDashoffset={-f * 2.4} />
          <path d="M 302 760 H 330 M 318 760 Q 306 760 306 740 V 590 Q 306 570 326 570 H 404" fill="none" stroke="#061022" strokeWidth={24} strokeLinecap="round" /><path d="M 318 760 Q 306 760 306 740 V 590 Q 306 570 326 570 H 404" fill="none" stroke="#7a86a0" strokeWidth={9} strokeLinecap="round" />
        </g>
        <rect y={dv - 7} width={1080} height={14} fill="#fff" opacity={1 - ramp(f, c.inv, c.inv + 8) * 0.75} />
        {slot(338, 316, c.inv, "Investment")}{slot(686, 262, c.proj, "Project")}
        {pk > 0 && drop < 1 && <G x={pos[0] - drop * 40} y={pos[1] + drop * drop * 300} s={1} r={drop * -160} o={1 - Math.max(0, drop - 0.6) / 0.4}><rect x={-34} y={-26} width={68} height={52} rx={10} fill={drop > 0 ? "#ff8a96" : L.greenHi} stroke="#fff" strokeWidth={5} /><path d="M -16 -6 H 16 M -16 8 H 8" stroke="#0b1a35" strokeWidth={6} strokeLinecap="round" /></G>}
      </svg>
      <Big rows={[[["सरकारी", c.gov, "#fff"], ["कार्यालय", c.gov + 5, "#fff"]], [["System", c.sys, L.yellow], ["बनाउन", c.make, L.yellow], ["बाँकी", c.left, L.yellow]]]} top={200} left={56} align="left" size={[70, 66]} />
      <Big rows={[[["नेपाली", c.np, "#fff"], ["IT Startup", atFrom("IT", c.np), "#fff"]]]} top={812} left={56} align="left" size={70} st="slam" />
      <div style={{ position: "absolute", left: 56, top: 906, display: "flex", gap: 20 }}>{[["Skilled Team", c.can], ["Technology", c.np]].map(([t, a]) => { const p = boing(f, a as number, 13); return p > 0 && <div key={t} style={{ transform: `scale(${p})`, background: "rgba(255,253,248,.96)", color: L.ink, borderRadius: 22, padding: "6px 22px 9px 14px", display: "flex", alignItems: "center", gap: 12, fontFamily: F.en, fontWeight: 800, fontSize: 38 }}><Tick a={(a as number) + 3} s={42} />{t}</div>; })}</div>
      <Tag tone="red" size={38} a={c.inv + 4} style={{ left: 40, top: 728 }}>तर चाहिएको</Tag>
    </AbsoluteFill>
  );
};

// ---------- 09c the proposed service: one long screen, one camera, one application travelling through it ----------
export const dashCues = () => { const a = S.build, w = (p: string) => atFrom(p, a); return { a, id: w("यस्तै") + 6, ok: w("काममा"), docs: w("काममा") + 5, fill: w("सरकारले"), s2: w("लगानी") - 5, send: w("लगानी"), track: w("गरेर") - 3, date: w("गरेर") + 5, bell: w("गरेर") + 12, s3: w("नेपाली IT") + 9, why: w("IT Company") - 1, claim: w("Company") - 4, paid: w("Company") + 3, end: w("प्रतिस्पर्धामार्फत") - 4 }; };
const ST = 1090; // height of one stop
const Lab: React.FC<{ x: number; y: number; a: number; t: string; s?: number }> = ({ x, y, a, t, s = 56 }) => { const f = useCurrentFrame(), p = ramp(f, a - 2, a + 5); return <g opacity={0.34 + 0.66 * p}><T x={x} y={y} s={s} a="start" c={L.ink}>{t}</T></g>; };
const Pane: React.FC<{ y: number; h: number; lit: number }> = ({ y, h, lit }) => <rect x={96} y={y} width={924} height={h} rx={40} fill="#fff" stroke={lit > 0.5 ? L.green : "#d5dcea"} strokeWidth={lit > 0.5 ? 6 : 3} />;
export const Dash: React.FC = () => {
  const f = useCurrentFrame(), c = dashCues(), m1 = ramp(f, c.s2 - 5, c.s2 + 6, ease.inOut), m2 = ramp(f, c.s3 - 5, c.s3 + 6, ease.inOut), cam = (m1 + m2) * ST, tilt = (Math.sin(Math.PI * m1) - Math.sin(Math.PI * m2)) * 2.4, on = (a: number, d = 8) => ramp(f, a, a + d);
  // the thread: how far the application has come (0..3 stops)
  const go = interp(f, [c.a, c.fill + 6, c.s2 + 6, c.bell, c.s3 + 6, c.paid], [0.16, 0.84, 1.16, 1.84, 2.16, 2.8]), press = (a: number) => Math.max(0, 1 - Math.abs(f - a) / 4);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(1200px 1300px at 50% 46%, #1d4c96 0%, #0c2454 55%, #060f26 100%)", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `perspective(2600px) rotateX(${tilt * 3}deg) rotate(${tilt * 0.6}deg)`, transformOrigin: "50% 50%" }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(0 ${360 - cam})`}>
            <rect x={22} y={-20} width={1036} height={ST * 3 + 40} rx={56} fill="#eef3fb" /><path d={`M 58 60 V ${ST * 3 - 60}`} stroke="#c3cfe4" strokeWidth={14} strokeLinecap="round" /><path d={`M 58 60 V ${go * ST}`} stroke={L.green} strokeWidth={14} strokeLinecap="round" /><g transform={`translate(58 ${go * ST})`}><circle r={26 + 5 * Math.sin(f / 3)} fill={L.greenHi} opacity={0.4} /><circle r={18} fill="#fff" stroke={L.green} strokeWidth={8} /></g>
            {/* stop 1: identity, consent, documents, form */}
            <Pane y={20} h={470} lit={on(c.ok)} />
            <clipPath id="dvf"><rect x={126} y={52} width={330} height={406} rx={28} /></clipPath><g clipPath="url(#dvf)"><rect x={126} y={52} width={330} height={406} fill="#bcd6f5" /><Person id="dc" look="citizen" f={f} x={278} y={700} s={1.5} hideLegs shadow={false} pose={ps({ turn: 0.45, hturn: 0.45 })} face={track(f, [[c.a, FACE.calm], [c.id + 3, FACE.smile, 8]], mixFace)} /><rect x={126} y={60 + 390 * ((f * 0.06) % 1)} width={330} height={9} fill={L.greenHi} opacity={f < c.id + 4 ? 0.95 : 0} /></g>
            <path d="M 126 130 V 80 Q 126 52 154 52 H 204 M 456 130 V 80 Q 456 52 428 52 H 378 M 126 380 V 430 Q 126 458 154 458 H 204 M 456 380 V 430 Q 456 458 428 458 H 378" fill="none" stroke={f >= c.id ? L.green : "#3185FF"} strokeWidth={12} strokeLinecap="round" />
            <Lab x={496} y={132} a={c.id} t="परिचय प्रमाणित" /><Ok x={962} y={112} a={c.id} />
            <path d="M 496 236 H 980" stroke="#e1e7f2" strokeWidth={4} /><Lab x={496} y={336} a={c.ok} t="सहमति" /><g transform="translate(496 372)"><rect width={150} height={76} rx={38} fill={f >= c.ok ? L.green : "#b9c3d6"} /><circle cx={lerp(38, 112, ramp(f, c.ok - 3, c.ok + 3))} cy={38} r={30} fill="#fff" /></g><T x={672} y={425} s={44} a="start" c="#5b6680">Consent</T><Ok x={962} y={334} a={c.ok + 2} />
            <Pane y={520} h={530} lit={on(c.fill + 6)} />
            <Lab x={130} y={600} a={c.docs} t="कागजात प्राप्त" s={52} /><Lab x={560} y={600} a={c.fill} t="Form आफैँ भरियो" s={50} />
            {["नागरिकता", "प्यान", "ठेगाना"].map((t, i) => { const p = boing(f, c.docs + i * 3, 13), q = ramp(f, c.fill - 4 + i * 4, c.fill + 6 + i * 4, ease.inOut), x = lerp(lerp(-160, 260, p), 640, q), y = lerp(690 + i * 118, 684 + i * 102, q); return <g key={t} transform={`translate(${x} ${y + 34}) scale(${1 - 0.7 * q})`} opacity={q >= 1 ? 0 : 1}><rect x={-128} y={-46} width={256} height={96} rx={16} fill="#fff8e6" stroke="#e0b64a" strokeWidth={5} /><T x={0} y={17} s={42}>{t}</T></g>; })}
            <g transform="translate(530 640)"><rect width={456} height={372} rx={20} fill="#f6f9ff" stroke="#a9bddf" strokeWidth={4} />{[0, 1, 2].map((i) => { const p = ramp(f, c.fill + 5 + i * 4, c.fill + 12 + i * 4); return <g key={i} transform={`translate(26 ${30 + i * 110})`}><rect width={404} height={86} rx={14} fill="#fff" stroke={p >= 1 ? L.green : "#c8d2e4"} strokeWidth={4} /><rect x={22} y={32} width={(230 - i * 26) * p} height={22} rx={11} fill="#33435f" />{p >= 1 && <path d="M 342 44 L 356 58 L 382 28" fill="none" stroke={L.green} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}</g>; })}</g>
            {/* stop 2: submitted, tracking number, expected date, notification */}
            <Pane y={ST + 20} h={470} lit={on(c.track)} />
            <Lab x={136} y={ST + 110} a={c.send} t="निवेदन दर्ता" /><g transform={`translate(316 ${ST + 214}) scale(${1 - 0.08 * press(c.send)})`}><rect x={-180} y={-58} width={360} height={116} rx={34} fill={f >= c.send ? L.green : "#3185FF"} /><T x={0} y={20} s={56} c="#fff">{f >= c.send + 2 ? "Submitted" : "Submit"}</T></g>
            <Lab x={560} y={ST + 110} a={c.track} t="Tracking Number" s={49} /><clipPath id="dtk"><rect x={540} y={ST + 158} width={460} height={320} /></clipPath><rect x={552} y={ST + 142} width={428} height={22} rx={11} fill="#27324a" /><g clipPath="url(#dtk)"><g transform={`translate(0 ${-250 * (1 - ramp(f, c.track - 5, c.track + 7))})`}><path d={`M 584 ${ST + 152} H 948 V ${ST + 392} l -26 -18 l -26 18 l -26 -18 l -26 18 l -26 -18 l -26 18 l -26 -18 l -26 18 l -26 -18 l -26 18 l -26 -18 l -26 18 l -26 -18 l -26 18 Z`} fill="#fff8e6" stroke="#e0b64a" strokeWidth={4} /><T x={766} y={ST + 226} s={40} c="#7b5a1c">नमुना</T><T x={766} y={ST + 314} s={74}>०००१२३</T></g></g>
            <path d={`M 136 ${ST + 336} H 500`} stroke="#e1e7f2" strokeWidth={4} /><g transform={`translate(150 ${ST + 366})`}>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * 58} y={20 + (i % 2) * 8} width={44} height={44} rx={10} fill={i < 6 * on(c.send + 2, 14) ? L.greenHi : "#dfe6f3"} />)}</g>
            <Pane y={ST + 520} h={530} lit={on(c.bell)} />
            <Lab x={136} y={ST + 604} a={c.date} t="मिल्ने मिति" /><G x={300} y={ST + 836} s={1.62}><WallCal x={-75} y={-98} w={150} day="१५" month="नमुना" /></G><g transform={`translate(300 ${ST + 854})`}><path d="M -92 6 C -96 -68 88 -74 92 -4 C 94 66 -84 74 -96 14" fill="none" stroke={L.red} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ramp(f, c.date + 1, c.date + 11)} /></g>
            <Lab x={560} y={ST + 604} a={c.bell} t="Notification" /><g transform={`translate(766 ${ST + 652})`}><rect x={-160} y={0} width={320} height={420} rx={42} fill="#10141f" /><rect x={-146} y={14} width={292} height={420} rx={30} fill="#dfeaff" /><g transform={`translate(0 96) rotate(${f >= c.bell ? Math.sin(f * 1.5) * 16 * Math.exp(-(f - c.bell) / 10) : 0})`}><path d="M -44 40 C -30 26 -36 -34 0 -38 C 36 -34 30 26 44 40 Z" fill="#f4b740" /><circle cy={50} r={11} fill="#d18e1c" /></g><G x={0} y={260} s={boing(f, c.bell + 1, 13)}><rect x={-196} y={-64} width={392} height={136} rx={28} fill="#fff" stroke={L.green} strokeWidth={6} /><T x={0} y={-6} s={42}>तपाईंको निवेदन</T><T x={0} y={48} s={42} c="#0c7a4e">अघि बढ्यो</T></G></g>
            {/* stop 3: reason for a delay, claim */}
            <Pane y={ST * 2 + 20} h={400} lit={on(c.why)} />
            <G x={268} y={ST * 2 + 220} s={1}><circle r={128} fill="#fff" stroke="#27324a" strokeWidth={16} /><path d="M 0 0 L 0 -128 A 128 128 0 0 1 111 64 Z" fill={L.red} opacity={0.22 * on(c.why)} /><path d="M 0 8 V -88" stroke="#27324a" strokeWidth={13} strokeLinecap="round" transform={`rotate(${(f - c.s3) * 11})`} /><path d="M 0 8 V -56" stroke={L.red} strokeWidth={15} strokeLinecap="round" transform={`rotate(${120 + (f - c.s3)})`} /><circle r={11} fill="#27324a" /></G>
            <Lab x={450} y={ST * 2 + 116} a={c.why} t="ढिलाइको कारण" s={62} /><g opacity={on(c.why)}><rect x={450} y={ST * 2 + 156} width={536} height={222} rx={24} fill="#fff4f4" stroke="#f0a5ad" strokeWidth={4} /><T x={482} y={ST * 2 + 236} s={46} a="start">कुन शाखामा रोकियो,</T><T x={482} y={ST * 2 + 316} s={46} a="start" c={L.redDeep}>किन र कहिलेसम्म</T></g>
            <Pane y={ST * 2 + 450} h={600} lit={on(c.paid)} />
            <Lab x={136} y={ST * 2 + 542} a={c.claim} t="उजुरी / क्षतिपूर्ति दाबी" s={62} />
            <g transform={`translate(330 ${ST * 2 + 660}) scale(${1 - 0.09 * press(c.claim + 1)})`}><rect x={-196} y={-62} width={392} height={124} rx={36} fill={f >= c.claim + 1 ? "#a80d20" : L.red} /><T x={0} y={21} s={60} c="#fff">दाबी गर्ने</T></g>
            <clipPath id="dcl"><rect x={540} y={ST * 2 + 560} width={470} height={484} /></clipPath><g clipPath="url(#dcl)"><Person id="dc2" look="citizen" f={f} x={790} y={ST * 2 + 1060} s={1.24} flip hideLegs pack={false} shadow={false} pose={track(f, [[c.a, ps({ n: { x: 88, y: 96, b: -1, h: "open", a: -96 } })], [c.paid + 6, ps({ n: { x: 88, y: 74, b: -1, h: "open", a: -96 }, hy: -5 }), 8]], mixPose)} face={track(f, [[c.a, FACE.worry], [c.paid + 4, FACE.smile, 8]], mixFace)} /></g>
            {[0, 1, 2].map((i) => { const p = ramp(f, c.claim + 3 + i * 3, c.paid + 6 + i * 3, ease.inOut); return p > 0 && <g key={i} transform={`translate(${lerp(500, 672, p)} ${ST * 2 + lerp(664, 838 - i * 15, p) - Math.sin(Math.PI * p) * 150}) scale(${lerp(0.5, 1, p)})`}><ellipse rx={44} ry={p >= 1 ? 17 : 44 * Math.abs(Math.cos(f * 0.5 + i)) + 5} fill={L.yellow} stroke="#c78e12" strokeWidth={6} /></g>; })}
            <g transform={`translate(330 ${ST * 2 + 830})`} opacity={0.34 + 0.66 * on(c.claim + 4)}><T x={0} y={0} s={44} c="#5b6680">स्थिति हेर्न मिल्ने</T><rect x={-180} y={34} width={360} height={26} rx={13} fill="#dfe6f3" /><rect x={-180} y={34} width={360 * ramp(f, c.claim + 4, c.paid + 10)} height={26} rx={13} fill={L.green} /></g>
          </g>
          <rect width={1080} height={330} fill="#0a1f4a" /><path d="M 0 330 H 1080" stroke={L.greenHi} strokeWidth={5} opacity={0.6} /><rect y={1530} width={1080} height={390} fill="#081736" />
        </svg>
      </AbsoluteFill>
      <Tag tone="yellow" size={60} a={c.a - 6} style={{ left: 56, top: 204, fontWeight: 800 }}>प्रस्तावित समाधान</Tag>
    </AbsoluteFill>
  );
};
const interp = (f: number, xs: number[], ys: number[]) => { if (f <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (f < xs[i]) return lerp(ys[i - 1], ys[i], (f - xs[i - 1]) / (xs[i] - xs[i - 1])); return ys[ys.length - 1]; };

// ---------- 09d open competition: the best solution goes into the service ----------
export const compCues = () => { const a = atFrom("प्रतिस्पर्धामार्फत", S.build) - 4, go = atFrom("अवसर", a), give = atFrom("दिए", a); return { a, race: a + 4, go, give, lit: go + 13, ask: atFrom("कसो", a), end: S.wins }; };
const TILE = [["#2F7F6D", "M -24 -24 H 24 V 24 H -24 Z"], ["#e4483f", "M 0 -30 L 28 -14 V 16 L 0 32 L -28 16 V -14 Z"], ["#4b62b8", "M 0 -28 L 30 24 H -30 Z"]];
export const Contest: React.FC = () => {
  const f = useCurrentFrame(), c = compCues(), who: [string, Look | "dev", number, number, number][] = [["k1", DEV2, 124, 120, 0], ["k2", "dev", 308, 250, 1], ["k3", DEV3, 492, 168, 2]], t = ramp(f, c.go, c.lit, ease.inOut), lit = f >= c.lit ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#1b62b5 0%,#6fb4ea 46%,#cfeaf9 78%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d="M 0 1180 L 120 1040 L 230 1120 L 390 930 L 520 1080 L 660 960 L 800 1090 L 930 980 L 1080 1100 V 1500 H 0 Z" fill="#fff" opacity={0.55} /><path d="M 0 1300 C 200 1190 380 1260 560 1200 C 760 1140 900 1230 1080 1170 V 1500 H 0 Z" fill="#6da37c" /><rect y={1500} width={1080} height={420} fill="#4f5a6b" /><rect y={1500} width={1080} height={16} fill="#8b95a5" />
        <GovBuilding x={800} y={1500} s={1.02} lit={lit} />
        {lit > 0 && [0, 1, 2].map((i) => { const q = ((f - c.lit) / 26 + i / 3) % 1; return <circle key={i} cx={800} cy={1034} r={60 + q * 380} fill="none" stroke={L.greenHi} strokeWidth={9} opacity={(1 - q) * 0.7} />; })}
        {/* socket over the door */}
        <g transform="translate(800 1034)"><circle r={52} fill="#fffaf0" stroke={lit ? L.green : "#6b3f22"} strokeWidth={9} />{!lit && <path d={TILE[1][1]} fill="none" stroke="#6b3f22" strokeWidth={5} strokeDasharray="9 7" transform="scale(.95)" />}</g>
        {who.map(([id, look, x, h, i]) => { const p = ramp(f, c.race + i * 3, c.race + 24 + i * 2, ease.inOut), y = 1500 - h * p, win = i === 1, up = f >= c.go ? 1 : 0; return (
          <g key={id}>
            <rect x={x - 84} y={y} width={168} height={h * p + 6} fill={win && up ? L.green : "#f4f7fc"} /><rect x={x - 84} y={y} width={168} height={20} fill={win && up ? "#0c7a4e" : "#c3cfe4"} />
            <Person id={id} look={look} f={f} seed={i} x={x} y={y - 378 * 0.8} s={0.8} shadow={false} pack={false} pose={track(f, [[c.a, ps({ n: { x: 58, y: 34, b: -1, h: "open", a: -168 } })], [c.race + 8, ps({ turn: 0.4, n: { x: 138, y: -92, b: -1, h: "open", a: -165 } }), 14], [c.go + 2, win ? ps({ turn: 0.4, n: { x: 132, y: -88, b: -1, h: "fist", a: -168 }, f: { x: 24, y: 200, b: -1, h: "rest" }, hy: -10 }) : ps({ turn: 0.4, n: { x: 74, y: 50, b: -1, h: "open", a: -150 } }), 10]], mixPose)} face={win && up ? FACE.laugh : FACE.hope} />
            {!(win && t >= 1) && <g transform={`translate(${win ? lerp(x + 84, 800, t) : x + 84} ${(win ? lerp(y - 640, 1034, t) - Math.sin(Math.PI * t) * 190 : y - 640 + 190 * ramp(f, c.go + 2, c.go + 10))}) scale(${1.15 + (win ? 0.35 * Math.sin(Math.PI * t) : 0)}) rotate(${win ? t * 360 : Math.sin(f / 5 + i) * 6})`}><path d={TILE[i][1]} fill={TILE[i][0]} stroke="#fff" strokeWidth={6} strokeLinejoin="round" /><path d="M -9 -4 L -16 3 L -9 10 M 9 -4 L 16 3 L 9 10" fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" /></g>}
          </g>); })}
        {lit > 0 && <G x={800} y={1034} s={boing(f, c.lit, 13)}><path d={TILE[1][1]} fill="#e4483f" stroke="#fff" strokeWidth={6} transform="scale(1.1)" /></G>}
        <Ok x={862} y={988} a={c.lit + 4} r={36} />
        {/* services come out to people */}
        {lit > 0 && ["दर्ता", "सिफारिस", "प्रमाणपत्र"].map((n, i) => { const p = boing(f, c.lit + 4 + i * 4, 16); return <G key={n} x={lerp(800, 676 + i * 128, p)} y={lerp(1034, 850 - (i % 2) * 110, p) + Math.sin(f / 7 + i) * 6} s={p}><rect x={-112} y={-42} width={224} height={84} rx={22} fill="#fff" stroke={L.green} strokeWidth={6} /><T x={0} y={15} s={44}>{n}</T></G>; })}
      </svg>
      <AbsoluteFill style={{ height: 560, background: "linear-gradient(180deg,#0b2f66 0%,rgba(11,47,102,.92) 82%,rgba(11,47,102,0) 100%)" }} />
      <Big rows={[[["खुला", c.a + 3, L.yellow], ["प्रतिस्पर्धा", c.a + 5, L.yellow]], [["→", c.go - 2, L.greenHi], ["स्थानीय", c.go, "#fff"], ["IT Solutions", c.go + 4, "#fff"]], [["→", c.give - 2, L.greenHi], ["Digital Government Services", c.give, "#fff"]]]} top={204} left={56} align="left" size={[96, 68, 58]} gap={0.2} />
    </AbsoluteFill>
  );
};

// ---------- 09e three gains, one street: the camera walks past each of them ----------
export const winCues = () => { const a = S.wins, w = (p: string) => atFrom(p, a); return { a, open: w("ले"), biz: w("Business"), y: w("युवाले") - 5, home: w("देशमै"), job: w("रोजगारी"), p: w("जनताले") - 5, easy: w("सहज"), serv: w("सेवा"), end: S.order }; };
const WIN = ["STARTUP", "YOUTH", "CITIZENS"];
export const Wins: React.FC = () => {
  const f = useCurrentFrame(), c = winCues(), m1 = ramp(f, c.y - 7, c.y + 8, ease.inOut), m2 = ramp(f, c.p - 7, c.p + 8, ease.inOut), cam = (m1 + m2) * 1080, shut = ramp(f, c.open - 6, c.biz + 4, ease.inOut), ticks = [c.biz, c.job, c.serv], idx = m2 > 0.5 ? 2 : m1 > 0.5 ? 1 : 0;
  const back = f >= c.home - 2, sx = back ? lerp(1650, 1590, ramp(f, c.home, c.job, ease.inOut)) : lerp(1440, 1650, ramp(f, c.y - 6, c.home - 4)), mv = f > c.y - 6 && f < c.home - 4;
  return (
    <AbsoluteFill style={{ background: "#a9d8f2" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(${-cam * 0.35} 0)`}><path d="M 0 1120 L 160 960 L 290 1060 L 470 830 L 640 1010 L 820 880 L 1010 1040 L 1190 900 L 1360 1050 L 1560 860 L 1720 1000 L 1900 920 L 2100 1100 V 1500 H 0 Z" fill="#fff" opacity={0.75} /><path d="M 0 1260 C 260 1130 480 1230 760 1150 C 1080 1080 1300 1220 1560 1140 C 1800 1080 1960 1160 2100 1130 V 1500 H 0 Z" fill="#83b48d" /></g>
        <g transform={`translate(${-cam} 0)`}>
          <rect y={1500} width={3240} height={420} fill="#6b6257" /><rect y={1500} width={3240} height={26} fill="#a39a8c" />{Array.from({ length: 27 }).map((_, i) => <rect key={i} x={i * 122} y={1640} width={70} height={10} fill="#d9d2c3" opacity={0.5} />)}
          {/* 1: the shutter goes up */}
          <rect x={210} y={690} width={780} height={810} fill="#b0583e" />{Array.from({ length: 20 }).map((_, r) => <path key={r} d={`M 210 ${710 + r * 40} H 990`} stroke="#8a4530" strokeWidth={3} opacity={0.5} />)}
          <rect x={270} y={900} width={660} height={600} fill="#fff1c9" /><rect x={270} y={900} width={660} height={600} fill="#14305f" opacity={0.86 * (1 - shut)} /><g opacity={shut}><rect x={306} y={960} width={250} height={180} rx={12} fill="#10203f" /><path d="M 330 1100 L 390 1050 L 440 1074 L 530 990" fill="none" stroke={L.greenHi} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ramp(f, c.open + 4, c.biz + 16)} /></g>
          <clipPath id="w2c"><rect width={1080} height={1420} /></clipPath><g clipPath="url(#w2c)"><Person id="w2" look={DEV2} f={f} seed={5} x={450} y={1424} s={1.02} hideLegs shadow={false} pose={ps({ n: { x: 72 + 8 * Math.sin(f * 0.9), y: 118, b: -1, h: "rest", a: -76 }, f: { x: 66 + 8 * Math.cos(f * 0.9), y: 118, b: -1, h: "rest", a: -76 }, nod: 5 })} face={FACE.smile} /></g><rect x={290} y={1330} width={400} height={22} fill="#d9a066" /><rect x={306} y={1352} width={370} height={148} fill="#8a5a34" /><path d="M 560 1330 L 586 1244 H 484 L 464 1330 Z" fill="#c9d1de" />
          <g>{Array.from({ length: 12 }).map((_, i) => { const y = 900 + i * 50 - shut * 620; return y > 850 ? <rect key={i} x={270} y={Math.max(900, y)} width={660} height={Math.max(0, Math.min(51, y + 51 - 900))} fill={i % 2 ? "#8b95a5" : "#9aa5b8"} /> : null; })}</g>
          <rect x={246} y={856} width={708} height={50} rx={8} fill="#5c6577" /><rect x={236} y={730} width={728} height={122} rx={14} fill={shut > 0.6 ? L.red : "#6a2630"} /><T x={500} y={812} s={60} c="#fff">नेपाली IT Startup</T>
          <Person id="w1" look="dev" f={f} x={880} y={1500 - 378 * 1.08} s={1.08} flip pose={track(f, [[c.a, ps({ n: { x: 104, y: 40, b: -1, h: "grip", a: -130 } })], [c.open - 4, ps({ n: { x: 140, y: -84, b: -1, h: "grip", a: -160 }, hy: -6 }), 14], [c.biz + 2, ps({ n: { x: 118, y: 40, b: -1, h: "open", a: -130 }, f: { x: -86, y: 60, b: 1, h: "open", a: 130 } }), 11]], mixPose)} face={track(f, [[c.a, FACE.hope], [c.biz, FACE.laugh, 8]], mixFace)} />
          {/* 2: the suitcase stays, the job is here */}
          <g transform="translate(1806 0)"><rect x={0} y={820} width={312} height={680} fill="#c3d3e8" /><rect x={26} y={960} width={260} height={540} fill="#7fa6d6" /><path d="M 156 960 V 1500" stroke="#4a6da0" strokeWidth={8} /><rect x={-10} y={820} width={332} height={110} fill="#1c2c52" /><T x={156} y={892} s={52} c={L.yellow}>Departures</T></g>
          <rect x={1140} y={800} width={330} height={700} fill="#dfe9f6" />{[0, 1].map((r) => [0, 1, 2].map((q) => <rect key={r + "-" + q} x={1168 + q * 98} y={930 + r * 150} width={76} height={104} rx={6} fill={f >= c.home ? "#ffe08a" : "#8fb2d6"} />))}<rect x={1256} y={1270} width={100} height={230} fill="#5b7bb0" /><rect x={1130} y={800} width={350} height={104} fill={L.green} /><T x={1305} y={872} s={52} c="#fff">नेपालमै काम</T>
          <g transform={`translate(${f < c.home - 4 ? sx - 96 : 1564} 1500)`}><rect x={-46} y={-190} width={104} height={164} rx={14} fill="#3f6fc4" /><path d="M -20 -190 V -256 H 32 V -190" fill="none" stroke="#2b3a55" strokeWidth={9} strokeLinecap="round" /><path d="M -46 -140 H 58 M -46 -80 H 58" stroke="#2f559b" strokeWidth={6} /><circle cx={-26} cy={-14} r={13} fill="#1b202b" /><circle cx={38} cy={-14} r={13} fill="#1b202b" /></g>
          <Person id="w3" look="student" f={f} x={back ? sx + 60 : sx} y={1500 - 378 * 1.2} s={1.2} flip={back} pose={mv ? walk((f - c.y) / 11, { n: { x: -34, y: 206, b: -1, h: "grip" } }) : track(f, [[c.y, ps({ n: { x: -30, y: 206, b: -1, h: "grip" } })], [c.home + 2, ps({ n: { x: 60, y: 160, b: -1, h: "rest" } }), 8], [c.job - 6, ps({ n: { x: 66, y: 58, b: -1, h: "grip", a: -150 }, f: { x: -20, y: -110, b: 1, h: "fist", a: 176 }, hy: -8 }), 11]], mixPose)} face={track(f, [[c.a, FACE.flat], [c.home - 2, FACE.huh, 6], [c.job - 3, FACE.laugh, 9]], mixFace)} propN={f >= c.job - 6 ? <g transform="translate(0 6) rotate(180)"><rect x={-44} y={-62} width={88} height={124} rx={10} fill="#fff" stroke={L.green} strokeWidth={6} /><circle cy={-20} r={20} fill="#c78d63" /><path d="M -28 26 C -24 0 24 0 28 26 Z" fill="#e2a33c" /><rect x={-26} y={36} width={52} height={9} rx={4} fill="#33435f" /></g> : undefined} />
          {/* 3: the service comes home */}
          <rect x={2230} y={760} width={760} height={740} fill="#c8714e" /><path d="M 2180 770 L 2610 640 L 3040 770 Z" fill="#7d4430" /><rect x={2500} y={1080} width={190} height={210} fill="#5a3520" /><rect x={2514} y={1094} width={162} height={182} fill="#ffe08a" /><path d="M 2595 1094 V 1276 M 2514 1180 H 2676" stroke="#5a3520" strokeWidth={9} /><rect x={2740} y={960} width={200} height={540} fill="#5a3520" /><rect x={2756} y={976} width={168} height={524} fill="#7d4a2c" /><path d="M 2740 950 q 50 46 100 0 q 50 46 100 0" fill="none" stroke="#f29a2e" strokeWidth={16} strokeDasharray="4 15" strokeLinecap="round" /><rect x={2200} y={1450} width={840} height={50} fill="#a2543a" />
          <Person id="w4" look="baje" f={f} x={2352} y={1450 - 378 * 1.06} s={1.06} pose={track(f, [[c.p, ps({ n: { x: 62, y: 76, b: -1, h: "grip", a: -152 }, nod: 8 })], [c.serv, ps({ n: { x: 78, y: 54, b: -1, h: "grip", a: -150 }, f: { x: 90, y: 80, b: -1, h: "open", a: -120 }, nod: 0 }), 10]], mixPose)} face={track(f, [[c.p, FACE.look], [c.easy, FACE.hope, 7], [c.serv, FACE.laugh, 9]], mixFace)} propN={<PhoneInHand on={f >= c.easy ? "#b9f5d8" : "#dfeaff"} />} />
          <Person id="w5" look="didi" f={f} seed={7} x={2936} y={1450 - 378 * 1.02 - Math.max(0, Math.sin((f - c.serv) / 4)) * (f > c.serv && f < c.serv + 13 ? 34 : 0)} s={1.02} flip pose={track(f, [[c.p, ps({ n: { x: 50, y: 180, b: -1, h: "rest" } })], [c.serv, ps({ n: { x: 126, y: 6, b: -1, h: "open", a: -150 }, f: { x: 104, y: 44, b: -1, h: "open", a: -140 } }), 9]], mixPose)} face={track(f, [[c.p, FACE.calm], [c.serv, FACE.laugh, 8]], mixFace)} />
          <G x={2654} y={930} s={boing(f, c.easy, 14)}><path d="M -120 50 L -196 112 L -50 72 Z" fill="#fff" /><rect x={-190} y={-86} width={380} height={160} rx={30} fill="#fff" stroke={L.green} strokeWidth={7} /><T x={0} y={-14} s={50}>घरमै आयो</T><T x={0} y={46} s={42} c="#0c7a4e">कागजात तयार</T></G>
        </g>
      </svg>
      <AbsoluteFill style={{ height: 640, background: "linear-gradient(180deg,#0a2350 0%,rgba(10,35,80,.94) 80%,rgba(10,35,80,0) 100%)" }} />
      {/* the three names stay; each gets its tick on its own word */}
      <div style={{ position: "absolute", left: 40, top: 226, width: 1000, display: "flex", gap: 16 }}>{WIN.map((n, i) => { const got = f >= ticks[i], cur = i === idx; return <div key={n} style={{ flex: i === 2 ? 1.12 : 1, height: 92, borderRadius: 26, background: got ? L.green : cur ? "#fff" : "rgba(255,255,255,.14)", color: got ? "#fff" : cur ? L.ink : "#b9c9e6", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontFamily: F.en, fontWeight: 800, fontSize: 41, transform: `scale(${1 + 0.1 * Math.exp(-Math.abs(f - ticks[i]) / 4)})` }}>{n}{got && <Tick a={ticks[i]} s={48} c="#0a6f46" />}</div>; })}</div>
      {WIN.map((n, i) => { const b = [c.y - 5, c.p - 5, c.end + 30][i], ws = i === 0 ? [["नयाँ", c.open], ["Business", c.biz]] : i === 1 ? [["देशमै", c.home], ["रोजगारी", c.job]] : [["सहज", c.easy], ["सरकारी", c.easy + 4], ["सेवा", c.serv]]; return <Big key={n} out={b} rows={[ws.map(([w, q], k) => [w as string, q as number, k === ws.length - 1 ? L.yellow : "#fff"] as [string, number, string])]} top={366} size={i === 2 ? 118 : 138} st={(["slam", "swing", "rise"] as const)[i]} />; })}
    </AbsoluteFill>
  );
};

export const buildShots = (): CutB[] => {
  const g = gapCues(), k = compCues(), w = winCues(), d = dashCues();
  return [
    { a: S.think, how: "fade", type: "blur", half: 12, el: <Think /> },
    { a: g.a, how: "doors", type: "rise", punch: [g.left], half: 8, el: <Gap /> },
    { a: S.build, how: "dive", at: [540, 1130], type: "flip", punch: [d.paid + 4], half: 8, el: <Dash /> },
    { a: k.a, how: "stack", type: "pop", punch: [k.lit], half: 7, el: <Contest /> },
    { a: S.wins, how: "sheet", type: "slam", punch: [w.biz, w.job, w.serv], half: 7, el: <Wins /> },
  ];
};
export const buildFx = (): Fx[] => {
  const g = gapCues(), d = dashCues(), k = compCues(), w = winCues();
  return [
    { f: g.sys, s: "key", v: 0.6 }, { f: g.sys + 8, s: "key", v: 0.6 }, { f: g.left, s: "error", v: 0.8 }, { f: g.turn + 4, s: "flip", v: 0.6 }, ...[0, 1, 2, 3, 4].map((i) => ({ f: g.build + i * 6, s: "key", v: 0.7 })), { f: g.can, s: "confirm", v: 0.8 }, { f: g.np, s: "tick", v: 0.7 }, { f: g.inv, s: "pop" }, { f: g.proj, s: "pop" }, { f: g.no, s: "buzz", v: 0.7 }, { f: g.hard + 9, s: "buzz", v: 0.5 },
    { f: d.id, s: "verify" }, { f: d.ok, s: "click" }, { f: d.docs, s: "paper", v: 0.6 }, { f: d.fill + 4, s: "key", v: 0.7 }, { f: d.fill + 8, s: "key", v: 0.7 }, { f: d.send, s: "click" }, { f: d.track, s: "printer", v: 0.5 }, { f: d.date, s: "marker", v: 0.8 }, { f: d.bell, s: "ding", v: 0.8 }, { f: d.why, s: "track", v: 0.7 }, { f: d.claim + 1, s: "click" }, { f: d.paid + 6, s: "coin" },
    { f: k.race, s: "step", v: 0.6 }, { f: k.race + 10, s: "step", v: 0.6 }, { f: k.race + 20, s: "step", v: 0.6 }, { f: k.go, s: "pop" }, { f: k.lit, s: "confirm" },
    { f: w.open - 4, s: "thud", v: 0.5 }, { f: w.biz, s: "tick" }, { f: w.home, s: "step", v: 0.7 }, { f: w.job, s: "tick" }, { f: w.easy, s: "ding", v: 0.7 }, { f: w.serv, s: "tick" },
  ];
};
