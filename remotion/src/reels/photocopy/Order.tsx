import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Clip, Dark, F, L, boing, ease, ramp, rand, type Fx } from "./kit";
import { FACE, LOOK, Person, PhoneInHand, mixFace, mixPose, ps, talk, type Look } from "./Person";
import { FLOOR, OfficeBack, Shelf } from "./Sets";
import { Big, Svg, Tag, Tx, type Cut } from "./Days";
import { S, atFrom } from "./timing";

// Scene 10, four calm pictures: he speaks up; a Rs 200 parcel followed on a map; a government file nobody can follow; the contact list.
// The parcel and the file sit on the same card in the same place, so only the answer differs.
const w = (p: string, m = S.order - 4) => atFrom(p, m), M = S.file - 6;
const T = { sarkar: w("सरकार"), dui: w("दुई"), saya: w("सय"), saman: w("सामान"), online: w("Online"), magauda: w("मगाउँदा"), kaha: w("कहाँ"), aipugyo: w("आइपुग्यो"), bhanera: w("भनेर"), track: w("Track"), milcha: w("मिल्छ"), office: w("कार्यालयमा", M), bujha: w("बुझाएको", M), file: w("File", M), kaha2: w("कहाँ", M), pugyo: w("पुग्यो", M), thaha: w("थाहा", M), ajhai: w("अझै", M), chineko: w("चिनेको", M), manche: w("मान्छे", M), khoj: w("खोज्नुपर्ने", M) };

// ---------- 1. "सरकार," he speaks up, politely ----------
const Address: React.FC = () => {
  const f = useCurrentFrame(), a = S.order - 8, k = ramp(f, T.sarkar - 4, T.sarkar + 7, ease.inOut);
  const calm = ps({ turn: 0.12, n: { x: -12, y: 216, b: -1, h: "rest" }, f: { x: 12, y: 217, b: 1, h: "rest" }, tilt: 2 }), raise = ps({ turn: 0.16, tilt: -4, nod: -2, lean: 1.5, n: { x: -14, y: 206, b: -1, h: "rest" }, f: { x: 74, y: -34 + Math.sin(f * 0.5) * 5, b: -1, h: "open", a: 176 + Math.sin(f * 0.5) * 6 } });
  return (
    <AbsoluteFill>
      <Clip src="loadshedding/stills/kathmandu-singha-durbar-gate-traffic-light-2017.jpg" a={a} b={T.dui + 12} zoom={[1.02, 1.12]} pos="50% 50%" grade="day" />
      <Dark top={0.45} bottom={0.4} />
      <Svg><Person id="ad" f={f} x={530} y={1480} s={2.3} shadow={false} pose={mixPose(calm, raise, k)} face={talk(FACE.hope, f >= T.sarkar && f < T.dui - 8 ? 0.3 + 0.3 * Math.sin(f * 1.2) : 0)} /></Svg>
      <Big rows={[[["सरकार,", T.sarkar, L.yellow]]]} top={236} size={220} st="pop" />
      <Tag style={{ left: 54, top: 1838 }} size={25}>तस्बिर: Janak Bhatta, CC BY-SA 4.0</Tag>
    </AbsoluteFill>
  );
};

