import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, ease, ramp, rand } from "../traffic-jam/theme";
import { KtmView } from "../traffic-jam/CharKtm";
import { camAt } from "../holidays/CitSets";
import { gesture, spr } from "../internet-4g/moves";
import { L } from "./kit";
import { Bubble, Bulb, Kinetic } from "./Props";
import { Founder, type Pose } from "./Founder";
import { EX, HAND, HX, Investor, STAND, blinkAt, exprAt, speak } from "./Folk";
import { at, endOf, scenes } from "./timing";

// Scene 3: the pitch. "Idea त राम्रो छ… पहिला काम गरेर देखाउनुस्।" → disbelief → push-in: काम गर्न पैसा चाहियो!
const K = 1.5, RY = 1330, FX = 292, IX = 800; // both sit behind the table
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const Slide: React.FC<{ f: number; id: string }> = ({ f, id }) => (
  <g>
    <rect width={430} height={290} rx={6} fill="#0f2348" />
    <rect width={430} height={290} rx={6} fill={`url(#${id}-sl)`} />
    <text x={26} y={52} fontFamily={F.dev} fontWeight={800} fontSize={34} fill="#fff">मेरो Startup Idea</text>
    <rect x={26} y={66} width={92} height={7} rx={3} fill={L.red} />
    <g transform="translate(112 164)"><Bulb id={`${id}-b`} on={1} size={84} f={f} /></g>
    <g transform="translate(210 98)">
      {[0.34, 0.5, 0.46, 0.7, 1].map((h, i) => <rect key={i} x={i * 38} y={150 - 140 * h * ramp(f, scenes().investor + 14 + i * 5, scenes().investor + 32 + i * 5)} width={26} height={140 * h * ramp(f, scenes().investor + 14 + i * 5, scenes().investor + 32 + i * 5)} rx={4} fill={i === 4 ? L.yellow : "#5b9bff"} />)}
      <path d="M -8 152 H 196" stroke="#a9cdff" strokeWidth={3} opacity={0.6} />
    </g>
  </g>
);

