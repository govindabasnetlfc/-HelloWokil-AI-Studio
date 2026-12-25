import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { Chip, Glow, Rays, Sparks, T, sp } from "../internet-4g/EvParts";
import { gesture } from "../internet-4g/moves";
import { L, Note } from "../holidays/kit";
import { BankRoom } from "./PartA";
import { EX, Employee, HAND, HX, STAND, blinkAt, exprAt, speak } from "../holidays/People";
import { Bg, Bubble, Bulb, Coin, Founder, G, Icon, Push, Svg, Tx } from "./art";
import { at, endOf, scenes } from "./timing";

// ---------- 11: buy the first one ----------
export const buyCues = () => ({ in: scenes().buy, st: at("startup", 2), sm: at("सामान"), pa: at("पहिला"), af: at("आफैँ"), kin: at("किन"), gr: at("ग्राहक पाए"), rin: at("ऋण नै"), kam: at("कम"), end: scenes().steps });
export const Buy: React.FC = () => {
  const f = useCurrentFrame(), c = buyCues(), mv = ramp(f, c.pa - 2, c.kin, ease.inOut), back = ramp(f, c.kin, c.gr + 4, ease.inOut), low = ramp(f, c.rin, c.kam + 8, ease.inOut);
  return (
    <AbsoluteFill>
      <Bg tone="gold" />
      <Push a={c.in} b={c.end + 6} to={1.05}>
        <Svg>
          {/* the government office */}
          <g transform="translate(748 760)"><rect x={-240} y={-90} width={480} height={380} fill="#f3efe4" /><path d="M -280 -90 H 280 L 240 -150 H -240 Z" fill="#b3262b" /><rect x={-90} y={-230} width={180} height={80} fill="#e9e2d0" /><path d="M -110 -230 H 110 L 0 -300 Z" fill="#b3262b" />
            {[-206, -136, 104, 174].map((x) => <rect key={x} x={x} y={-90} width={34} height={380} fill="#d8cfb8" />)}<path d="M -66 290 V 60 A 66 66 0 0 1 66 60 V 290 Z" fill="#3a2013" /><rect x={-290} y={290} width={580} height={34} rx={8} fill="#cfc5ab" />
            <rect x={-170} y={-80} width={340} height={84} rx={14} fill="#123a7a" /><Tx x={0} y={-18} s={58}>सरकार</Tx></g>
          {/* the first order */}
          <g transform={`translate(${210 + 560 * mv} ${990 - 60 * Math.sin(mv * Math.PI)}) scale(${(1.35 - 0.6 * mv) * sp(f, c.st)})`} opacity={1 - ramp(f, c.kin - 3, c.kin + 2)}>
            <path d="M -130 -60 L 0 -126 L 130 -60 V 90 L 0 156 L -130 90 Z" fill="#d99a4e" stroke="#7d5232" strokeWidth={7} strokeLinejoin="round" /><path d="M -130 -60 L 0 6 L 130 -60 M 0 6 V 156" fill="none" stroke="#7d5232" strokeWidth={7} /><path d="M 0 6 L 130 -60 V 90 L 0 156 Z" fill="#b87a36" /><rect x={-118} y={8} width={108} height={62} rx={8} fill="#fff" transform="skewY(27) translate(0 22)" /><g transform="skewY(27)"><Tx x={-64} y={76} s={26} en c={L.ink}>STARTUP</Tx></g>
          </g>
          {back > 0 && Array.from({ length: 7 }).map((_, i) => { const p = Math.max(0, Math.min(1, back * 1.6 - i * 0.1)); return p > 0 && p < 1 ? <Coin key={i} x={770 - 560 * p} y={960 - Math.sin(p * Math.PI) * 260} r={44} sq={Math.cos(p * 14)} /> : null; })}
          <g transform="translate(210 1010)" opacity={ramp(f, c.kin + 4, c.kin + 10)}><circle r={120} fill="#0b1a35" stroke={G} strokeWidth={9} /><Icon k="shop" s={1.5} /></g>
          {/* the loan bar shrinks */}
          {f >= c.gr && <g opacity={ramp(f, c.gr, c.gr + 6)}>
            <rect x={70} y={1210} width={940} height={270} rx={44} fill="rgba(5,11,24,.72)" stroke="rgba(255,255,255,.25)" strokeWidth={3} />
            <Tx x={120} y={1308} s={66} a="start">ग्राहक</Tx><rect x={340} y={1256} width={620} height={66} rx={33} fill="#22304f" /><rect x={340} y={1256} width={120 + 500 * ramp(f, c.gr, c.rin, ease.inOut)} height={66} rx={33} fill="#37E9B0" />
            <Tx x={120} y={1424} s={66} a="start">ऋण</Tx><rect x={340} y={1372} width={620} height={66} rx={33} fill="#22304f" /><rect x={340} y={1372} width={620 - 430 * low} height={66} rx={33} fill={L.red} />
          </g>}
        </Svg>
      </Push>
      <T t="पहिला" at={c.pa} x={56} w={440} y={172} size={116} align="left" />
      <T t="आफैँ किन!" at={c.af} x={56} w={860} y={290} size={168} align="left" color={G} />
      <Note at={c.in + 4} tone="yellow" style={{ left: 56, top: 82, fontSize: 36, padding: "4px 24px 9px", borderRadius: 16 }}>सुझाव</Note>
    </AbsoluteFill>
  );
};