// ---------- 2. a pair of socks for Rs 200 ----------
const Sock: React.FC<{ c?: string }> = ({ c = L.yellow }) => <g><path d="M -52 -150 H 46 V 20 C 46 40 60 52 88 62 C 140 80 150 140 96 148 H -4 C -44 148 -58 118 -56 84 Z" fill={c} /><path d="M -52 -150 H 46 V -112 H -53 Z" fill="#fff" /><path d="M -53 -84 H 46 V -62 H -53 Z M -54 -40 H 46 V -18 H -54 Z" fill={L.red} /><path d="M 92 62 C 146 80 152 142 96 148 H 66 C 104 130 108 92 74 56 Z" fill={L.red} /><path d="M -56 78 C -58 122 -44 148 -4 148 H 14 C -14 136 -22 104 -20 70 Z" fill={L.red} /></g>;
const DOTS = [0, 1, 2, 3, 4];
// the shared card: what it is on the left, how far it has come below
const Card: React.FC<{ icon: React.ReactNode; name: string; big: string; bigC?: string; label: string; labelC: string; done: number; tile: string }> = ({ icon, name, big, bigC = L.ink, label, labelC, done, tile }) => (
  <div style={{ position: "absolute", left: 50, right: 50, top: 226, height: 400, borderRadius: 44, background: "rgba(255,255,255,.97)", boxShadow: "0 30px 70px -26px rgba(5,11,24,.6)" }}>
    <svg width={190} height={190} viewBox="0 0 190 190" style={{ position: "absolute", left: 32, top: 30, borderRadius: 34, background: tile }}>{icon}</svg>
    <div style={{ position: "absolute", left: 254, top: 26, fontFamily: F.dev, fontWeight: 700, fontSize: 50, lineHeight: "76px", color: "#51607c" }}>{name}</div>
    <div style={{ position: "absolute", left: 254, top: 96, fontFamily: F.dev, fontWeight: 800, fontSize: 92, lineHeight: "124px", color: bigC, whiteSpace: "nowrap" }}>{big}</div>
    <div style={{ position: "absolute", right: 40, top: 246, fontFamily: F.en, fontWeight: 800, fontSize: 46, lineHeight: "60px", letterSpacing: -1, color: labelC }}>{label}</div>
    <div style={{ position: "absolute", left: 40, top: 246, fontFamily: F.en, fontWeight: 700, fontSize: 46, lineHeight: "60px", letterSpacing: -1, color: "#51607c" }}>Status</div>
    <svg width={980} height={80} style={{ position: "absolute", left: 0, bottom: 10 }}><path d="M 74 40 H 906" stroke="#dbe2ec" strokeWidth={14} strokeLinecap="round" />{done > 0 && <path d={`M 74 40 H ${74 + 832 * done}`} stroke={L.green} strokeWidth={14} strokeLinecap="round" />}{DOTS.map((d) => { const on = Math.max(0, Math.min(1, (done - d / 4) * 14 + 1)); return <g key={d} transform={`translate(${74 + d * 208} 40)`}><circle r={24} fill="#dbe2ec" />{done > 0 && on > 0 && <g transform={`scale(${on})`}><circle r={30} fill={L.green} /><path d="M -13 1 L -4 10 L 14 -9" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></g>}</g>; })}</svg>
  </div>
);

