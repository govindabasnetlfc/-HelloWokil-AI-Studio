import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import { Chip, Glow, Phone, Rays, Sparks, StatusBar, T, sp } from "../internet-4g/EvParts";
import { askHand, gesture } from "../internet-4g/moves";
import { L, Note } from "../holidays/kit";
import { EX, Employee, HAND, HX, STAND, SIT, Villager, blinkAt, exprAt, speak } from "../holidays/People";
import { camAt } from "../holidays/CitSets";
import { Bg, Bubble, Bulb, Founder, G, Icon, Purja, Push, Stamp, Svg, Tick, Tx, rand } from "./art";
import { at, endOf, scenes } from "./timing";

const talk = (f: number) => 0.35 + 0.35 * Math.sin(f * 1.15) + 0.2 * Math.sin(f * 0.53);

// ---------- 1: "Idea चाहिँदैन" ----------
export const openCues = () => ({ st: at("startup"), kh: at("खोल्न"), idea: at("idea"), no: at("चाहिँदैन"), land: scenes().land, dad: at("बुबाको"), jag: at("जग्गा"), yes: at("चाहिन्छ") });
export const Open: React.FC = () => {
  const f = useCurrentFrame(), c = openCues();
  const on = f < c.no ? 0.8 + 0.2 * Math.sin(f / 5) + 0.15 * sp(f, c.idea) : [0.2, 0.9, 0.1, 0.5, 0, 0][Math.min(5, f - c.no)];
  const e = exprAt(f, [[0, HX.happy], [c.no, EX.startle, 3], [c.no + 14, HX.worry, 6]]);
  const b = 0.86 + 0.14 * sp(f + 6, 0) + 0.14 * sp(f, c.idea, { damping: 9 });
  const sh = f >= c.no ? Math.sin((f - c.no) * 2.1) * 16 * Math.exp(-(f - c.no) / 5) : 0;
  return (
    <AbsoluteFill style={{ background: L.night, transform: `translate(${sh}px,${-sh / 2}px)` }}>
      <Bg tone={f < c.no ? "gold" : "red"} />
      <Rays cy={760} c="rgba(255,226,120,.09)" o={Math.min(1, on)} />
      <Push a={0} b={c.land} to={1.09} o="50% 42%">
        <Svg>
          <Founder id="op" x={540} y={1960} k={2.0} f={f} e={{ ...e, gy: f < c.no ? -0.9 : -0.6, lid: e.lid * blinkAt(f, 3) }} rim={on > 0.4 ? "#ffe9a0" : "#ff9aa0"} glow={0.5 * Math.min(1, on)} glowColor={G} hideLegs
            pose={{ yaw: 0, headYaw: 0, nod: -8, xR: { k: "open", splay: 0.8, curl: 0.2, thumb: -1 }, xL: { k: "open", splay: 0.8, curl: 0.2, thumb: 1 }, ikR: [-128, -392 + Math.sin(f / 9) * 4, -1], ikL: [128, -392 + Math.sin(f / 9) * 4, 1], handAbsR: 166, handAbsL: -166 }} />
          <Bulb id="opb" x={540} y={760 + Math.sin(f / 9) * 9} r={205 * b} on={Math.max(0, Math.min(1, on))} label crack={ramp(f, c.no, c.no + 5)} rot={f >= c.no ? 5 : Math.sin(f / 14) * 3} />
        </Svg>
      </Push>
      <T t="नेपालमा" at={-9} x={56} w={820} y={128} size={96} align="left" color="#fff" mode="rise" />
      <T t="STARTUP" at={c.st - 1} x={56} w={960} y={236} size={136} align="left" color={G} />
      <T t="खोल्न…" at={c.kh} x={690} w={340} y={262} size={96} align="left" mode="right" />
      <Stamp t="चाहिँदैन!" at={c.no} x={540} y={850} s={176} w={840} rot={-8} />
      <Sparks at={c.no} x={540} y={760} n={34} v={30} />
    </AbsoluteFill>
  );
};
export const Land: React.FC = () => {
  const f = useCurrentFrame(), c = openCues();
  const p = sp(f, c.jag - 6, { damping: 12, stiffness: 190 }), e = exprAt(f, [[0, EX.neutral], [c.jag, HX.happy, 6], [c.yes, HX.smug, 5]]);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#5aa7dc 0%,#bfe3f2 44%,#f6e9bd 62%)" }}>
      <Push a={c.land - 6} b={scenes().bank + 6} from={1.02} to={1.1}>
        <Svg>
          <circle cx={800} cy={430} r={70} fill="#fff3b8" /><circle cx={800} cy={430} r={125} fill="#fff3b8" opacity={0.3} />
          <path d="M -40 900 L 160 640 L 250 740 L 420 560 L 560 730 L 720 600 L 880 760 L 1120 620 V 1100 H -40 Z" fill="#dfeaf5" />
          <path d="M 160 640 L 250 740 L 190 790 L 130 760 Z M 420 560 L 560 730 L 470 770 L 400 700 L 330 730 Z M 720 600 L 880 760 L 790 770 L 720 700 L 650 730 Z" fill="#fff" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M -40 ${930 + i * 105} C ${200 + i * 30} ${860 + i * 105} ${420 - i * 20} ${990 + i * 105} ${700} ${910 + i * 108} C 880 ${860 + i * 108} 1000 ${900 + i * 105} 1120 ${880 + i * 105} V 1960 H -40 Z`} fill={["#9fc66b", "#86b557", "#c9b94f", "#74a64c", "#5f9441", "#4c7f38", "#3c6a30"][i]} />)}
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M -40 ${934 + i * 105} C ${200 + i * 30} ${864 + i * 105} ${420 - i * 20} ${994 + i * 105} ${700} ${914 + i * 108} C 880 ${864 + i * 108} 1000 ${904 + i * 105} 1120 ${884 + i * 105}`} fill="none" stroke="#fff" strokeOpacity={0.28} strokeWidth={6} />)}
          <g transform={`translate(${296 - (1 - sp(f, c.land, { damping: 15 })) * 500} 1500) scale(1.86)`}>
            <Villager id="dad" f={f} light={1} e={{ ...e, gx: 0.7, lid: e.lid * blinkAt(f, 8, c.land) }} pose={{ ...STAND, yaw: 0.35, headYaw: 0.42, xL: undefined, handL: { ...HAND.flat, side: -1 }, ikL: [156, -150, 1], handAbsL: -100 }} />
          </g>
          <g transform={`translate(${708 + (1 - p) * 700} ${1010 + Math.sin(f / 11) * 8}) rotate(${5 + (1 - p) * 30}) scale(0.92)`}><Purja id="lp" /></g>
        </Svg>
      </Push>
      <T t="बुबाको" at={c.dad} x={56} w={960} y={150} size={150} align="left" color="#fff" style={{ WebkitTextStroke: "16px #0b2a4a", paintOrder: "stroke" }} />
      <T t="जग्गा" at={c.jag} x={56} w={960} y={312} size={236} align="left" color={G} style={{ WebkitTextStroke: "20px #0b2a4a", paintOrder: "stroke" }} />
      <Stamp t="चाहिन्छ ✓" at={c.yes} x={650} y={1392} s={136} w={680} rot={-5} c="#0f8f5f" />
      <Sparks at={c.yes} x={650} y={1390} n={26} v={26} c="#fff" />
      <Note at={c.dad} style={{ left: 56, top: 86, fontSize: 28, padding: "4px 18px 8px" }}>व्यङ्ग्य</Note>
    </AbsoluteFill>
  );
};