// ---------- 12: and us ----------
export const stepCues = () => ({ in: scenes().steps, h: at("हामी"), a: at("कम्पनी"), b: at("हिसाब"), c: at("सानै"), d: at("बिक्री", 2), aj: at("आजै"), end: scenes().road });
export const Steps: React.FC = () => {
  const f = useCurrentFrame(), c = stepCues();
  const S = [["paper", "कम्पनी दर्ता", c.a, "#7FB2FF"], ["book", "हिसाब सफा", c.b, G], ["shop", "बिक्री सुरु", c.d, "#37E9B0"]] as const;
  const X = [230, 460, 690], Y = [1365, 1190, 1015]; // the top of each stair
  const hop = (t0: number) => ramp(f, t0 - 4, t0 + 7, ease.inOut), p = [hop(c.a), hop(c.b), hop(c.d)];
  let x = 150, y = 1500, j = 0; p.forEach((q, i) => { x += (X[i] - x) * q; y += (Y[i] - y) * q; j += Math.sin(q * Math.PI) * 90; });
  const e = exprAt(f, [[0, HX.talk], [c.a, HX.happy, 6]]);
  return (
    <AbsoluteFill>
      <Bg tone="navy" cy={24} /><Glow x={880} y={420} r={620} c="rgba(255,212,71,.3)" />
      <Push a={c.in} b={c.end + 6} to={1.05} o="60% 40%">
        <Svg>
          {S.map(([k, t, a, col], i) => { const s = 0.35 + 0.65 * sp(f, a - 4, { damping: 14 }), on = f >= a - 2; return (
            <g key={k}><rect x={X[i] - 130} y={Y[i]} width={1080} height={900} fill={["#17366e", "#1d438a", "#2552a8"][i]} opacity={0.35 + 0.65 * s} /><rect x={X[i] - 130} y={Y[i]} width={1080} height={16} fill={on ? col : "#3a5488"} />
            </g>); })}
          {S.map(([k, t, a, col], i) => f >= a - 2 ? <g key={k} transform={`translate(${X[i] - 100} ${Y[i] + 100}) scale(${sp(f, a - 2, { damping: 11 })})`}><g transform="translate(62 0)"><Icon k={k} s={1.0} c2={col} /></g><Tx x={130} y={28} s={74} a="start">{t}</Tx></g> : null)}
          <g transform={`translate(1000 ${Y[2]})`}><path d="M 0 0 V -300" stroke="#fff" strokeWidth={10} strokeLinecap="round" /><path d={`M 0 -298 C -50 ${-318 + Math.sin(f / 5) * 10} -100 ${-270 - Math.sin(f / 5) * 10} -160 -286 V -196 C -100 ${-180 - Math.sin(f / 5) * 10} -50 ${-226 + Math.sin(f / 5) * 10} 0 -206 Z`} fill={L.red} /></g>
          <Founder id="st" x={x} y={y - 383 + 6 - j} k={1.0} f={f} e={{ ...e, gx: 0.4, lid: e.lid * blinkAt(f, 4, c.in) }} rim="#ffe9a0" pose={{ yaw: 0.3, headYaw: 0.3, ...(j > 12 ? { armR: [48, -40, 0] as [number, number, number], xR: { k: "open", splay: 0.8, curl: 0.2 } as const } : {}), ...(f > c.d + 6 ? gesture(f, c.d + 6, 9999) : {}) }} />
        </Svg>
      </Push>
      <T t="अनि हामी?" at={c.in + 3} x={56} w={820} y={150} size={160} align="left" color={G} out={c.d - 6} />
      <T t="आजै!" at={c.aj} x={56} w={820} y={150} size={220} align="left" color={G} />
      <Sparks at={c.aj} x={300} y={260} n={24} v={22} />
    </AbsoluteFill>
  );
};

