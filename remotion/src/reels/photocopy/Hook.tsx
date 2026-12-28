import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import nepal from "../women-safety/nepal-outline.json";
import { Clip, Dark, L, boing, ease, ramp, rand, shake, type Fx } from "./kit";
import { Big, Svg, Tag, type Cut } from "./Days";
import { FACE, FolderInHand, Person, mixPose, ps, walk } from "./Person";
import { CopyShop, FLOOR, GovBuilding, hipY } from "./Sets";
import { S, at } from "./timing";

// Scene 01: Digital Nepal from the air, one question, a street that ends at the photocopy shop, and a hard cut into the machine.
const T = { digital: at("Digital"), nepal: at("Nepal"), sab: at("सबैभन्दा"), badhi: at("बढी"), faida: at("फाइदा"), kaslai: at("कसलाई"), thaha: at("थाहा"), sarkari: at("सरकारी"), bahira: at("कार्यालयबाहिरको"), photo: at("Photocopy"), pasal: at("पसललाई") };
export const HOOK_CUT = T.photo - 2;

// real places on the outline (its own 1000-wide projection), joined like a network
const K = 0.98, OX = 50, OY = 640, NODES: [number, number][] = [[648, 372], [560, 330], [500, 420], [405, 300], [300, 250], [170, 190], [90, 150], [730, 420], [840, 440], [930, 470], [610, 470], [235, 330]];
const LINKS = [[0, 1], [1, 3], [3, 4], [4, 5], [5, 6], [0, 7], [7, 8], [8, 9], [0, 10], [10, 2], [2, 3], [4, 11], [11, 5], [10, 7]];
const Valley: React.FC = () => {
  const f = useCurrentFrame(), draw = ramp(f, -10, 20, ease.out), out = ramp(f, T.sab - 8, T.sab + 4);
  return (
    <AbsoluteFill>
      <Clip src="photocopy/kathmandu-dharahara-junction-people-vertical.mp4" a={0} b={T.sab + 12} from={1} zoom={[1.3, 1.08]} pos="50% 30%" grade="cool" />
      <Dark top={0.3} bottom={0.7} all={0.06} />
      <Svg style={{ opacity: 1 - out }}>
        <g transform={`translate(${OX} ${OY}) scale(${K})`}>
          <path d={nepal.claim} fill="rgba(49,133,255,.22)" stroke="#a9cdff" strokeWidth={3} opacity={draw} /><path d={nepal.path} fill="rgba(49,133,255,.22)" stroke="#a9cdff" strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 18px rgba(80,160,255,.9))" }} />
          {LINKS.map(([i, j], k) => { const [a, b] = [NODES[i], NODES[j]], p = ramp(f, 2 + k * 1.5, 12 + k * 1.5), q = ((f * 0.034 + k * 0.23) % 1); return p <= 0 ? null : <g key={k}><path d={`M ${a[0]} ${a[1]} L ${a[0] + (b[0] - a[0]) * p} ${a[1] + (b[1] - a[1]) * p}`} stroke="#8fd0ff" strokeWidth={3.4} opacity={0.75} />{p >= 1 && <circle cx={a[0] + (b[0] - a[0]) * q} cy={a[1] + (b[1] - a[1]) * q} r={6} fill="#fff" />}</g>; })}
          {NODES.map(([x, y], i) => { const p = boing(f, i * 1.6, 12), r = (f * 1.1 + i * 7) % 30; return p <= 0 ? null : <g key={i}><circle cx={x} cy={y} r={8 + r} fill="none" stroke="#48E6A9" strokeWidth={2.6} opacity={1 - r / 30} /><circle cx={x} cy={y} r={(i ? 10 : 17) * p} fill={i ? "#48E6A9" : L.yellow} /></g>; })}
        </g>
      </Svg>
      <Big rows={[[["DIGITAL", T.digital - 3]], [["NEPAL", T.nepal - 2, L.yellow]]]} top={262} size={[212, 236]} lh={1} out={T.sab - 6} st="slam" />
    </AbsoluteFill>
  );
};
const Who: React.FC = () => {
  const f = useCurrentFrame(), a = T.sab - 4;
  const q = boing(f, T.kaslai, 14);
  return (
    <AbsoluteFill>
      <Clip src="photocopy/kathmandu-old-street-people-motorbikes-vertical.mp4" a={a - 10} b={T.sarkari + 12} from={1.5} zoom={[1.04, 1.2]} grade="day" />
      <Dark top={0.66} bottom={0.6} all={0.18} />
      <Big rows={[[["सबैभन्दा", T.sab - 2]], [["बढी", T.badhi - 2], ["फाइदा", T.faida - 2, L.yellow]]]} top={300} size={[176, 176]} st="rise" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", ...shake(f, T.kaslai + 4, 16) }}><div style={{ display: "inline-block", transform: `scale(${q}) rotate(${-3 + 1.4 * Math.sin(f / 7)}deg)`, background: L.red, borderRadius: 34, padding: "6px 54px 26px", fontFamily: "Mukta", fontWeight: 800, fontSize: 220, lineHeight: 1.12, color: "#fff", boxShadow: "0 40px 80px -24px rgba(0,0,0,.7)" }}>कसलाई?</div></div>
    </AbsoluteFill>
  );
};
// the camera follows him out of the office gate, along the pavement, to the shop
const Street: React.FC = () => {
  const f = useCurrentFrame(), cam = ramp(f, T.bahira - 10, T.photo - 6, ease.inOut) * 760, sky = "linear-gradient(180deg,#8ec5ea 0%,#d8edf6 52%,#f3e6cf 70%)", x = 190 + cam * 1.06, near = ramp(f, T.photo - 12, T.photo - 2, ease.in);
  return (
    <AbsoluteFill style={{ background: sky }}>
      <AbsoluteFill style={{ transform: `scale(${1 + near * 0.5})`, transformOrigin: "640px 1240px" }}>
      <Svg>
        <g transform={`translate(${-cam * 0.25} 0)`}><path d="M -40 1120 C 160 900 300 1000 420 880 C 560 740 660 940 800 860 C 960 770 1080 960 1240 840 C 1360 780 1500 980 1700 900 V 1500 H -40 Z" fill="#8fb39a" /><path d="M -40 1240 C 200 1080 420 1200 640 1110 C 900 1010 1100 1180 1400 1080 L 1700 1130 V 1500 H -40 Z" fill="#6f9a83" />
          {Array.from({ length: 26 }).map((_, i) => { const w = 60 + rand(i) * 50, h = 90 + rand(i * 2.3) * 190, bx = -30 + i * 66; return <g key={i}><rect x={bx} y={1290 - h} width={w} height={h + 220} fill={["#d8a47c", "#e8d3b4", "#c98c66", "#efe3cd", "#b97d5c"][i % 5]} />{Array.from({ length: Math.floor(h / 48) }).map((_, r) => <g key={r}><rect x={bx + 10} y={1304 - h + r * 48} width={14} height={20} fill="#6d8ea3" /><rect x={bx + w - 26} y={1304 - h + r * 48} width={14} height={20} fill="#6d8ea3" /></g>)}</g>; })}</g>
        <g transform={`translate(${-cam} 0)`}>
          <rect x={-100} y={FLOOR - 8} width={2200} height={440} fill="#b9b2a6" /><rect x={-100} y={FLOOR - 8} width={2200} height={22} fill="#8f887c" /><rect x={-100} y={FLOOR + 170} width={2200} height={260} fill="#5a5c66" /><path d={`M -100 ${FLOOR + 300} H 2100`} stroke="#e9e4d8" strokeWidth={10} strokeDasharray="90 70" />
          <GovBuilding x={640} y={FLOOR} s={1.24} />
          <CopyShop x={1500} y={FLOOR} s={1.42} flash={f % 16 < 8 ? 1 : 0.2} />
          <Person id="hk" f={f} x={x} y={hipY(1.14)} s={1.14} pose={mixPose(walk((f - T.sarkari) / 8.5, { n: { x: 44, y: 150, b: -1, h: "grip", a: -30 } }), ps({ n: { x: 44, y: 150, b: -1, h: "grip", a: -30 } }), ramp(f, T.photo - 8, T.photo - 2))} face={FACE.look} propN={<FolderInHand s={0.8} />} />
        </g>
      </Svg>
      </AbsoluteFill>
      <Big rows={[[["सरकारी", T.sarkari - 2]], [["कार्यालय", T.sarkari + 6]]]} top={262} size={[150, 150]} out={T.bahira + 2} st="flip" />
      <Big rows={[[["बाहिरको…", T.bahira + 6, L.yellow]]]} top={290} size={190} st="flip" />
    </AbsoluteFill>
  );
};
// paper leaves the tray and flies past the camera
export const FlyingSheets: React.FC<{ a: number; n?: number; b?: number; every?: number; ox?: number; oy?: number }> = ({ a, n = 26, b = 99999, every = 1.7, ox = 420, oy = 900 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ perspective: 1200, opacity: 1 - ramp(f, b - 8, b) }}>{Array.from({ length: n }).map((_, i) => {
    const t = (f - a - i * every) / 20; if (t <= 0 || t >= 1) return null;
    const an = rand(i * 2.9) * 6.28, d = 260 + rand(i * 5.1) * 820, e = Math.pow(t, 1.35), z = -500 + 1500 * e;
    return <div key={i} style={{ position: "absolute", left: ox - 120, top: oy - 160, width: 240, height: 330, background: "linear-gradient(120deg,#fff,#eef1f6)", borderRadius: 4, boxShadow: "0 20px 40px -14px rgba(0,0,0,.5)", transform: `translate3d(${Math.cos(an) * d * e}px,${Math.sin(an) * d * e - 200 * t}px,${z}px) rotateX(${(rand(i) - 0.5) * 220 * t}deg) rotateY(${(rand(i + 9) - 0.5) * 260 * t}deg) rotateZ(${(rand(i + 4) - 0.5) * 200 * t}deg)`, opacity: Math.min(1, t * 6) * (1 - ramp(t, 0.86, 1)) }}>{Array.from({ length: 7 }).map((_, k) => <div key={k} style={{ height: 9, width: `${50 + rand(i + k * 3) * 34}%`, margin: `${k ? 28 : 34}px 0 0 24px`, background: "#b9c1cf", borderRadius: 6 }} />)}</div>;
  })}</AbsoluteFill>;
};
const Machine: React.FC = () => {
  const f = useCurrentFrame(), a = HOOK_CUT;
  return (
    <AbsoluteFill style={{ background: "#0b0d12" }}>
      <AbsoluteFill style={shake(f, a, 20, 10)}>
        <Clip src="photocopy/printer-page-coming-out-vertical-not-nepal.mp4" a={a} b={S.loop + 12} from={2.4} rate={1.5} zoom={[1.36, 1.12]} grade="day" />
        <div style={{ position: "absolute", left: 0, right: 0, height: 260, top: -260 + ((f - a) * 90) % 2300, background: "linear-gradient(180deg,rgba(210,255,236,0),rgba(228,255,244,.6) 48%,rgba(210,255,236,0))" }} />
        <Dark top={0.45} bottom={0.55} all={0.05} />
        <FlyingSheets a={a - 1} />
      </AbsoluteFill>
      <AbsoluteFill style={shake(f, T.pasal + 2, 22, 11)}>
        <Big rows={[[["PHOTOCOPY", T.photo - 3, L.yellow]]]} top={516} size={170} st="slam" />
        <Big rows={[[["पसललाई!", T.pasal - 3]]]} top={690} size={264} st="slam" />
      </AbsoluteFill>
      <Tag style={{ left: 54, bottom: 470 }} size={26}>दृश्यात्मक प्रस्तुति</Tag>
    </AbsoluteFill>
  );
};
export const hookShots = (): Cut[] => [
  { a: 0, how: "cut", type: "slam", punch: [T.digital, T.nepal], el: <Valley /> },
  { a: T.sab - 4, how: "dive", at: [540, 1000], type: "rise", punch: [T.kaslai + 3], half: 6, el: <Who /> },
  { a: T.sarkari - 5, how: "push", type: "flip", half: 6, el: <Street /> },
  { a: HOOK_CUT, how: "cut", type: "slam", punch: [T.photo, T.pasal], el: <Machine /> },
];
export const hookFx = (): Fx[] => [
  { f: 0, s: "data", v: 0.6 }, { f: T.digital - 1, s: "stamp", v: 0.6 }, { f: T.nepal, s: "stamp", v: 0.7 }, { f: T.kaslai + 1, s: "pop", v: 0.8 }, { f: T.sarkari + 4, s: "step", v: 0.5 }, { f: T.sarkari + 13, s: "step", v: 0.5 }, { f: T.bahira + 2, s: "step", v: 0.5 }, { f: T.bahira + 11, s: "step", v: 0.5 },
  { f: HOOK_CUT, s: "copier", v: 1 }, { f: HOOK_CUT + 2, s: "eject", v: 0.8 }, { f: T.pasal, s: "stamp", v: 0.9 }, { f: T.pasal + 6, s: "paper", v: 0.8 },
];