// ---------- 2: the bank ----------
export const BankRoom: React.FC<{ f: number; part: "back" | "front" }> = ({ f, part }) => part === "back" ? (
  <g>
    <defs><linearGradient id="bkw" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#dbe7f3" /><stop offset="1" stopColor="#a9bfd6" /></linearGradient><linearGradient id="bkp" x1={0} x2={1} y1={0} y2={0}><stop offset="0" stopColor="#f3f7fc" /><stop offset="0.6" stopColor="#d3dfec" /><stop offset="1" stopColor="#a5b7cc" /></linearGradient></defs>
    <rect x={-300} y={-300} width={1700} height={2600} fill="url(#bkw)" />
    {[-20, 330, 1010].map((x) => <g key={x}><rect x={x} y={470} width={92} height={900} fill="url(#bkp)" /><rect x={x - 16} y={440} width={124} height={36} rx={6} fill="#eef4fb" /></g>)}
    <rect x={470} y={600} width={500} height={620} rx={18} fill="#25406f" />
    {/* the vault behind the officer */}
    <g transform="translate(850 790)"><circle r={132} fill="#8fa3bf" stroke="#5d7090" strokeWidth={16} /><circle r={84} fill="#b9c8dc" stroke="#5d7090" strokeWidth={7} /><g transform={`rotate(${f * 0.8})`} stroke="#42536f" strokeWidth={13} strokeLinecap="round"><path d="M -62 0 H 62 M 0 -62 V 62" /></g><circle r={18} fill="#42536f" /></g>
    <rect x={-300} y={360} width={1700} height={104} fill="#123a7a" /><rect x={-300} y={460} width={1700} height={10} fill={G} />
    <g transform="translate(330 408)"><Icon k="bank" s={0.7} /></g><Tx x={560} y={436} s={84}>नमुना बैंक</Tx>
  </g>
) : (
  <g>
    <path d="M 380 1186 H 1400 L 1400 1262 H 340 Z" fill="#c78f5a" /><path d="M 380 1186 H 1400 V 1202 H 372 Z" fill="#edc08a" />
    <rect x={352} y={1262} width={1100} height={760} fill="#1c447f" /><rect x={352} y={1262} width={1100} height={40} fill="#0b1a35" opacity={0.35} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={390 + i * 210} y={1330} width={180} height={600} rx={14} fill="#25529a" />)}
    <g transform="translate(556 1180)"><path d="M -86 4 L -64 -58 H 64 L 86 4 Z" fill="#fff" stroke="#b8c5d8" strokeWidth={3} /><Tx x={0} y={-12} s={46} c={L.ink}>कर्जा</Tx></g>
  </g>
);
export const bankCues = () => ({ in: scenes().bank, idea: at("Idea"), go: at("बैंक"), ja: at("जानुस्"), q: at("पहिलो"), pr: at("प्रश्न"), dh: at("धितो"), ke: at("के छ"), cha: at("छ"), end: scenes().three });
export const Bank: React.FC = () => {
  const f = useCurrentFrame(), c = bankCues();
  const walk = ramp(f, c.idea - 6, c.ja + 8, ease.inOut), st = walk > 0 && walk < 1 ? Math.abs(Math.sin(f / 3.4)) * 13 : 0;
  const cam = camAt(f, [[c.in, 500, 930, 1.05], [c.go, 540, 930, 1], [c.q, 540, 930, 1.02], [c.dh, 620, 900, 1.16]]);
  const e = exprAt(f, [[0, HX.happy], [c.dh + 6, HX.whatthe, 5], [c.cha + 6, HX.worry, 6]]);
  const o = exprAt(f, [[0, EX.neutral], [c.q, EX.unimpressed, 6]]);
  const said = f >= c.dh - 1 && f < endOf("के छ");
  const on = 1 - 0.85 * ramp(f, c.dh + 8, c.dh + 22), x = 60 + 190 * walk;
  return (
    <AbsoluteFill style={{ background: "#a9bfd6" }}>
      <Svg>
        <g transform={cam.t}>
          <BankRoom f={f} part="back" />
          <g transform="translate(760 1330) scale(1.42)"><Employee id="bo" f={f} light={-1} hideLegs e={{ ...(said ? speak(o, talk(f)) : o), gx: -0.7, lid: o.lid * blinkAt(f, 12, c.in) }}
            pose={{ ...STAND, yaw: -0.3, headYaw: -0.42, head: -2 + 3 * sp(f, c.dh), xL: undefined, handL: { ...HAND.flat, side: -1 }, ikL: [70, -70, -1], handAbsL: 40, xR: undefined, handR: HAND.flat, ikR: [-74, -84, 1], handAbsR: -16 }} /></g>
          <BankRoom f={f} part="front" />
          <Founder id="bf" x={x} y={1400 - st} k={1.62} f={f} light={1} rim="#ffe9a0" e={{ ...e, gx: 0.7, lid: e.lid * blinkAt(f, 4, c.in) }}
            pose={{ yaw: 0.42, headYaw: 0.5, spine: 2, ikL: [128, -190, 1], foreL: [0.8, 0.92], handAbsL: -176, xL: { k: "open", splay: 0.7, curl: 0.3, thumb: 1 } }} />
          <Bulb id="bb" x={x + 212} y={968 - st + Math.sin(f / 10) * 5} r={84} on={on} />
        </g>
        <rect width={1080} height={1920} fill="#050b18" opacity={0.34 * ramp(f, c.dh - 4, c.dh + 6)} />
      </Svg>
      <T t="पत्याउनुभएन?" at={c.in + 3} out={c.idea - 5} x={40} w={870} y={140} size={118} color="#fff" style={{ WebkitTextStroke: "14px #0b2a4a", paintOrder: "stroke" }} />
      <Chip t="Idea बोकेर" at={c.idea} x={56} w={440} y={150} size={62} tone="yellow" out={c.q - 4} />
      <Chip t="बैंक जानुस्" at={c.go} x={470} w={430} y={150} size={62} tone="navy" out={c.q - 4} />
      <T t="पहिलो प्रश्न…" at={c.q} x={40} w={870} y={130} size={112} color="#fff" mode="rise" style={{ WebkitTextStroke: "14px #0b1a35", paintOrder: "stroke" }} />
      <Bubble at={c.dh - 2} x={70} y={290} w={940} h={300} tail={0.74}>
        <span style={{ fontSize: 196, lineHeight: 1, paddingTop: 16, whiteSpace: "pre" }}><span style={{ color: L.red }}>धितो</span><span style={{ opacity: f >= c.ke ? 1 : 0 }}> के </span><span style={{ opacity: f >= c.cha ? 1 : 0 }}>छ?</span></span>
      </Bubble>
      <Note at={c.in + 4} style={{ left: 56, top: 86, fontSize: 28, padding: "4px 18px 8px" }}>उदाहरण</Note>
    </AbsoluteFill>
  );
};