// ---------- 3. the parcel on the map: one slow ride from the shop to the door ----------
const ROAD: [number, number][] = [[330, 560], [690, 600], [780, 860], [1170, 920], [1240, 1180], [1620, 1230]], PATH = ROAD.slice(2);
const SEG = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])), LEN = SEG.reduce((a, b) => a + b, 0);
const along = (u: number): [number, number, number] => { let d = Math.max(0, Math.min(1, u)) * LEN; for (let i = 0; i < SEG.length; i++) { if (d <= SEG[i] || i === SEG.length - 1) { const t = d / SEG[i], a = PATH[i], b = PATH[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; } d -= SEG[i]; } return [0, 0, 0]; };
const RIDER: Look = { ...LOOK.worker, top: "jacket", c1: "#f28a2e", c1Sh: "#c4661a", c2: "#26303f", leg: "#3a4662", legSh: "#28314a" };
export const Scooter: React.FC<{ f: number; run?: number }> = ({ f, run = 1 }) => {
  const spin = f * 33 * run, bob = Math.sin(f * 1.4) * 3 * run, wheel = (x: number) => <g transform={`translate(${x} 262)`}><circle r={74} fill="#1a1e28" /><circle r={46} fill="#c9d1de" /><g transform={`rotate(${spin})`}>{[0, 60, 120].map((d) => <path key={d} d="M 0 -44 V 44" stroke="#6b7486" strokeWidth={9} transform={`rotate(${d})`} />)}</g><circle r={13} fill="#1a1e28" /></g>;
  return (
    <g>
      <ellipse cx={60} cy={338} rx={360} ry={26} fill="rgba(8,12,26,.3)" />{wheel(-170)}{wheel(292)}
      <g transform={`translate(0 ${bob})`}>
        <path d="M 292 262 L 214 -60" stroke="#3a4152" strokeWidth={22} strokeLinecap="round" />
        <path d="M -262 60 C -200 20 -60 14 40 28 C 66 70 60 150 46 214 H 170 C 196 150 176 40 188 -30 L 236 -40 C 262 60 262 150 236 250 C 190 268 40 266 -60 262 C -80 200 -200 180 -258 200 Z" fill={L.blue} /><path d="M -262 60 C -200 20 -60 14 40 28 C 48 44 50 62 50 78 C -60 62 -180 74 -262 104 Z" fill="#1b2130" /><path d="M 188 -30 L 236 -40 C 262 60 262 150 236 250 L 210 254 C 226 150 214 40 204 -34 Z" fill="#1f63c9" /><circle cx={246} cy={-18} r={22} fill="#fff6c9" stroke="#1b2130" strokeWidth={6} />
        <Person id="rd" look={RIDER} f={f} seed={5} x={-8} y={6} s={1} shadow={false} pack={false} pose={ps({ turn: 0.9, lean: 7, hturn: 0.95, ln: [96, 208], lf: [118, 208], n: { x: 176, y: 120, b: -1, h: "grip", a: -78 }, f: { x: 122, y: 118, b: -1, h: "grip", a: -78 } })} face={FACE.smile} />
        {/* open helmet, over the head of the rig */}
        <g transform="translate(26 -248) rotate(7)"><path d="M -48 -30 C -58 -92 -34 -126 4 -128 C 40 -128 52 -100 46 -72 L 14 -74 C -2 -74 -10 -62 -12 -46 L -14 -22 C -26 -14 -44 -16 -48 -30 Z" fill="#f4f6fb" stroke="#c3cad8" strokeWidth={3} /><path d="M 46 -72 L 14 -74 C 4 -74 -4 -70 -8 -62 L 62 -62 C 62 -70 56 -72 46 -72 Z" fill="#1b2130" /><path d="M -40 -96 C -20 -116 10 -118 36 -106" stroke={L.red} strokeWidth={10} fill="none" strokeLinecap="round" /></g>
        <path d="M 156 -66 L 218 -78" stroke="#1b2130" strokeWidth={17} strokeLinecap="round" /><path d="M 206 -78 L 194 -132" stroke="#1b2130" strokeWidth={6} /><ellipse cx={192} cy={-142} rx={20} ry={14} fill="#1b2130" />
        <rect x={-300} y={-142} width={196} height={180} rx={12} fill="#c98e55" stroke="#93602f" strokeWidth={5} /><rect x={-222} y={-142} width={40} height={180} fill="#ead3ac" /><rect x={-286} y={-22} width={66} height={42} rx={5} fill="#fffaf0" />
      </g>
    </g>
  );
};
const Pagoda: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cy={6} rx={78} ry={16} fill="rgba(8,12,26,.2)" /><rect x={-60} y={-20} width={120} height={24} fill="#c9a27c" /><rect x={-38} y={-66} width={76} height={48} fill="#a2543a" /><path d="M -84 -58 L -30 -96 H 30 L 84 -58 Z" fill="#8a3f2c" /><rect x={-22} y={-116} width={44} height={24} fill="#a2543a" /><path d="M -58 -108 L -18 -144 H 18 L 58 -108 Z" fill="#8a3f2c" /><path d="M 0 -174 V -144" stroke={L.yellow} strokeWidth={9} strokeLinecap="round" /></g>;
const MapRide: React.FC = () => {
  const f = useCurrentFrame(), go = T.saya, end = T.milcha + 2, u = ramp(f, go, end, (t) => t * t * (3 - 2 * t) * 0.6 + t * 0.4), [x, y] = along(u), pin = boing(f, end, 18), z = 1.16;
  const pts = PATH.map((p) => p.join(" ")).join(" L "), road = ROAD.map((p) => p.join(" ")).join(" L "), run = f >= go && f < end ? 0.6 : 0.1;
  const lanes = ["M 60 300 L 330 560 L 240 900 L 420 1300 L 300 1800", "M 690 600 L 900 380 L 1300 420 L 1800 300", "M 780 860 L 560 1080 L 640 1500 L 520 1900", "M 1170 920 L 1420 760 L 1900 820", "M 1240 1180 L 1000 1400 L 1080 1800", "M 1620 1230 L 1500 1560 L 1720 1900 M 1620 1230 L 1960 1120", "M 330 560 L 120 700 M 640 1500 L 1040 1580 L 1500 1560"];
  return (
    <AbsoluteFill style={{ background: "#dfe7ee" }}>
      <Svg><g transform={`translate(540 1170) scale(${z}) translate(${-x} ${-y})`}>
        <rect x={-900} y={-700} width={3800} height={3600} fill="#e3e8df" />
        <path d="M -400 1180 C 100 1240 300 1010 700 1240 C 1000 1420 1300 1330 1500 1420 C 1800 1540 2100 1380 2600 1500" fill="none" stroke="#8fc4e8" strokeWidth={74} />
        {/* roofs, packed the way the old lanes are */}
        {Array.from({ length: 15 * 14 }).map((_, i) => { const c = i % 15, r = Math.floor(i / 15), bx = -500 + c * 176 + (rand(i) - 0.5) * 40, by = -300 + r * 172 + (rand(i + 90) - 0.5) * 36, bw = 104 + rand(i * 3) * 44, bh = 88 + rand(i * 5) * 44; if (Math.abs(bx + bw / 2 - x) > 760 || Math.abs(by + bh / 2 - y) > 1240 || rand(i * 11) > 0.9) return null; const rf = ["#cf8a63", "#e6d3b4", "#b9c4d0", "#d9a27b", "#efe6d2", "#c06f4e"][Math.floor(rand(i * 7) * 6)]; return <g key={i}><rect x={bx} y={by + 24} width={bw} height={bh} rx={5} fill="#7d6a58" opacity={0.85} /><rect x={bx} y={by} width={bw} height={bh} rx={5} fill={rf} /><path d={`M ${bx + 12} ${by + 12} H ${bx + bw - 12} V ${by + bh - 12} H ${bx + 12} Z`} fill="none" stroke="rgba(60,40,20,.18)" strokeWidth={5} />{rand(i * 13) > 0.6 && <rect x={bx + bw * 0.58} y={by + 14} width={30} height={26} rx={7} fill="#20242e" />}</g>; })}
        {lanes.map((d) => <path key={d} d={d} fill="none" stroke="#fdfdfb" strokeWidth={50} strokeLinejoin="round" strokeLinecap="round" />)}
        <path d={`M ${road}`} fill="none" stroke="#fff" strokeWidth={84} strokeLinejoin="round" strokeLinecap="round" /><path d={`M ${road}`} fill="none" stroke="#c8d3e2" strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" strokeDasharray="4 40" /><path d={`M ${pts}`} fill="none" stroke={L.blue} strokeWidth={26} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - u} />
        <Pagoda x={470} y={1000} s={1.1} /><Pagoda x={1420} y={1060} s={1.2} /><Pagoda x={1000} y={700} s={0.9} />
        {/* shop and door */}
        <g transform="translate(652 800) scale(1.1)"><rect x={-96} y={-96} width={150} height={130} fill="#fff" stroke="#c3cad8" strokeWidth={4} /><path d="M -108 -96 H 66 L 54 -52 H -96 Z" fill={L.red} /><rect x={-40} y={-30} width={42} height={64} fill={L.woodDeep} /></g>
        <g transform="translate(1880 1190)"><path d="M -110 -70 L 0 -150 L 110 -70 V 64 H -110 Z" fill="#fff4dc" stroke="#c9a27c" strokeWidth={5} /><path d="M -130 -62 L 0 -160 L 130 -62" fill="none" stroke="#a9523a" strokeWidth={24} strokeLinejoin="round" strokeLinecap="round" /><rect x={-34} y={-30} width={68} height={94} fill={L.woodDeep} /></g>
        <g transform={`translate(${x} ${y - 106}) scale(0.4)`}><Scooter f={f} run={run} /></g>
        {pin > 0 && <g transform={`translate(1880 996) scale(${pin})`}><path d="M 0 40 C -70 -40 -84 -70 -84 -104 A 84 84 0 1 1 84 -104 C 84 -70 70 -40 0 40 Z" fill={L.green} /><path d="M -38 -104 L -10 -76 L 42 -130" fill="none" stroke="#fff" strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" /></g>}
      </g></Svg>
      <Card icon={<g transform="translate(88 96) scale(.52)"><Sock /></g>} tile="#2b6fe0" name="मोजा, १ जोडी" big="रु. २००" bigC={L.red} label={f >= end ? "Delivered" : "Out for Delivery"} labelC={f >= end ? "#0d8a55" : L.blue} done={0.25 + 0.75 * u} />
      <Tag style={{ left: 54, top: 1748 }} size={28}>दृश्यात्मक प्रस्तुति</Tag>
    </AbsoluteFill>
  );
};

// ---------- 4. the file goes from desk to desk, and nobody outside can see where: the same card, no answer ----------
const OFF: Look[] = [LOOK.officer, { ...LOOK.didi, badge: true, c1: "#4d5f96", c1Sh: "#384775", c2: "#c8304a" }, { ...LOOK.officer, hair: "crop", glasses: false, age: 0.2, c1: "#6a5a48", c1Sh: "#4c4033", skin: "#a96f49", skinSh: "#875333" }];
const DX = [360, 1040, 1720], HL = 26, HOP: [number, number, number][] = [[T.office - 4, 470, 1130], [T.kaha2 - 14, 1130, 1810]]; // frame, from x, to x
const filePos = (f: number): [number, number, number] => { let x = 470, y = 1112, r = 0; HOP.forEach(([q, a, b]) => { const p = ramp(f, q, q + HL, ease.inOut); if (f >= q) { x = a + (b - a) * p; y = 1112 - Math.sin(p * Math.PI) * 120; r = Math.sin(p * Math.PI) * 6; } }); return [x, y, r]; };
const GovFile: React.FC<{ hot?: boolean }> = ({ hot = true }) => <g><rect x={-104} y={-26} width={208} height={26} rx={4} fill="#e8dcc0" /><rect x={-110} y={-58} width={220} height={36} rx={5} fill={hot ? "#e0a24a" : "#d9b98a"} stroke="#8a6a48" strokeWidth={4} /><path d="M -30 -58 V 0 M 34 -58 V 0" stroke={L.red} strokeWidth={10} /></g>;
const DeskToDesk: React.FC = () => {
  const f = useCurrentFrame(), [fx, fy, fr] = filePos(f), cam = -70 + 1320 * ramp(f, S.file - 9, T.thaha + 6, ease.inOut);
  return (
    <AbsoluteFill style={{ background: "#e6dcc4" }}>
      <Svg><g transform={`translate(${-cam} 40)`}>
        <rect x={-300} y={-100} width={3700} height={2100} fill="#e9dfc7" /><rect x={-300} y={940} width={3700} height={600} fill="#b5cdc2" /><rect x={-300} y={928} width={3700} height={14} fill={L.mintDeep} /><rect x={-300} y={FLOOR} width={3700} height={500} fill="#c7b493" />
        {DX.map((d, i) => <g key={d}>{i < 3 && <Shelf x={d + 190} y={640} w={250} rows={2} rh={124} />}<rect x={d - 330} y={760} width={200} height={76} rx={8} fill="#1c4f94" /><Tx x={d - 230} y={813} s={50} c="#fff">{["दर्ता", "शाखा", "प्रमुख"][i]}</Tx></g>)}
        {DX.map((d, i) => { const q = HOP[i]?.[0] ?? 1e9, here = i === 0 ? S.file - 20 : HOP[i - 1][0] + HL, push = ramp(f, q - 8, q + 2, ease.inOut) * (1 - ramp(f, q + 10, q + 26, ease.inOut)), rd = ramp(f, here, here + 12) * (1 - ramp(f, q + 4, q + 14)); return (
          <g key={i}><Person id={`of-${i}`} look={OFF[i]} f={f} seed={i * 5 + 2} x={d} y={1140} s={1.42} hideLegs shadow={false} pack={false} pose={mixPose(ps({ nod: 2 + rd * 13, lean: Math.sin(f / 9 + i) * 1.5 + rd * 2, tilt: rd * 3, n: { x: 62, y: 146, b: -1, h: "rest" }, f: { x: 62, y: 150, b: -1, h: "rest" } }), ps({ lean: 11, nod: 3, n: { x: 158, y: 118, b: -1, h: "open", a: -86 }, f: { x: 112, y: 140, b: -1, h: "open", a: -80 } }), push)} face={push > 0.4 ? FACE.calm : rd > 0.4 ? FACE.look : FACE.flat} />
            <rect x={d - 210} y={1150} width={560} height={32} rx={6} fill="#c48b55" /><rect x={d - 190} y={1182} width={520} height={318} fill={L.wood} /><rect x={d - 160} y={1214} width={200} height={250} rx={6} fill="none" stroke={L.woodDeep} strokeWidth={5} opacity={0.6} />
            <g transform={`translate(${d - 130} 1150) scale(.8)`}><GovFile hot={false} /><g transform="translate(8 -58)"><GovFile hot={false} /></g></g></g>); })}
        <g transform={`translate(${fx} ${fy + 38}) rotate(${fr})`}><GovFile /></g>
        {<g transform={`translate(${fx} ${fy - 60 + Math.sin(f / 9) * 5})`}><path d="M 0 34 C -40 -14 -52 -34 -52 -58 A 52 52 0 1 1 52 -58 C 52 -34 40 -14 0 34 Z" fill={L.red} /><Tx x={0} y={-34} s={74} c="#fff">?</Tx></g>}
      </g></Svg>
      <Card icon={<g transform="translate(95 128) scale(.72)"><GovFile hot={false} /><g transform="translate(4 -56)"><GovFile /></g></g>} tile="#c9d6ee" name="सरकारी कार्यालयमा" big="बुझाएको File" label="???" labelC={L.red} done={0} />
    </AbsoluteFill>
  );
};

// ---------- 5. so he looks for somebody he knows ----------
const NAMES = ["आमा", "भाइ", "मिल्ने साथी", "Plumber दाइ", "घरबेटी", "काका", "Bike बनाउने दाइ", "Office मा चिनेको दाइ", "फुपू", "छिमेकी"], PICK = 7;
const Contacts: React.FC = () => {
  const f = useCurrentFrame(), a = T.thaha - 6, o = 4 + (PICK - 4) * ramp(f, a + 2, T.chineko - 2, ease.inOut), hit = ramp(f, T.chineko - 2, T.chineko + 8), fl = Math.sin(ramp(f, a, a + 20, (t) => t) * Math.PI);
  const look = ps({ n: { x: 42, y: 100 - fl * 5, b: -1, h: "grip", a: -160 }, f: { x: 30, y: 108 - fl * 40, b: -1, h: "point", a: -150 - fl * 26 }, nod: 12, tilt: fl * 2, lean: 2 }), found = ps({ n: { x: 48, y: 88, b: -1, h: "grip", a: -160 }, f: { x: 20, y: 130, b: -1, h: "open", a: -60 }, nod: 3, tilt: -7, lean: -3 });
  return (
    <AbsoluteFill style={{ background: L.navy }}>
      <Svg style={{ filter: "blur(7px) brightness(.62)" }}><g transform="translate(-160 -120) scale(1.3)"><OfficeBack f={f} clock={1005} token="४७" dusk={1} /></g></Svg>
      <AbsoluteFill style={{ background: "linear-gradient(90deg,rgba(9,23,47,.72),rgba(9,23,47,.12))" }} />
      <Svg><Person id="ct" f={f} x={842} y={1520} s={2.3} flip shadow={false} pose={mixPose(look, found, hit)} face={mixFace(FACE.look, FACE.worry, hit)} propN={<PhoneInHand />} /></Svg>
      <div style={{ position: "absolute", left: 44, top: 470, width: 640, height: 1060, perspective: 1500, perspectiveOrigin: "50% 50%" }}>
        {NAMES.map((n, i) => { const an = (i - o) * 0.36, on = i === PICK ? hit : 0; if (Math.abs(an) > 1.35) return null; return (
          <div key={n} style={{ position: "absolute", left: 0, top: 455, width: 640, height: 146, transform: `translateY(${Math.sin(an) * 520}px) translateZ(${(Math.cos(an) - 1) * 420}px) rotateX(${(-an * 180) / Math.PI * 0.8}deg) scale(${1 + 0.05 * on})`, opacity: Math.cos(an) * (i === PICK ? 1 : 1 - 0.45 * hit), borderRadius: 34, background: on > 0 ? L.yellow : "#fff", display: "flex", alignItems: "center", gap: 24, padding: "0 26px", boxSizing: "border-box", boxShadow: "0 26px 50px -22px rgba(0,0,0,.7)", fontFamily: F.dev, fontWeight: 800, fontSize: 49, color: L.ink, whiteSpace: "nowrap", zIndex: Math.round(Math.cos(an) * 100) }}><div style={{ flex: "none", width: 90, height: 90, borderRadius: 45, background: ["#7fb0a4", "#c98e55", "#5d86c9", "#a9523a", "#8f7bc4"][i % 5], display: "flex", alignItems: "center", justifyContent: "center" }}><svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={18} r={12} fill="#fff" /><path d="M 5 52 C 6 30 48 30 49 52 Z" fill="#fff" /></svg></div>{i === PICK ? "Office मा चिनेको दाइ" : n}</div>); })}
      </div>
      <Big rows={[[["चिनेको", T.chineko, L.yellow], ["मान्छे?", T.manche - 5, L.yellow]]]} top={262} size={150} st="swing" />
      <Tag style={{ left: 54, top: 1748 }} size={28}>काल्पनिक उदाहरण</Tag>
    </AbsoluteFill>
  );
};

export const orderShots = (): Cut[] => [
  { a: S.order, how: "fade", half: 9, el: <Address /> },
  { a: T.dui - 7, how: "fade", half: 8, el: <MapRide /> },
  { a: S.file, how: "fade", half: 9, el: <DeskToDesk /> },
  { a: T.thaha - 4, how: "fade", half: 9, el: <Contacts /> },
];
export const orderFx = (): Fx[] => [
  { f: T.saya, s: "scooter", v: 0.5 }, { f: T.milcha + 2, s: "ding", v: 0.8 },
  ...HOP.map(([q]) => ({ f: q, s: "paper", v: 0.6 })), ...HOP.map(([q]) => ({ f: q + HL - 2, s: "thud", v: 0.35 })),
  { f: T.thaha + 2, s: "scroll", v: 0.6 }, { f: T.chineko, s: "click", v: 0.6 },
];