// ---------- 13: easy to say, hard to build ----------
export const roadCues = () => ({ in: scenes().road, v: at("विदेश"), n: at("नजाऊ"), sj: at("सजिलो"), d: at("देशमै"), t: at("टिक्ने"), b: at("बाटो"), bn: at("बनाउन"), g: at("गाह्रो"), end: scenes().door });
export const Road: React.FC = () => {
  const f = useCurrentFrame(), c = roadCues(), cut = ramp(f, c.d - 7, c.d + 3, ease.inOut), draw = ramp(f, c.b - 4, c.g + 14, ease.inOut);
  const pl = ramp(f, c.in, c.d, (t) => t), e = exprAt(f, [[0, HX.lean], [c.g, EX.gritted, 6]]);
  const PATH = "M 540 1640 C 380 1520 330 1430 520 1330 C 720 1230 760 1160 610 1080 C 480 1010 560 950 640 890";
  return (
    <AbsoluteFill style={{ background: L.night }}>
      <AbsoluteFill style={{ transform: `translateX(${-1080 * cut}px)` }}>
        <Bg tone="red" />
        <Svg>
          <g transform={`translate(${-160 + 1300 * pl} ${760 - 200 * pl}) rotate(-9) scale(1.4)`}><path d="M -130 0 C -130 -22 90 -26 130 -4 C 140 4 130 14 110 16 L -110 18 C -126 18 -130 10 -130 0 Z" fill="#fff" /><path d="M -30 8 L -90 84 L -58 84 L 34 10 Z" fill="#c9d6ea" /><path d="M -112 -4 L -146 -62 L -118 -62 L -76 -10 Z" fill={L.red} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-60 + i * 32} cy={-6} r={6} fill="#3185FF" />)}</g>
          {/* an empty podium with a microphone: no real person */}
          <g transform="translate(540 1230)"><path d="M -210 0 H 210 L 168 420 H -168 Z" fill="#7d5232" /><path d="M -240 -34 H 240 L 210 6 H -210 Z" fill="#b07a48" /><path d="M 0 -34 C 0 -120 -20 -150 -36 -190" fill="none" stroke="#8794b0" strokeWidth={18} /><g transform="translate(-44 -230) rotate(-18)"><rect x={-44} y={-78} width={88} height={128} rx={44} fill="#c9d6ea" stroke="#fff" strokeWidth={6} /><path d="M -40 -40 H 40 M -40 -18 H 40 M -40 4 H 40" stroke="#4a587a" strokeWidth={7} /></g>
            {[0, 1, 2].map((i) => { const p = ((f - c.v) / 22 + i / 3) % 1; return <circle key={i} cx={-44} cy={-240} r={70 + p * 260} fill="none" stroke={G} strokeWidth={9 * (1 - p)} opacity={1 - p} />; })}</g>
        </Svg>
        <Bubble at={c.v - 2} x={70} y={270} w={820} h={250} tail={0.46}><span style={{ fontSize: 134, lineHeight: 1, paddingTop: 14, whiteSpace: "nowrap" }}>विदेश नजाऊ</span></Bubble>
        <Chip t="भन्न सजिलो" at={c.sj - 8} x={60} y={1392} size={104} tone="yellow" />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${1080 * (1 - cut)}px)`, background: "linear-gradient(180deg,#122a5a 0%,#4b5fa0 26%,#ff9d6b 44%,#ffd98a 52%)" }}>
        <Push a={c.d - 7} b={c.end + 6} to={1.08} o="60% 48%">
          <Svg>
            <circle cx={640} cy={860} r={120} fill="#fff1b5" /><Glow2 />
            <path d="M -40 900 L 150 640 L 260 760 L 400 600 L 560 800 L 700 660 L 860 800 L 1120 620 V 1300 H -40 Z" fill="#6c79ad" /><path d="M 150 640 L 260 760 L 196 780 L 130 730 Z M 400 600 L 560 800 L 470 780 L 400 700 L 330 720 Z M 700 660 L 860 800 L 760 770 L 700 730 L 650 750 Z" fill="#e8eefb" />
            <path d="M -40 1010 C 200 900 420 980 640 890 C 820 850 980 920 1120 880 V 1960 H -40 Z" fill="#3f6f4a" /><path d="M -40 1230 C 260 1110 560 1210 1120 1090 V 1960 H -40 Z" fill="#2f5a3c" /><path d="M -40 1480 C 300 1380 700 1450 1120 1330 V 1960 H -40 Z" fill="#234a30" />
            <path d={PATH} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={9} strokeDasharray="6 30" strokeLinecap="round" />
            <path d={PATH} fill="none" stroke="#3b3f46" strokeWidth={118} strokeLinecap="round" pathLength={1} strokeDasharray={`${draw * 0.72} 2`} /><path d={PATH} fill="none" stroke={G} strokeWidth={9} pathLength={100} strokeDasharray="3 3" style={{ clipPath: `inset(${(1 - draw * 0.62) * 100}% -200% -20% -200%)` }} />
            <Founder id="rd" x={300} y={1420} k={1.06} f={f} light={1} rim="#ffd9a8" e={{ ...e, gx: 0.6, lid: e.lid * blinkAt(f, 4, c.d) }}
              pose={{ yaw: 0.4, headYaw: 0.45, spine: 9 + 5 * Math.sin(f / 4), xR: undefined, xL: undefined, handR: { ...HAND.relaxed, curl: [0.86, 0.9, 0.95, 1] }, handL: { ...HAND.relaxed, curl: [0.86, 0.9, 0.95, 1], side: -1 }, ikR: [40, -120, 1], ikL: [120, -72, 1], handAbsR: -60, handAbsL: -60 }} />
            <g transform={`translate(300 1420) rotate(${9 + 5 * Math.sin(f / 4)}) scale(1.06)`}><path d="M 24 -148 L 190 -6" stroke="#8a5a34" strokeWidth={13} strokeLinecap="round" /><path d="M 178 -30 L 226 -4 L 236 60 L 172 36 Z" fill="#c9d6ea" stroke="#6d7a98" strokeWidth={4} /></g>
          </Svg>
        </Push>
        <T t="देशमै टिक्ने बाटो" at={c.d} x={40} w={870} y={170} size={116} mode="rise" style={{ WebkitTextStroke: "12px #0b1a35", paintOrder: "stroke" }} />
        <T t="बनाउन गाह्रो" at={c.bn} x={40} w={1000} y={320} size={174} color={G} style={{ WebkitTextStroke: "16px #0b1a35", paintOrder: "stroke" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Glow2: React.FC = () => <circle cx={640} cy={860} r={230} fill="#ffe9a0" opacity={0.3} />;

// ---------- 14: a door, not a speech ----------
export const doorCues = () => ({ in: scenes().door, b: at("भाषण"), h: at("होइन"), m: at("मौका"), d: at("देऊ", 2), end: scenes().answer });
export const Door: React.FC = () => {
  const f = useCurrentFrame(), c = doorCues(), op = ramp(f, c.m - 2, c.d + 10, ease.inOut), x = sp(f, c.h, { damping: 10 });
  return (
    <AbsoluteFill>
      <Bg tone="navy" /><AbsoluteFill style={{ background: `radial-gradient(70% 50% at 50% 50%, rgba(255,226,130,${0.75 * op}), rgba(0,0,0,0))` }} />
      <Rays cy={930} c="rgba(255,226,120,.16)" o={op} speed={0.8} />
      <Push a={c.in} b={c.end + 6} to={1.12} o="50% 50%">
        <div style={{ position: "absolute", left: 290, top: 560, width: 500, height: 860, background: "linear-gradient(180deg,#fffbe6,#ffd447)", border: "24px solid #7d5232", borderBottom: "none", boxSizing: "border-box", boxShadow: `0 0 ${160 * op}px ${40 * op}px rgba(255,212,71,.7)`, perspective: 1400 }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#1c447f,#2a5cab)", transformOrigin: "0% 50%", transform: `rotateY(${-104 * op}deg)`, border: "6px solid #123a7a", boxSizing: "border-box" }}><div style={{ position: "absolute", inset: "50px 50px 430px", border: "8px solid #163a72", borderRadius: 14 }} /><div style={{ position: "absolute", inset: "440px 50px 50px", border: "8px solid #163a72", borderRadius: 14 }} /><div style={{ position: "absolute", right: 22, top: 400, width: 34, height: 34, borderRadius: 17, background: G }} /></div>
        </div>
      </Push>
      <T t="भाषण" at={c.b} x={40} w={870} y={150} size={170} color="#fff" out={c.m - 4} />
      {f >= c.h && f < c.m + 2 && <div style={{ position: "absolute", left: 270, top: 246, width: 420 * x, height: 20, borderRadius: 10, background: L.red, transform: "rotate(-6deg)" }} />}
      <T t="मौका देऊ!" at={c.m} x={30} w={890} y={150} size={196} color={G} glow="rgba(255,212,71,.5)" />
    </AbsoluteFill>
  );
};

// ---------- 15: the answer ----------
export const answerCues = () => ({ in: scenes().answer, dh: at("धितो", 3), bh: at("भन्नुस्"), me: at("मेरो"), ka: at("काम", 2), end: scenes().poll });
export const Answer: React.FC = () => {
  const f = useCurrentFrame(), c = answerCues(), p = sp(f, c.me - 3, { damping: 14, stiffness: 160 }), z = ramp(f, c.bh - 2, c.me, ease.inOut);
  const e = exprAt(f, [[0, HX.lean], [c.bh, HX.smug, 6], [c.me, HX.happy, 5]]), said = f >= c.dh && f < endOf("धितो के छ", 2), o = EX.unimpressed;
  const says = f >= c.me && f < endOf("मेरो काम");
  return (
    <AbsoluteFill>
      <Bg tone={f < c.me ? "navy" : "gold"} />
      {f >= c.me - 2 && <Rays cy={800} c="rgba(255,226,120,.14)" speed={0.9} />}
      <Svg>
        {z < 1 && <g opacity={1 - z}><BankRoom f={f} part="back" /><g transform="translate(760 1330) scale(1.42)"><Employee id="an" f={f} light={-1} hideLegs e={{ ...(said ? speak(o, 0.4 + 0.3 * Math.sin(f * 1.2)) : o), gx: -0.7 }} pose={{ ...STAND, yaw: -0.3, headYaw: -0.42, xL: undefined, handL: { ...HAND.flat, side: -1 }, ikL: [70, -70, -1], handAbsL: 40, xR: undefined, handR: HAND.flat, ikR: [-74, -84, 1], handAbsR: -16 }} /></g><BankRoom f={f} part="front" /></g>}
        <Founder id="af" x={225 + 315 * z} y={1400 + 520 * z} k={1.62 + 0.4 * z} f={f} rim="#ffe9a0" glow={0.4 * p} glowColor={G} e={{ ...(says ? speak(e, 0.45 + 0.3 * Math.sin(f * 1.2)) : e), gx: 0.5 * (1 - z), lid: e.lid * blinkAt(f, 4, c.in) }}
          pose={{ yaw: 0.35 * (1 - z), headYaw: 0.4 * (1 - z), nod: -3, ...(f >= c.me - 3 ? gesture(f, c.me - 3, 9999) : {}) }} />
        {f >= c.me - 3 && [["laptop", 170, 860, "#7FB2FF"], ["box", 200, 1190, "#ff9d2e"], ["people", 925, 960, "#a57bff"], ["chart", 905, 700, "#37E9B0"]].map(([k, x, y, col], i) => { const s = sp(f, c.me + i * 3, { damping: 11 }); return <g key={k as string} transform={`translate(${x} ${(y as number) + Math.sin(f / 11 + i) * 9}) scale(${s})`}><circle r={100} fill="#0b1a35" stroke={col as string} strokeWidth={9} /><Icon k={k as "box"} s={1.25} c2={col as string} /></g>; })}
        {f >= c.me - 3 && <Bulb id="ab" x={540} y={760 + Math.sin(f / 10) * 7} r={112 * p} on={1} />}
      </Svg>
      <Bubble at={c.dh - 2} out={c.bh + 2} x={90} y={300} w={900} h={270} tail={0.72}><span style={{ fontSize: 168, lineHeight: 1, paddingTop: 14 }}>धितो के छ?</span></Bubble>
      <T t="मेरो काम।" at={c.me} x={30} w={1020} y={262} size={252} color={G} glow="rgba(255,212,71,.55)" style={{ WebkitTextStroke: "18px #2a1602", paintOrder: "stroke" }} />
      <Sparks at={c.me} x={540} y={420} n={40} v={32} />
    </AbsoluteFill>
  );
};

// ---------- 16: the question ----------
export const pollCues = () => ({ in: scenes().poll, t: at("तपाईंलाई"), k: at("केले"), a: at("बैंक", 3), b: at("investor", 2), c: at("सरकार", 2), cm: at("Comment"), lk: at("लेख्नुस्"), end: scenes().outro });
export const Poll: React.FC = () => {
  const f = useCurrentFrame(), c = pollCues();
  const O = [["bank", "बैंक", c.a, "#2a72ea"], ["investor", "Investor", c.b, "#7a4be0"], ["gov", "सरकार", c.c, "#0f9d78"]] as const;
  return (
    <AbsoluteFill>
      <Bg tone="navy" cy={24} /><Glow x={150} y={1200} r={560} c="rgba(122,75,224,.35)" /><Glow x={960} y={820} r={560} c="rgba(55,233,176,.22)" />
      <T t="तपाईंलाई" at={c.t - 2} x={40} w={870} y={140} size={112} mode="rise" />
      <T t="केले रोक्यो?" at={c.k} x={40} w={870} y={264} size={160} color={G} />
      {O.map(([k, t, a, col], i) => { const s = sp(f, c.t + 3 + i * 4, { damping: 14, stiffness: 170 }), lit = f >= a - 2, hit = sp(f, a - 2, { damping: 9, stiffness: 240 }), next = i < 2 ? O[i + 1][2] : c.cm, on = f >= a - 2 && f < next; return (
        <div key={k} style={{ position: "absolute", left: 60, top: 500 + i * 272, width: 960, height: 244, borderRadius: 60, background: "rgba(255,255,255,.09)", border: `5px solid ${on ? "#fff" : "rgba(255,255,255,.3)"}`, transform: `translateX(${(1 - s) * (i % 2 ? 1150 : -1150)}px) scale(${lit ? 1.09 - 0.07 * hit + (on ? 0.01 : -0.02) : 0.97})`, opacity: lit ? 1 : 0.42, boxShadow: on ? "0 30px 80px -20px rgba(120,180,255,.7)" : "none" }}>
          <svg width={960} height={244}><rect x={22} y={22} width={190} height={190} rx={46} fill={col} /><g transform="translate(117 118)"><Icon k={k} s={1.35} c2="rgba(255,255,255,.35)" /></g><Tx x={262} y={160} s={118} a="start" en={i === 1}>{t}</Tx></svg>
        </div>); })}
      {f >= c.cm - 2 && <div style={{ position: "absolute", left: 60, right: 60, top: 1350, height: 170, borderRadius: 85, background: "#fff", display: "flex", alignItems: "center", paddingLeft: 60, boxSizing: "border-box", transform: `scale(${sp(f, c.cm - 2, { damping: 11 })})`, boxShadow: "0 30px 80px -10px rgba(255,212,71,.5)", fontFamily: F.dev, fontWeight: 800, fontSize: 74, color: L.ink }}>
        Comment मा लेख्नुस्<span style={{ width: 7, height: 84, marginLeft: 10, background: L.cyan, opacity: Math.floor(f / 8) % 2 ? 0 : 1 }} />
        <svg width={122} height={122} viewBox="-50 -50 100 100" style={{ position: "absolute", right: 24, top: 24 }}><circle r={50} fill="#2a72ea" /><path d="M -20 -20 L 26 0 L -20 20 L -12 0 Z" fill="#fff" /></svg></div>}
    </AbsoluteFill>
  );
};

const LOGO = "brand/hello-wokil-logo-clear.png";
export const Outro: React.FC = () => {
  const f = useCurrentFrame(), a = scenes().outro, s = sp(f, a - 2, { damping: 13, stiffness: 180 }), sh = interpolate(f, [a + 8, a + 32], [-60, 160], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(860px 760px at 50% 45%, rgba(49,133,255,.42), rgba(0,0,0,0)), linear-gradient(180deg,#0b1f42,#050b18)" }}>
      <Svg><g transform="translate(540 840)">{[0, 1, 2, 3].map((i) => { const p = ((f - a + 40) / 40 + i / 4) % 1; return <circle key={i} r={250 + p * 520} fill="none" stroke={i % 2 ? L.red : L.cyan} strokeWidth={5 * (1 - p)} opacity={0.5 * (1 - p)} />; })}</g></Svg>
      <div style={{ position: "absolute", left: 230, top: 600, width: 620, transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.6) }}>
        <Img src={staticFile(LOGO)} style={{ width: "100%", filter: "drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff) drop-shadow(0 0 30px rgba(169,205,255,.5))" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${sh - 14}%, rgba(255,255,255,.75) ${sh}%, transparent ${sh + 14}%)`, WebkitMaskImage: `url(${staticFile(LOGO)})`, WebkitMaskSize: "100% 100%", maskImage: `url(${staticFile(LOGO)})`, maskSize: "100% 100%" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 84, color: "#fff", opacity: ramp(f, a + 8, a + 16) }}>hellowokil.com</div>
      <Sparks at={a + 1} x={540} y={820} n={26} v={26} />
    </AbsoluteFill>
  );
};