// ---------- 3: three problems ----------
export const threeCues = () => ({ in: scenes().three, a: at("समस्या"), n: at("तीन"), v: at("वटा"), ch: at("छन्"), end: scenes().eye });
export const Three: React.FC = () => {
  const f = useCurrentFrame(), c = threeCues();
  const I = [["bank", "बैंक", c.n], ["investor", "Investor", c.v], ["gov", "सरकार", c.ch]] as const;
  return (
    <AbsoluteFill>
      <Bg tone="red" /><Rays cy={700} c="rgba(255,120,130,.08)" />
      <Push a={c.in} b={c.end + 6} to={1.08}>
        <T t="समस्या" at={c.a - 1} x={56} w={640} y={290} size={190} align="left" />
        <T t="३" at={c.n - 1} x={600} w={300} y={170} size={400} color={G} glow="rgba(255,212,71,.4)" />
        {I.map(([k, t, a], i) => { const s = sp(f, a - 2, { damping: 12, stiffness: 210 }); return (
          <div key={k} style={{ position: "absolute", left: 60, top: 640 + i * 280, width: 960, height: 246, borderRadius: 48, background: "rgba(255,255,255,.1)", border: "3px solid rgba(255,255,255,.3)", backdropFilter: "blur(20px)", transform: `translateX(${(1 - s) * (i % 2 ? 1100 : -1100)}px)`, boxShadow: "0 40px 80px -30px rgba(0,0,0,.9)" }}>
            <svg width={960} height={246} style={{ position: "absolute", inset: 0 }}><circle cx={150} cy={123} r={88} fill="rgba(5,11,24,.6)" /><g transform="translate(150 123)"><Icon k={k} s={1.15} c2={["#3185FF", "#8a5cf0", "#18b886"][i]} /></g><Tx x={290} y={158} s={104} a="start" en={i === 1}>{t}</Tx><Tx x={890} y={166} s={130} a="end" c="rgba(255,255,255,.35)">{["१", "२", "३"][i]}</Tx></svg>
          </div>); })}
      </Push>
    </AbsoluteFill>
  );
};