export const Meeting: React.FC = () => {
  const f = useCurrentFrame();
  const s = scenes();
  const good = at("Idea त राम्रो"), first = at("पहिला अलिकति"), kaam1 = first + 18, show = endOf("गरेर देखाउनुस् न");
  const are = at("अरे काम"), kaam = at("काम गरेर देखाउन पैसा"), paisa = at("पैसा चाहिएकै"), chah = at("चाहिएकै"), you = at("तपाईंलाई भेट्न");
  const cam = camAt(f, [[s.investor - 7, 545, 905, 1.0], [good, 552, 900, 1.05], [first + 6, 640, 900, 1.12], [kaam1 + 14, 600, 895, 1.12], [are - 5, 470, 880, 1.2]]);
  // the push-in on "अरे", then back out to the two of them on "तपाईंलाई"
  const push = ramp(f, are - 3, are + 9, ease.out), back = ramp(f, you - 8, you + 10, ease.inOut);
  const drift = ramp(f, are + 9, you - 8, (t) => t);
  const z = mix(mix(cam.z, 1.96 + 0.12 * drift, push), 1.1, back);
  const cx = mix(mix(cam.x, FX + 6, push), 545, back), cy = mix(mix(cam.y, 772, push), 776, back);
  const T = `translate(540 900) scale(${z.toFixed(4)}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`;
  const far = `translate(540 900) scale(${(1 + (z - 1) * 0.86).toFixed(4)}) translate(${(-(540 + (cx - 540) * 0.86)).toFixed(2)} ${(-(900 + (cy - 900) * 0.86)).toFixed(2)})`;
  const sx = (x: number) => 540 + (x - cx) * z, sy = (y: number) => 900 + (y - cy) * z;
  const iso = push * (1 - 0.45 * back); // the room falls away

  // founder: hopeful → stunned → pleading
  const talkF = (f < good - 4) || (f >= are && f < s.loop);
  const mouth = talkF ? 0.35 + 0.65 * Math.abs(Math.sin(f * 0.62) * Math.cos(f * 0.23)) : 0;
  const eF0 = exprAt(f, [[0, { ...HX.happy, gx: 0.7 }], [good + 2, { ...HX.happy, gx: 0.9, gy: -0.1 }, 6], [first + 8, { ...HX.puzzled, gx: 0.9 }, 7], [kaam1 + 8, { ...HX.whatthe, gx: 0.8, gy: -0.1 }, 6], [are - 8, { ...EX.deadpan, gx: 0.1 }, 5], [are, { ...HX.worry, gx: 0.05, gy: 0 }, 5], [paisa - 2, { ...HX.annoyed, gx: 0, gy: 0 }, 5], [you - 4, { ...HX.worry, gx: 0.9, gy: 0 }, 7]]);
  const eF = talkF ? speak(eF0, mouth, 0.35) : eF0;
  const g1 = gesture(f, s.investor + 2, first + 4), plead = spr(f, are, 15, 150), offer = spr(f, you - 2, 14, 130);
  const turn = mix(0.42, 0.08, push) + 0.36 * back;
  const beat = Math.sin((f - are) / 5) * 5 * plead, arc = Math.sin(Math.min(1, plead) * Math.PI); // the hands swing out wide, elbows never cross
  const rest: Partial<Pose> = { ikR: [-66, -52, 1], handAbsR: -58, xR: undefined, handR: HAND.flat };
  const poseF: Pose = {
    ...STAND, yaw: turn, headYaw: turn + 0.1 - 0.12 * push * (1 - back), spine: 2 + 3 * back - 1.5 * ramp(f, kaam1, kaam1 + 8) * (1 - push), head: mix(-3, 4, ramp(f, kaam1 + 4, kaam1 + 16)) + 1.4 * Math.sin(f / 11) - 5 * push, nod: 3 * Math.sin(f / 9) * (f < good ? 1 : 0.2),
    ...rest,
    ...g1,
    ...(f > first + 20 ? { ikL: [62, -52, -1] as [number, number, number], foreL: undefined, handAbsL: 52, xL: undefined, handL: { ...HAND.flat, side: -1 as const } } : {}),
    // both palms up in the close-up: "how, without money?"
    ...(plead > 0.12 ? {
      ikR: [mix(-92, -128, plead) - 75 * arc - 10 * offer, mix(20, -186, plead) + beat, -1], foreR: [0.8, 0.92], handAbsR: mix(20, 128, plead), xR: { k: "open", splay: 0.9, curl: 0.24, lag: 4, thumb: -1 },
      ikL: [mix(92, 128, plead) + 75 * arc + 26 * offer, mix(20, -186, plead) - beat + 46 * offer, 1], foreL: [mix(0.86, 0.8, plead) + 0.12 * offer, 0.93], handAbsL: mix(-20, -128, plead) + 24 * offer, xL: { k: "open", splay: 0.85, curl: 0.24, lag: -4 },
    } as Partial<Pose> : {}),
  };
  const shrug = 7 * plead * (1 - 0.6 * back);

  // investor: a polite nod, then the open palm that asks to be shown
  const talkI = (f >= good && f < good + 24) || (f >= first && f < show);
  const eI0 = exprAt(f, [[0, { ...HX.lean, gx: -0.8 }], [good - 4, { ...HX.happy, gx: -0.8 }, 6], [first - 2, { ...HX.smug, gx: -0.8, mo: 1 }, 6], [show, { ...HX.flat, gx: -0.8 }, 6], [you + 2, { ...EX.startle, gx: -0.8 }, 6]]);
  const eI = talkI ? speak(eI0, 0.3 + 0.6 * Math.abs(Math.sin(f * 0.55) * Math.cos(f * 0.19)), 0.3) : eI0;
  const ask = spr(f, first + 2, 14, 140) - spr(f, show + 4, 16, 130), nodI = f > good && f < first ? 7 * Math.sin((f - good) / 3.4) ** 2 : 0;
  const poseI: Pose = {
    ...STAND, yaw: -0.4, headYaw: -0.5, spine: -1.5 - 1.5 * ask + 3 * spr(f, you + 2, 15, 120), head: 3 + 1.2 * Math.sin(f / 15) - 4 * ask, nod: nodI,
    ikL: [62, -56, -1], handAbsL: 52, xL: undefined, handL: { ...HAND.flat, side: -1 },
    ikR: [mix(-62, -134, ask), mix(-56, -132 + 5 * Math.sin(f / 5), ask), ask > 0.05 ? -1 : 1], foreR: [mix(1, 0.8, ask), mix(1, 0.93, ask)], handAbsR: mix(-46, 118, ask),
    ...(ask > 0.3 ? { xR: { k: "open", splay: 0.8, curl: 0.3, lag: 4, thumb: -1 } } : { xR: undefined, handR: HAND.flat }),
  };
  const F0 = { id: "mtf", pose: { ...poseF, shoulderUp: shrug }, e: { ...eF, lid: eF.lid * (f > are - 8 && f < are + 14 ? 1 : blinkAt(f, 4, first + 10)) }, f, hideLegs: true, light: 1, rim: "#ffd9a8", glow: 0.1 + 0.12 * iso, glowColor: "#9cc8ff", hairLag: Math.sin(f / 9) + 6 * (ramp(f, are - 3, are + 3) - ramp(f, are + 3, are + 12)) };
  const I0 = { id: "mti", pose: poseI, e: { ...eI, lid: eI.lid * blinkAt(f, 17, you) }, f, hideLegs: true, light: -1, rim: "#cfe2ff" };

  return (
    <AbsoluteFill style={{ background: "#0b1222", overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="mt-wall" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#1a2742" /><stop offset="0.45" stopColor="#31415f" /><stop offset="1" stopColor="#1b2438" /></linearGradient>
          <linearGradient id="mt-slat" x1={0} x2={1}><stop offset="0" stopColor="#4a3428" /><stop offset="0.5" stopColor="#7a563f" /><stop offset="1" stopColor="#3b291f" /></linearGradient>
          <linearGradient id="mt-top" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#c08a5c" /><stop offset="0.5" stopColor="#8f5f3c" /><stop offset="1" stopColor="#6d452b" /></linearGradient>
          <linearGradient id="mt-front" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#4b2f1d" /><stop offset="0.25" stopColor="#2c1b12" /><stop offset="1" stopColor="#100a08" /></linearGradient>
          <linearGradient id="mts-sl" x1={0} y1={0} x2={1} y2={1}><stop offset="0" stopColor="#3185ff" stopOpacity={0.35} /><stop offset="1" stopColor="#3185ff" stopOpacity={0} /></linearGradient>
          <linearGradient id="mt-lap" x1={0} y1={0} x2={1} y2={1}><stop offset="0" stopColor="#dfe5ee" /><stop offset="1" stopColor="#8b95a7" /></linearGradient>
          <radialGradient id="mt-down"><stop offset="0" stopColor="#ffe6b8" stopOpacity={0.6} /><stop offset="1" stopColor="#ffcf84" stopOpacity={0} /></radialGradient>
          <radialGradient id="mt-spot" cx={0.5} cy={0.56} r={0.62}><stop offset="0" stopColor="#0a1122" stopOpacity={0} /><stop offset="0.42" stopColor="#0a1122" stopOpacity={0.24} /><stop offset="1" stopColor="#040814" stopOpacity={0.96} /></radialGradient>
          <clipPath id="mt-win"><rect x={600} y={270} width={520} height={690} rx={4} /></clipPath>
          <filter id="mt-soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={2.2} /></filter>
        </defs>
        {/* the room */}
        <g transform={far}>
          <rect x={-600} y={-400} width={2300} height={2400} fill="url(#mt-wall)" />
          {/* timber slats on the left, glass over the valley on the right */}
          {Array.from({ length: 13 }).map((_, i) => <rect key={i} x={-250 + i * 25} y={-400} width={16} height={2000} fill="url(#mt-slat)" opacity={0.75} />)}
          <g clipPath="url(#mt-win)"><g transform={`translate(${230 - (cx - 540) * 0.1} 130) scale(1.02)`} filter="url(#mt-soft)"><KtmView dawn={0.82} f={f} id="mt-ktm" lights={0.25} /></g><path d="M 640 270 H 800 L 700 960 H 600 V 560 Z" fill="#fff" opacity={0.07} /></g>
          <g fill="none" stroke="#141d30" strokeWidth={16}><rect x={600} y={270} width={520} height={690} rx={4} /><path d="M 862 270 V 960 M 600 790 H 1120" strokeWidth={9} /></g>
          <rect x={584} y={962} width={560} height={18} fill="#46587c" />
          {/* wall screen with his pitch */}
          <g transform="translate(92 336)">
            <rect x={-12} y={-12} width={454} height={314} rx={14} fill="#060b16" /><rect x={-12} y={-12} width={454} height={314} rx={14} fill="none" stroke="#5a6b8c" strokeWidth={2} />
            <Slide f={f} id="mts" />
          </g>
          <ellipse cx={307} cy={500} rx={420} ry={330} fill="#3185ff" opacity={0.1} />
          {[150, 460, 860].map((x) => <g key={x}><ellipse cx={x} cy={150} rx={230} ry={210} fill="url(#mt-down)" opacity={0.55} /><rect x={x - 26} y={118} width={52} height={10} rx={5} fill="#fff3d0" /></g>)}
          {/* a plant in the corner */}
          <g transform="translate(560 1236)">{Array.from({ length: 9 }).map((_, i) => { const a = -78 + i * 19.5 + Math.sin(f / 26 + i) * 1.6, l = 150 + rand(i * 3.1) * 90; return <path key={i} transform={`rotate(${a} 0 -60)`} d={`M 0 -60 C ${-20} ${-60 - l * 0.4} ${-14} ${-60 - l * 0.8} 0 ${-60 - l} C 14 ${-60 - l * 0.8} 20 ${-60 - l * 0.4} 0 -60 Z`} fill={i % 2 ? "#2d6b4c" : "#3f8a60"} />; })}<path d="M -44 -70 H 44 L 34 20 H -34 Z" fill="#d9dde6" /></g>
        </g>
        <rect width={1080} height={1920} fill="#070d1c" opacity={0.62 * iso} />
        {/* the two of them, the table, then their arms on it */}
        <g transform={T}>
          <g opacity={1 - 0.75 * push * (1 - back)}>
            <path d={`M ${IX - 128} 1300 V 990 C ${IX - 128} 930 ${IX - 96} 910 ${IX - 50} 910 H ${IX + 62} C ${IX + 108} 910 ${IX + 140} 930 ${IX + 140} 990 V 1300 Z`} fill="#111827" /><path d={`M ${IX - 118} 1300 V 994 C ${IX - 118} 940 ${IX - 90} 922 ${IX - 48} 922 H ${IX + 60}`} fill="none" stroke="#51607f" strokeWidth={4} opacity={0.6} />
          </g>
          <path d={`M ${FX - 138} 1300 V 1010 C ${FX - 138} 956 ${FX - 106} 936 ${FX - 62} 936 H ${FX + 50} C ${FX + 94} 936 ${FX + 126} 956 ${FX + 126} 1010 V 1300 Z`} fill="#141c2e" /><path d={`M ${FX - 128} 1300 V 1014 C ${FX - 128} 964 ${FX - 100} 948 ${FX - 58} 948 H ${FX + 48}`} fill="none" stroke="#5d6d8f" strokeWidth={4} opacity={0.5} />
          <g transform={`translate(${IX} ${RY}) scale(${K})`} opacity={1}><Investor {...I0} only="body" /></g>
          <g transform={`translate(${FX} ${RY}) scale(${K})`}><Founder {...F0} only="body" /></g>
          <path d="M -500 1232 H 1600 L 1900 1396 H -800 Z" fill="url(#mt-top)" /><path d="M -500 1232 H 1600" stroke="#f0c493" strokeWidth={3} opacity={0.7} />
          <path d="M -800 1396 H 1900 V 2500 H -800 Z" fill="url(#mt-front)" /><path d="M -800 1396 H 1900" stroke="#d9a677" strokeWidth={5} opacity={0.75} />
          {[1262, 1300, 1346].map((y, i) => <path key={y} d={`M -700 ${y} C 100 ${y - 8 + i * 5} 700 ${y + 10} 1800 ${y - 3}`} stroke="#5a3520" strokeWidth={2} fill="none" opacity={0.3} />)}
          {/* reflections */}
          <ellipse cx={FX} cy={1262} rx={150} ry={22} fill="#2a170c" opacity={0.4} /><ellipse cx={IX} cy={1262} rx={160} ry={22} fill="#2a170c" opacity={0.4} />
          {/* his laptop, turned to the investor */}
          <g transform="translate(466 1330)">
            <ellipse cx={112} cy={12} rx={160} ry={16} fill="#1a0e07" opacity={0.5} />
            <path d="M -8 -6 L 196 -30 L 246 4 L 26 32 Z" fill="#aab3c3" /><path d="M 26 32 L 246 4 V 11 L 26 40 Z" fill="#5f6879" /><path d="M 22 -4 L 188 -23 L 214 -6 L 42 15 Z" fill="#2a3244" />
            <path d="M -14 -168 C -14 -176 -10 -181 -2 -182 L 178 -203 C 186 -204 190 -200 191 -192 L 197 -30 L -8 -6 Z" fill="url(#mt-lap)" />
            <g transform="matrix(0.428 -0.05 0.012 0.5 -6 -170)"><Slide f={f} id="mtl" /></g>
          </g>
          {/* papers, pen and a cup on the investor's side */}
          <g transform="translate(748 1338)"><path d="M -70 -14 L 78 -18 L 104 30 L -72 34 Z" fill="#f6f1e6" /><path d="M -48 -2 L 62 -5 M -48 10 L 74 7 M -50 22 L 30 20" stroke="#a7adbd" strokeWidth={4} /><path d="M 86 -26 L 140 24" stroke="#1b2233" strokeWidth={8} strokeLinecap="round" /></g>
          <g transform="translate(956 1306)"><ellipse cx={0} cy={6} rx={50} ry={11} fill="#efe9dd" /><path d="M -32 -52 H 32 L 25 2 H -25 Z" fill="#fff" /><path d="M 31 -42 C 52 -42 50 -14 28 -14" fill="none" stroke="#fff" strokeWidth={7} /><ellipse cx={0} cy={-52} rx={32} ry={7} fill="#7a4a2a" />{[0, 1].map((k) => { const ph = ((f + k * 21) % 44) / 44; return <path key={k} d={`M ${-8 + k * 16} ${-64 - ph * 54} c -10 -14 10 -24 0 -40`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.28 * Math.sin(ph * Math.PI)} />; })}</g>
          <g transform={`translate(${IX} ${RY}) scale(${K})`}><Investor {...I0} only="arms" /></g>
          <g transform={`translate(${FX} ${RY}) scale(${K})`}><Founder {...F0} only="arms" /></g>
        </g>
        <rect width={1080} height={1920} fill="url(#mt-spot)" opacity={iso * 0.9} />
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,8,20,.86) 0%, rgba(4,8,20,.72) 34%, rgba(4,8,20,0) 52%)", opacity: ramp(f, are, are + 10) }} />
      <Bubble at={good} out={first - 5} x={sx(IX) - 372} y={sy(772) - 226} tail="br" size={60}>Idea त राम्रो छ...</Bubble>
      <Bubble at={first} out={are - 7} x={sx(IX) - 372} y={sy(772) - 306} tail="br" size={62}>पहिला काम गरेर<br />देखाउनुस्।</Bubble>
      <Kinetic words={[{ t: "अरे,", at: are }]} out={kaam - 7} size={190} style={{ top: 420 }} />
      <Kinetic words={[{ t: "काम", at: kaam }, { t: "गर्न", at: kaam + 9 }]} size={140} style={{ top: 256 }} />
      <Kinetic words={[{ t: "पैसा", at: paisa, c: L.yellow }]} size={250} style={{ top: 424, transform: `scale(${1 + 0.03 * spr(f, paisa, 8, 200) + 0.03 * drift})` }} />
      <Kinetic words={[{ t: "चाहियो!", at: chah }]} size={176} style={{ top: 690 }} />
    </AbsoluteFill>
  );
};