// ---------- 4: the bank's eye ----------
export const eyeCues = () => ({ in: scenes().eye, one: at("एक"), b: at("बैंकले"), jag: at("जग्गा", 2), see: at("हेर्छ"), work: at("काम"), no: at("हेर्दैन"), end: scenes().swing });
export const Eye: React.FC = () => {
  const f = useCurrentFrame(), c = eyeCues();
  const look = -1 * ramp(f, c.jag - 5, c.jag + 4, ease.inOut) + 1.6 * ramp(f, c.work - 4, c.work + 4, ease.inOut);
  const lid = 1 - ramp(f, c.no, c.no + 6, ease.in), wide = 0.16 * sp(f, c.see) * lid;
  const open = 205 * (0.86 + wide) * lid + 3;
  const L1 = sp(f, c.jag - 3), W1 = sp(f, c.work - 3);
  const beam = ramp(f, c.see - 4, c.see + 4) * (1 - ramp(f, c.work - 3, c.work + 3));
  return (
    <AbsoluteFill>
      <Bg tone="navy" />
      <Push a={c.in} b={c.end + 6} to={1.06}>
        <Svg>
          <defs><clipPath id="eyc"><path d={`M 170 640 C 330 ${640 - open * 1.35} 750 ${640 - open * 1.35} 910 640 C 750 ${640 + open * 1.2} 330 ${640 + open * 1.2} 170 640 Z`} /></clipPath><linearGradient id="bm" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor={G} stopOpacity={0.75} /><stop offset="1" stopColor={G} stopOpacity={0.06} /></linearGradient></defs>
          <path d="M 440 690 L 90 1010 L 520 1010 Z" fill="url(#bm)" opacity={beam} />
          <path d="M 130 640 C 310 330 770 330 950 640 C 770 930 310 930 130 640 Z" fill="#c98d63" stroke="#7d4e30" strokeWidth={8} />
          <g clipPath="url(#eyc)"><rect x={130} y={330} width={820} height={620} fill="#fff" />
            <g transform={`translate(${540 + look * 130} ${650 + Math.abs(look) * 18})`}><circle r={128} fill="#2a72ea" /><circle r={128} fill="none" stroke="#123a7a" strokeWidth={14} /><circle r={66} fill="#050b18" /><Tx x={0} y={24} s={76} c={G}>रु</Tx><circle cx={-42} cy={-48} r={22} fill="#fff" /></g>
            <rect x={130} y={330} width={820} height={620} fill="#0b1a35" opacity={0.1} /></g>
          <path d={`M 170 640 C 330 ${640 - open * 1.35} 750 ${640 - open * 1.35} 910 640`} fill="none" stroke="#3a2013" strokeWidth={22} strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${300 + i * 120} ${(lid > 0.4 ? 640 - open * [0.72, 0.94, 1.01, 0.94, 0.72][i] : 652)} l ${(i - 2) * 16} ${lid > 0.4 ? -56 : 58}`} stroke="#3a2013" strokeWidth={17} strokeLinecap="round" />)}
          <g transform="translate(540 306)"><path d="M -230 40 L 0 -90 L 230 40 Z" fill="#123a7a" stroke={G} strokeWidth={8} strokeLinejoin="round" /><Tx x={0} y={18} s={74}>बैंक</Tx></g>
          <g opacity={Math.min(1, L1 * 2)} transform={`translate(296 ${1200 + (1 - L1) * 500})`}>
            <rect x={-226} y={-196} width={452} height={400} rx={46} fill="#fff" stroke={f >= c.see ? "#18b886" : "#c9d6ea"} strokeWidth={12} />
            <path d="M -170 20 L -40 -130 L 96 -112 L 172 6 L 26 88 Z" fill="#8fbf6a" stroke="#3f6b34" strokeWidth={8} strokeLinejoin="round" /><path d="M -100 -60 L 66 62 M 30 -120 L -50 54" stroke="#3f6b34" strokeWidth={5} strokeDasharray="14 10" /><Tx x={0} y={172} s={86} c={L.ink}>जग्गा</Tx>
          </g>
          <Tick x={500} y={1012} r={58} at={c.see} />
          <g transform={`translate(784 ${1200 + (1 - W1) * 500})`} opacity={(f >= c.no ? 0.72 : 1) * Math.min(1, W1 * 2)}>
            <rect x={-226} y={-196} width={452} height={400} rx={46} fill={f >= c.no ? "#aab4c6" : "#fff"} stroke={f >= c.no ? L.red : G} strokeWidth={12} />
            <g transform="translate(0 -50)"><Icon k="laptop" s={2.6} c="#22304f" /></g><Tx x={0} y={172} s={86} c={L.ink}>काम</Tx>
          </g>
          <Tick x={962} y={1012} r={58} at={c.no} no />
        </Svg>
      </Push>
      <T t="१" at={c.one} x={56} w={150} y={100} size={190} color={G} align="left" />
    </AbsoluteFill>
  );
};

// ---------- 5: hung on "हेरौँला" ----------
export const swingCues = () => ({ in: scenes().swing, two: at("दुई"), inv: at("investor"), her: at("हेरौँला"), say: at("भन्छन्"), an: at("अनि महिनौँ"), mon: at("महिनौँ"), jh: at("झुलाउँछन्"), end: scenes().loan });
const Msg: React.FC<{ t: string; at: number; me?: boolean; y: number }> = ({ t, at: a, me, y }) => {
  const f = useCurrentFrame(), s = sp(f, a, { damping: 12, stiffness: 240 });
  if (f < a) return null;
  return <div style={{ position: "absolute", top: y, [me ? "right" : "left"]: 28, padding: "14px 32px 20px", borderRadius: 34, background: me ? "#2a72ea" : "#e6ebf4", color: me ? "#fff" : L.ink, fontFamily: F.dev, fontWeight: 800, fontSize: me ? 56 : 84, lineHeight: 1.2, whiteSpace: "nowrap", transform: `scale(${s})`, transformOrigin: me ? "100% 100%" : "0% 100%" }}>{t}</div>;
};
export const Swing: React.FC = () => {
  const f = useCurrentFrame(), c = swingCues();
  const z = ramp(f, c.an - 4, c.an + 8, ease.inOut);
  const a = 17 * Math.sin((f - c.an) / 8.2) * ramp(f, c.an, c.jh + 4), M = ["मंसिर", "पुस", "माघ", "फागुन", "चैत"], n = Math.min(4, Math.max(0, Math.floor((f - c.mon) / 6.5))), fl = ((f - c.mon) / 6.5) % 1;
  const e = exprAt(f, [[0, HX.puzzled], [c.mon, EX.sigh, 6], [c.jh, EX.deadpan, 6]]);
  return (
    <AbsoluteFill>
      <Bg tone="violet" />
      {z < 1 && <AbsoluteFill style={{ transform: `translateX(${-1100 * z}px)` }}>
        <div style={{ position: "absolute", left: 170, top: 330 + 700 * (1 - sp(f, c.in - 4, { damping: 17 })) }}>
          <Phone w={740} h={1200} screen="#f7f9fd">
            <StatusBar w={740} ink="#0b1a35" />
            <div style={{ position: "absolute", left: 0, right: 0, top: 78, height: 130, display: "flex", alignItems: "center", gap: 24, paddingLeft: 34, borderBottom: "2px solid #dfe6f2", fontFamily: F.en, fontWeight: 800, fontSize: 56, color: L.ink }}><svg width={92} height={92} viewBox="-50 -50 100 100"><circle r={50} fill="#4b2f9c" /><Icon k="investor" s={0.62} /></svg>Investor</div>
            <Msg me t="सर, योजना पठाएको छु" at={c.in + 6} y={270} />
            <Msg t="हेरौँला" at={c.her} y={400} />
            <Msg me t="केही भयो, सर?" at={c.her + 7} y={590} />
            <Msg t="हेरौँला…" at={c.her + 12} y={722} />
            <Msg me t="सर?" at={c.her + 18} y={910} />
            <Msg t="हेरौँला…" at={c.her + 22} y={1030} />
          </Phone>
        </div>
      </AbsoluteFill>}
      {z > 0 && <AbsoluteFill style={{ transform: `translateX(${1100 * (1 - z)}px)` }}>
        <Svg>
          <rect x={-50} y={392} width={1180} height={34} rx={17} fill="#e8c98c" /><rect x={-50} y={414} width={1180} height={12} fill="#a87b36" />
          <g transform={`translate(560 410) rotate(${a})`}>
            <path d="M -152 0 L -146 700 M 152 0 L 146 700" stroke="#f4e2b8" strokeWidth={13} strokeLinecap="round" />
            <rect x={-195} y={694} width={390} height={34} rx={14} fill="#9c6a35" />
            <Founder id="sw" x={-14} y={676} k={1.36} f={f} e={{ ...e, lid: e.lid * blinkAt(f, 6, c.an) }} rim="#d6c4ff" light={1}
              pose={{ ...SIT, xR: undefined, xL: undefined, yaw: 0.42, headYaw: 0.35, head: -a * 0.35, nod: 6, handR: { ...HAND.relaxed, curl: [0.85, 0.9, 0.95, 1] }, handL: { ...HAND.relaxed, curl: [0.85, 0.9, 0.95, 1], side: -1 }, ikR: [-98, -300, -1], ikL: [116, -300, 1], foreR: [0.66, 0.7], foreL: [0.66, 0.7], handAbsR: 176, handAbsL: -176, legR: [-63 - a * 0.7, 60, 3], legL: [-60 - a * 0.7, 58, 2] }} />
          </g>
        </Svg>
        <div style={{ position: "absolute", left: 60, top: 520, width: 300, height: 300, transform: "rotate(-6deg)", borderRadius: 34, background: "#fff", overflow: "hidden", boxShadow: "0 40px 80px -20px rgba(0,0,0,.8)", textAlign: "center", fontFamily: F.dev, fontWeight: 800, color: L.ink }}>
          <div style={{ height: 86, background: L.red }} /><div style={{ fontSize: 100, lineHeight: 1, marginTop: 54, transform: f >= c.mon ? `scaleY(${0.35 + 0.65 * Math.min(1, fl * 2)})` : undefined }}>{M[n]}</div>
        </div>
        <T t="“हेरौँला”" at={c.an} x={40} w={880} y={226} size={160} color={G} mode="drop" />
        <T t="झुलाउँछन्!" at={c.jh} x={60} w={960} y={1392} size={150} color="#fff" />
      </AbsoluteFill>}
      <T t="२" at={c.two} x={56} w={150} y={100} size={190} color={G} align="left" out={c.an - 4} />
      <Note at={c.in + 6} style={{ left: z > 0.5 ? 56 : 760, top: z > 0.5 ? 150 : 250, fontSize: 28, padding: "4px 18px 8px" }}>उदाहरण</Note>
    </AbsoluteFill>
  );
};
export { askHand, gesture, rand, Glow };
