import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { HAND } from "../traffic-jam/RigHand";
import { Hero, type Pose } from "./HeroRig";
import { askHand, freeHang, phoneNear } from "./moves";
import { HX, blinkAt, exprAt } from "./HeroFace";
import { Tower } from "./Sets";
import { Crop, Doc, L, Mark, Note, Pop, Src, font, useShake, type Rect } from "./kit";
import { Phone, StatusBar } from "./EvParts";
import { at, scenes } from "./timing";

// The narrator's own scenes: S05 the loop, S06 inside the house, S07 validity vs network, S12 the law
// in HelloWokil + the official PDF, S16 offers vs network, S16b the SMS stream, S17 the "4G" close-up.
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sp = (f: number, a: number, damping = 13, stiffness = 200) => (f < a ? 0 : spring({ frame: f - a, fps: 30, config: { damping, stiffness, mass: 0.8 } }));
const NAVY = "#0b1a35";
const REST: Pose = { yaw: 0.06, spine: 0, head: 0, headYaw: 0.05, armR: [8, -30, 0], armL: [-8, 30, 0], handR: HAND.relaxed, handL: { ...HAND.relaxed, side: -1 }, legR: [2, 0, 0], legL: [-2, 0, 0], xR: { k: "rest" }, xL: { k: "rest" } };

// Navy stage: a slow light and a moving floor grid, so no frame is ever flat or still.
const Stage: React.FC<{ hue?: string; y?: number }> = ({ hue = "49,133,255", y = 40 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(900px 760px at ${50 + 9 * Math.sin(f / 50)}% ${y}%, rgba(${hue},.32), rgba(0,0,0,0)), linear-gradient(180deg,#0b1f42,#060c1c 78%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g stroke="#a9cdff" strokeWidth={2} opacity={0.1}>
          {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M ${540 + (i - 5) * 60} 1180 L ${540 + (i - 5) * 420} 1920`} />)}
          {Array.from({ length: 9 }).map((_, i) => { const p = ((i + (f % 30) / 30) / 9) ** 2; return <path key={i} d={`M 0 ${1180 + p * 740} H 1080`} />; })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
const Cross: React.FC<{ s?: number; c?: string; w?: number }> = ({ s = 30, c = L.red, w = 16 }) => <path d={`M ${-s} ${-s} L ${s} ${s} M ${s} ${-s} L ${-s} ${s}`} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none" />;
const Tick: React.FC<{ s?: number; c?: string; w?: number }> = ({ s = 30, c = L.green, w = 16 }) => <path d={`M ${-s} ${s * 0.1} L ${-s * 0.25} ${s * 0.8} L ${s} ${-s * 0.75}`} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />;

// ---------- S05: बत्ती → Wi-Fi → Data → बत्ती: the loop turns into the spinner, the spinner into "?" ----------
export const boughtCues = () => ({
  a: scenes().bought,
  batti: at("बत्ती जाँदा Wi-Fi"),
  wifi: at("Wi-Fi चल्दैन"),
  no: at("चल्दैन भनेर"),
  data: at("Data किनेको। अब"),
  buy: at("किनेको। अब"),
  back: at("बत्ती नै कुर्नुपर्ने"),
  wait: at("कुर्नुपर्ने हो"),
  spin: at("त्यो Data किनेको") - 6,
  q: at("केका लागि"),
  end: scenes().inside,
});
export const Bought: React.FC = () => {
  const f = useCurrentFrame();
  const c = boughtCues();
  const CX = 540, CY = 900, R = 326;
  const col = ramp(f, c.spin, c.spin + 12, ease.inOut); // nodes fall into the ring
  const P = (deg: number, r = R): [number, number] => [CX + r * Math.cos((deg * Math.PI) / 180), CY + r * Math.sin((deg * Math.PI) / 180)];
  const len = 2 * Math.PI * R;
  const arc = (from: number, a: number, b: number, color: string) => {
    const p = ramp(f, a, b, ease.inOut);
    if (p <= 0 || col >= 1) return null;
    const [hx, hy] = P(from + 120 * p);
    return (
      <g key={from} opacity={1 - col}>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke={color} strokeWidth={15} strokeLinecap="round" strokeDasharray={`${(len / 3) * p} ${len}`} transform={`rotate(${from} ${CX} ${CY})`} opacity={0.9} />
        {p < 1 && <circle cx={hx} cy={hy} r={24} fill="#fff" />}
        {p >= 1 && [0, 1].map((i) => { const [x, y] = P(from + ((f * 2.2 + i * 60) % 120)); return <circle key={i} cx={x} cy={y} r={9} fill="#fff" opacity={0.9} />; })}
      </g>
    );
  };
  const node = (deg: number, a: number, off: number, label: string, icon: React.ReactNode, base: string) => {
    const s = sp(f, a), dead = ramp(f, off, off + 3);
    const [x, y] = P(deg, lerp(R, R, col));
    const jolt = f >= off ? 9 * Math.exp(-(f - off) / 5) * Math.sin((f - off) * 2.4) : 0;
    return (
      <g key={label} transform={`translate(${x + jolt} ${y}) scale(${s * (1 - col)})`}>
        <circle r={146} fill="#0d1e40" stroke={dead ? L.red : base} strokeWidth={9} />
        <circle r={134} fill={dead ? "rgba(255,65,77,.14)" : `${base}2e`} />
        <g transform="translate(0 -30)" opacity={1 - 0.35 * dead}>{icon}</g>
        <text y={98} textAnchor="middle" fontFamily={font(label)} fontWeight={800} fontSize={48} fill="#fff">{label}</text>
        {f >= off && <g transform={`translate(98 -98) scale(${sp(f, off, 9, 260)})`}><circle r={50} fill={L.red} stroke="#fff" strokeWidth={6} /><Cross s={19} c="#fff" w={12} /></g>}
      </g>
    );
  };
  const bulb = (on: number) => (
    <g><path d="M -22 40 C -22 16 -54 6 -54 -30 A 54 54 0 0 1 54 -30 C 54 6 22 16 22 40 Z" fill={on > 0.5 ? L.yellow : "#5a6784"} /><rect x={-22} y={44} width={44} height={11} rx={5} fill="#a9b4c9" /><rect x={-17} y={58} width={34} height={11} rx={5} fill="#8390ab" /><path d="M -14 34 L -18 -14 L 0 0 L 18 -14 L 14 34" fill="none" stroke={on > 0.5 ? "#a86a00" : "#36415c"} strokeWidth={5} /></g>
  );
  const wifi = <g fill="none" stroke={f >= c.no ? "#7a87a4" : L.cyanHi} strokeWidth={14} strokeLinecap="round"><path d="M -62 -20 C -30 -54 30 -54 62 -20 M -36 8 C -16 -13 16 -13 36 8" /><circle cy={36} r={8} fill={f >= c.no ? "#7a87a4" : L.cyanHi} /></g>;
  const pack = <g><rect x={-66} y={-44} width={132} height={88} rx={18} fill={L.green} /><circle cx={-66} r={15} fill="#0d1e40" /><circle cx={66} r={15} fill="#0d1e40" /><text y={20} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={54} fill="#06203b">4G</text></g>;
  // spinner: a 250° ring that turns, then stops as the bowl of the question mark
  const stop = c.q - 1;
  const rot = f < stop ? (f - c.spin) * 13 : (stop - c.spin) * 13 + (-90 - (((stop - c.spin) * 13) % 360) + (((stop - c.spin) * 13) % 360 > -90 ? 360 : 0)) * ramp(f, stop, stop + 6);
  const m = ramp(f, stop, stop + 7, ease.inOut);
  const rr = lerp(R, 210, Math.max(m, 0)), qy = lerp(CY, 820, m);
  const stem = ramp(f, stop + 5, stop + 10), dot = sp(f, stop + 10, 9, 260);
  const shake = useShake([c.no, stop + 10], 12, 9);
  return (
    <AbsoluteFill style={{ transform: `translate(${shake.x}px,${shake.y}px)` }}>
      <Stage hue={f >= c.back ? "255,65,77" : "49,133,255"} y={46} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.05 * ramp(f, c.a, c.end, (t) => t)})` }}>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={13} opacity={1 - col} />
        {arc(-90, c.batti + 8, c.wifi + 3, L.cyan)}
        {arc(30, c.no + 6, c.data + 2, L.green)}
        {arc(150, c.back - 20, c.back + 4, L.red)}
        {node(-90, c.a - 3, c.batti + 5, "बत्ती", bulb(f < c.batti + 5 ? 1 : 0), L.yellow)}
        {node(30, c.wifi - 3, c.no, "Wi-Fi", wifi, L.cyan)}
        {node(150, c.data - 2, c.wait, "Data Pack", pack, L.green)}
        {/* "किनेको": a receipt drops out of the pack */}
        {f >= c.buy && f < c.spin && (() => { const [x, y] = P(150); const p = sp(f, c.buy, 12, 190); return <g transform={`translate(${x + 26} ${y + 196}) rotate(-5) scale(${p})`}><rect x={-112} y={-38} width={224} height={76} rx={16} fill="#fff" /><text y={17} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={46} fill={NAVY}>किनेको ✓</text></g>; })()}
        {f >= c.back && f < c.spin && <g transform={`translate(${CX} ${CY}) scale(${sp(f, c.back)})`}><text y={-14} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={64} fill="#fff">फेरि बत्ती</text><text y={60} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={64} fill={L.yellow}>कुर्ने?</text></g>}
        {col > 0 && (
          <g>
            <circle cx={CX} cy={qy} r={rr} fill="none" stroke={L.yellow} strokeWidth={lerp(40, 88, m)} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * rr * lerp(0.7, 0.68, m)} ${2 * Math.PI * rr}`} transform={`rotate(${rot - 90 * m} ${CX} ${qy})`} opacity={col} />
            {stem > 0 && <path d={`M ${CX} ${qy + rr} V ${qy + rr + 126 * stem}`} stroke={L.yellow} strokeWidth={88} strokeLinecap="round" />}
            {dot > 0 && <circle cx={CX} cy={qy + rr + 262} r={56 * dot} fill={L.yellow} />}
          </g>
        )}
      </svg>
      <Pop text="DATA किन किनेको?" at={c.spin + 3} size={122} style={{ position: "absolute", left: 40, right: 40, top: 262, WebkitTextStroke: "12px #09172F", paintOrder: "stroke" }} />
    </AbsoluteFill>
  );
};

// ---------- S06: walk one room in, lose the signal ----------
export const insideCues = () => ({ a: scenes().inside, in: at("भित्रको ठाउँमा"), gone: at("गयो, चल्दैन"), no: at("चल्दैन। बत्ती"), batti: at("बत्ती गयो, झन्"), jhan: at("झन् चल्दैन"), end: scenes().climb });
export const Inside: React.FC = () => {
  const f = useCurrentFrame();
  const c = insideCues();
  const walk = interpolate(f, [c.a, c.no - 2], [0, 1], { ...clamp, easing: ease.inOut });
  const x = lerp(196, 800, walk);
  const dark = f < c.batti + 5 ? 0 : [0.8, 0.2, 0.9][f - c.batti - 5] ?? 1;
  const st = Math.sin(f * 0.52) * (1 - ramp(f, c.no - 8, c.no - 2));
  const bars = walk < 0.3 ? 4 : walk < 0.55 ? 3 : walk < 0.85 ? 2 : f < c.batti + 5 ? 1 : 0;
  const news = sp(f, c.batti + 9, 15, 150);
  const e = exprAt(f, [[0, HX.lean], [c.no - 4, HX.annoyed, 5], [c.batti + 5, HX.whatthe, 4]]);
  const cam = 1 + 0.045 * ramp(f, c.a, c.end, (t) => t);
  const paraCrop: [number, number, number, number] = [0, 0, 1198, 322];
  return (
    <AbsoluteFill style={{ background: "#0b1a35" }}>
      <svg width={1080} height={1920} style={{ transform: `translateY(${-210 * news}px) scale(${cam})`, transformOrigin: "60% 55%" }}>
        <defs>
          <linearGradient id="insky" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#27406f" /><stop offset="0.7" stopColor="#8a7696" /><stop offset="1" stopColor="#e2a07a" /></linearGradient>
          <linearGradient id="inw1" x1={0} x2={1}><stop offset="0" stopColor="#dcb88c" /><stop offset="1" stopColor="#c79f74" /></linearGradient>
          <linearGradient id="inw2" x1={0} x2={1}><stop offset="0" stopColor="#8fa9a0" /><stop offset="1" stopColor="#6d8a83" /></linearGradient>
        </defs>
        <rect width={1080} height={1920} y={-200} fill="url(#insky)" />
        <path d="M -20 1180 L 90 1010 L 190 1110 L 330 960 V 1500 H -20 Z" fill="#6c6f97" opacity={0.7} />
        <g transform="translate(96 1420)"><Tower f={f} h={960} id="int" on={1 - 0.9 * dark} /></g>
        {/* the signal, paler behind every wall */}
        <g>{[0, 1, 2, 3, 4].map((i) => { const r = ((f * 9 + i * 240) % 1200) + 60; return <path key={i} d={`M ${96 + r * 0.5} ${600 - r * 0.87} A ${r} ${r} 0 0 1 ${96 + r * 0.5} ${600 + r * 0.87}`} fill="none" stroke="#a9cdff" strokeWidth={9} opacity={0.75 * (1 - dark) * Math.max(0, 1 - r / 760)} />; })}</g>
        {/* the cut-away house */}
        <rect x={300} y={470} width={900} height={50} fill="#7c3b28" /><rect x={280} y={440} width={940} height={36} fill="#a2543a" />
        <rect x={330} y={520} width={330} height={920} fill="url(#inw1)" /><rect x={692} y={520} width={420} height={920} fill="url(#inw2)" />
        {/* brick walls */}
        {[300, 660].map((wx) => <g key={wx}><rect x={wx} y={520} width={34} height={900} fill="#9c4d36" />{Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M ${wx} ${520 + i * 30} H ${wx + 34}`} stroke="#6f3323" strokeWidth={3} />)}</g>)}
        <rect x={292} y={930} width={50} height={500} fill="#2b1c16" opacity={0.9} /><rect x={652} y={930} width={50} height={500} fill="#2b1c16" opacity={0.9} />
        {/* front room: lamp, thangka-style frame, sofa */}
        <path d="M 495 520 V 610" stroke="#3d2a20" strokeWidth={6} /><path d="M 440 660 Q 495 560 550 660 Z" fill="#27314a" /><circle cx={495} cy={664} r={20} fill={dark > 0.5 ? "#59627a" : "#fff1c4"} />
        <rect x={420} y={760} width={150} height={190} fill="#b98a2e" /><rect x={434} y={774} width={122} height={162} fill="#7f2230" /><path d="M 495 800 L 520 850 H 470 Z M 460 906 Q 495 850 530 906 Z" fill="#f0d9a0" />
        <g transform="translate(496 1330)"><rect x={-130} y={-70} width={260} height={90} rx={26} fill="#466894" /><rect x={-148} y={-30} width={46} height={80} rx={20} fill="#3a587f" /><rect x={102} y={-30} width={46} height={80} rx={20} fill="#3a587f" /><rect x={-120} y={0} width={240} height={50} rx={12} fill="#54799f" /></g>
        {/* inner room: shelf of steel pots, a gas stove, a cooker */}
        <rect x={730} y={790} width={330} height={16} fill="#5b3a28" />{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${780 + i * 76} 790)`}><path d={`M -28 0 L -32 ${-50 - (i % 2) * 16} H 32 L 28 0 Z`} fill={i % 2 ? "#c9d1de" : "#c98b4a"} /><rect x={-36} y={-56 - (i % 2) * 16} width={72} height={8} rx={4} fill="#eef2f8" opacity={0.8} /></g>)}
        <path d="M 900 520 V 590" stroke="#36424a" strokeWidth={5} /><circle cx={900} cy={610} r={24} fill={dark > 0.5 ? "#59627a" : "#fff1c4"} />
        <rect x={960} y={1130} width={160} height={300} fill="#4f3527" /><rect x={940} y={1112} width={190} height={24} fill="#d8d2c4" /><g transform="translate(1030 1112)"><path d="M -44 0 V -62 H 44 V 0 Z" fill="#b8c0cd" /><rect x={-50} y={-74} width={100} height={14} rx={7} fill="#8e98a8" /><rect x={-8} y={-94} width={16} height={22} fill="#39445f" /></g>
        <rect x={-20} y={1430} width={1300} height={40} fill="#c9a077" /><rect x={-20} y={1470} width={1300} height={700} fill="#3b2a26" />
        {f < c.batti + 8 && <g opacity={1 - dark}><circle cx={495} cy={664} r={190} fill="#ffe2a0" opacity={0.2} /><circle cx={900} cy={610} r={210} fill="#ffe2a0" opacity={0.2} /></g>}
        <rect x={-20} y={-200} width={1300} height={2300} fill="#060d22" opacity={0.74 * dark} />
        <g transform={`translate(${x} ${1128 - 8 * Math.abs(st)}) scale(0.98)`}>
          <Hero id="inh" f={f} e={{ ...e, gx: 0.5, gy: 0.2, lid: e.lid * blinkAt(f, 21, c.a) }} buds shoes light={1 - 0.6 * dark} glow={0.1 + 0.25 * dark} rim={dark > 0.5 ? "#7fb2ff" : "#ffd9a8"}
            pose={{ ...REST, yaw: 0.42, headYaw: 0.44, spine: 3, head: Math.sin(f / 9) * 1.5, ...phoneNear(f), ...freeHang(f, 24 * st, Math.cos(f * 0.52) * (1 - ramp(f, c.no - 8, c.no - 2))), legR: [-24 * st, 14 + 14 * Math.max(0, st), 0], legL: [24 * st, 14 + 14 * Math.max(0, -st), 0] }} hairLag={3 * st} />
        </g>
        {/* his signal bubble */}
        <g transform={`translate(${Math.min(864, x + 40)} 690)`}>
          <path d="M -40 66 L -8 116 L 26 66 Z" fill="#09172F" /><rect x={-176} y={-72} width={352} height={144} rx={44} fill="#09172F" stroke={bars > 1 ? L.green : L.red} strokeWidth={6} />
          {[34, 52, 72, 92].map((h, i) => <rect key={h} x={-138 + i * 30} y={46 - h} width={21} height={h} rx={5} fill={i < bars ? (bars > 1 ? L.green : L.red) : "rgba(255,255,255,.2)"} />)}
          <text x={8} y={24} fontFamily={F.en} fontWeight={800} fontSize={62} fill="#fff">4G</text>
          {bars > 2 ? <g transform="translate(130 0)"><Tick s={20} w={12} /></g> : <g transform="translate(130 0)"><Cross s={18} w={12} /></g>}
        </g>
      </svg>
      <Pop text="भित्र पस्यो…" at={c.in} out={c.no - 3} size={96} style={{ position: "absolute", left: 60, right: 240, top: 250, textAlign: "left" }} />
      <Pop text="चल्दैन!" at={c.no} out={c.batti - 2} size={132} color={L.red} style={{ position: "absolute", left: 60, right: 240, top: 250, textAlign: "left", WebkitTextStroke: "10px #09172F", paintOrder: "stroke" }} />
      <Pop text="झन् चल्दैन!" at={c.jhan} size={132} color={L.yellow} style={{ position: "absolute", left: 60, right: 200, top: 250, textAlign: "left", WebkitTextStroke: "10px #09172F", paintOrder: "stroke" }} />
      {news > 0 && (
        <div style={{ position: "absolute", left: 50, width: 980, top: 1130, borderRadius: 34, overflow: "hidden", background: "#fff", boxShadow: "0 40px 110px rgba(0,0,0,.75)", transform: `translateY(${(1 - news) * 760}px) rotate(${(1 - news) * 5 - 0.6}deg)` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 30px 4px" }}>
            <Crop src="reels/internet-4g/captures/techpana-mobile-quality-headline.png" srcW={1290} crop={[436, 26, 404, 112]} w={270} />
            <span style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 28, color: "#5b6680" }}>असार ८, २०८२</span>
          </div>
          <Crop src="reels/internet-4g/captures/techpana-mobile-quality-kathmandu-power-complaint-para.png" srcW={1198} crop={paraCrop} w={940} style={{ margin: "6px 20px 22px" }}>
            <Mark at={c.batti + 18} dur={13} k={940 / 1198} crop={paraCrop} x={526} y={98} w={660} h={58} color="rgba(255,212,71,.7)" />
          </Crop>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- S07: the network is down, the validity never is ----------
export const validityCues = () => ({ a: scenes().validity, net: at("Network Down हुन्छ"), down: at("Down हुन्छ, Internet"), internet: at("Internet चल्दैन, तर"), no: at("चल्दैन, तर"), but: at("तर Data Pack"), val: at("Validity घट्ने"), run: at("घट्ने System"), sys: at("System चाहिँ"), never: at("कहिल्यै Down"), up: at("Down हुँदैन!"), end: scenes().why });
const Flip: React.FC<{ v: string; prev: string; k: number; c: string }> = ({ v, prev, k, c }) => {
  const ch = v !== prev;
  return (
    <span style={{ position: "relative", display: "inline-block", width: 112, height: 168, borderRadius: 22, background: "linear-gradient(180deg,#12305e 49.5%,#0b1f42 50.5%)", overflow: "hidden", boxShadow: "inset 0 0 0 2px rgba(255,255,255,.12), 0 14px 34px rgba(0,0,0,.45)" }}>
      {ch && k < 1 && <span style={{ position: "absolute", inset: 0, textAlign: "center", lineHeight: "164px", transform: `translateY(${k * 168}px)`, color: c }}>{prev}</span>}
      <span style={{ position: "absolute", inset: 0, textAlign: "center", lineHeight: "164px", transform: `translateY(${ch ? (k - 1) * 168 : 0}px)`, color: c }}>{v}</span>
      <span style={{ position: "absolute", left: 0, right: 0, top: 83, height: 3, background: "rgba(3,8,20,.6)" }} />
    </span>
  );
};
export const Validity: React.FC = () => {
  const f = useCurrentFrame();
  const c = validityCues();
  // 1 tick every 5 frames until "घट्ने", then every 3
  const n = f < c.run ? (f - c.a) / 6 : (c.run - c.a) / 6 + (f - c.run) / 3;
  const clock = (k: number) => { const s = Math.max(0, 86399 - Math.floor(k)); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, "0")).join(":"); };
  const now = clock(n), was = clock(n - 1), k = Math.min(1, (n % 1) * 2.4);
  const downP = sp(f, c.down, 10, 260);
  const second = sp(f, c.but - 6, 14, 160);
  const glance = ramp(f, c.val - 4, c.val + 6, ease.inOut) * (1 - ramp(f, c.up, c.up + 8));
  const e = exprAt(f, [[0, HX.puzzled], [c.down, HX.annoyed, 5], [c.run, HX.whatthe, 6], [c.up, HX.flat, 6]]);
  const shake = useShake([c.down, c.up], 16, 10);
  const dead = f >= c.down;
  const chip = (a: number, t: string, ok: boolean, x: number) => { const p = sp(f, a, 11, 230); return (
    <div style={{ position: "absolute", left: x, width: 470, top: 912, height: 124, borderRadius: 36, marginTop: ok ? 0 : -272 * (1 - ramp(f, c.but - 8, c.but + 6, ease.inOut)), background: ok ? L.green : L.red, color: ok ? "#06203b" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 22, fontFamily: F.en, fontWeight: 800, fontSize: 58, transform: `scale(${p})`, boxShadow: `0 20px 60px ${ok ? L.green : L.red}55` }}>{t}<svg width={64} height={64} viewBox="-32 -32 64 64">{ok ? <Tick s={20} w={12} c="#06203b" /> : <Cross s={18} w={12} c="#fff" />}</svg></div>
  ); };
  return (
    <AbsoluteFill style={{ transform: `translate(${shake.x}px,${shake.y}px)` }}>
      <Stage hue={dead && f < c.but ? "255,65,77" : "55,233,176"} y={44} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 ${lerp(1500, 1816, ramp(f, c.but - 8, c.but + 6, ease.inOut))}) scale(${lerp(1.9, 1.44, ramp(f, c.but - 8, c.but + 6, ease.inOut))})`}><Hero id="vah" f={f} e={{ ...e, gx: lerp(0, 0.15, glance), gy: lerp(dead ? -0.2 : 0.2, -1, glance), lid: e.lid * blinkAt(f, 31, c.a) }} buds light={1} rim={dead ? "#ff8a90" : "#8fe9cd"} glow={0.12} pose={{ ...REST, headYaw: 0.02, nod: lerp(0, -9, glance), head: 4 * glance, spine: Math.sin(f / 22), armL: [-12, 26, -5], ...askHand(f, c.never, c.end + 30), shoulderUp: 8 * ramp(f, c.up, c.up + 6) }} hairLag={Math.sin(f / 9) * 2} /></g>
      </svg>
      {/* NETWORK STATUS: frozen */}
      <div style={{ position: "absolute", left: 50, width: 800, top: 236, height: 352, borderRadius: 44, background: dead ? "rgba(64,14,26,.78)" : "rgba(10,26,58,.72)", border: `3px solid ${dead ? L.red : "rgba(169,205,255,.4)"}`, backdropFilter: "blur(18px)", padding: "30px 40px", boxSizing: "border-box", boxShadow: "0 30px 80px rgba(0,0,0,.5)", filter: f > c.but ? "saturate(.55) brightness(.85)" : undefined, transformOrigin: "0 0", transform: `translateX(${(1 - sp(f, c.a - 2, 15, 170)) * -900}px) scale(${1 - 0.4 * ramp(f, c.but - 8, c.but + 6, ease.inOut)})` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: F.en, fontWeight: 800, fontSize: 42, color: "#fff" }}><span>NETWORK STATUS</span><span style={{ width: 26, height: 26, borderRadius: 13, background: dead ? L.red : L.green, boxShadow: `0 0 24px ${dead ? L.red : L.green}` }} /></div>
        <svg width={716} height={210} viewBox="0 0 716 210" style={{ marginTop: 16 }}>
          <path d="M 0 105 H 716 M 0 40 H 716 M 0 170 H 716" stroke="rgba(255,255,255,.12)" strokeWidth={3} />
          {(() => { const lim = dead ? ((c.down - c.a) * 13) % 716 : 716; const t = dead ? c.down : f; return <path d={Array.from({ length: 120 }).map((_, i) => { const x = i * 6; const live = !dead || x < lim * 0.5; const y = live ? 105 - 52 * Math.sin((x + t * 11) / 34) * Math.sin((x + t * 5) / 90) : 105; return `${i ? "L" : "M"} ${x} ${y}`; }).join(" ")} fill="none" stroke={dead ? L.red : L.green} strokeWidth={9} strokeLinejoin="round" />; })()}
        </svg>
        {dead && <div style={{ position: "absolute", left: 210, top: 118, padding: "6px 46px 12px", border: `11px solid ${L.red}`, borderRadius: 26, background: "rgba(30,6,14,.88)", color: L.red, fontFamily: F.en, fontWeight: 800, fontSize: 124, lineHeight: 1.1, letterSpacing: 3, transform: `rotate(-7deg) scale(${2.4 - 1.4 * downP})`, opacity: Math.min(1, downP * 2) }}>DOWN</div>}
      </div>
      {/* DATA PACK VALIDITY: never misses a second */}
      <div style={{ position: "absolute", left: 50, width: 980, top: 476, height: 404, borderRadius: 44, background: "rgba(8,44,48,.78)", border: `4px solid ${L.green}`, backdropFilter: "blur(18px)", padding: "30px 40px", boxSizing: "border-box", boxShadow: `0 30px 90px rgba(0,0,0,.5), 0 0 ${40 + 26 * (1 - k)}px ${L.green}66`, opacity: second > 0 ? 1 : 0, transform: `translateY(${(1 - second) * 900}px) scale(${1 + 0.03 * ramp(f, c.val, c.val + 8)})` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: F.en, fontWeight: 800, fontSize: 48, color: "#fff" }}><span>DATA PACK VALIDITY</span><span style={{ fontSize: 34, color: "#06203b", background: L.green, borderRadius: 18, padding: "8px 24px" }}>RUNNING</span></div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginTop: 34, fontFamily: F.en, fontWeight: 800, fontSize: 142, fontVariantNumeric: "tabular-nums" }}>
          {now.split("").map((ch, i) => (ch === ":" ? <span key={i} style={{ color: L.green, opacity: k < 0.5 ? 1 : 0.35, lineHeight: "150px", width: 34, textAlign: "center" }}>:</span> : <Flip key={i} v={ch} prev={was[i]} k={k} c={L.green} />))}
        </div>
        <div style={{ height: 16, borderRadius: 8, background: "rgba(255,255,255,.14)", marginTop: 26, overflow: "hidden" }}><div style={{ height: "100%", width: `${100 - 34 * ramp(f, c.but, c.end, (t) => t)}%`, background: L.green, borderRadius: 8 }} /></div>
      </div>
      {chip(c.no, "INTERNET", false, 50)}
      {chip(c.val, "VALIDITY", true, 560)}
      <Pop text={"यो System चाहिँ\nकहिल्यै Down हुँदैन!"} at={c.never} size={86} color={L.yellow} style={{ position: "absolute", left: 40, right: 40, top: 1064, WebkitTextStroke: "14px #09172F", paintOrder: "stroke" }} />
    </AbsoluteFill>
  );
};

// ---------- S12: HelloWokil's real answer, then the official text itself ----------
export const lawCues = () => ({
  a: scenes().law, kanun: at("कानुनले के"), hw: at("HelloWokil मा"), look: at("हेरौँ"), dur: at("दूरसञ्चार सेवाको"), rule: at("विनियमावली, २०७९"), y: at("२०७९ को"), v: at("विनियम ११"), n11: at("११ अनुसार"),
  pack: at("Data Pack को अवधिमा"), down: at("Network Down भएर"), service: at("सेवा पाउनुभएन"), claim: at("दाबी गर्दा"), comp: at("कम्पनीले उचित"), fair: at("उचित क्षतिपूर्ति"), give: at("दिनुपर्छ"), end: scenes().fine,
});
const APP = "reels/internet-4g/app/niti-doc-2/";
const PDF = "reels/internet-4g/captures/nta-qos-bylaw-2079-page";
const wh = (x0: number, y0: number, x1: number, y1: number): Rect => [x0, y0, x1 - x0, y1 - y0];
export const Law: React.FC = () => {
  const f = useCurrentFrame();
  const c = lawCues();
  const toPdf = c.rule - 8, toP5 = c.v - 8;
  const t0 = c.a + 20; // typing starts
  const tap = t0 + 34, load = tap + 6, ans = load + 18;
  const ti = Math.min(10, Math.max(0, Math.ceil((f - t0) / 3.2)));
  const shot = f < t0 - 6 ? "00-open" : f < t0 ? "01-attach-12" : f < tap + 1 ? `02-type-${String(Math.max(1, ti)).padStart(2, "0")}` : f < load ? "03-send" : f < load + 12 ? "04-answer-01" : f < ans ? "04-answer-08" : "04-answer-09";
  const zoom = ramp(f, ans + 1, ans + 13, ease.inOut);
  const phoneIn = sp(f, c.a - 2, 16, 140);
  const phoneOut = ramp(f, toPdf, toPdf + 9, ease.in);
  const typeZ = ramp(f, t0 - 8, t0 + 6, ease.inOut) * (1 - ramp(f, load - 2, load + 8, ease.inOut));
  // phone screen: 1170×2532 shots in an 720-wide viewport, 1236 tall
  const W = 760, H = 1146;
  const fr = (r: Rect) => { const s = W / r[2]; return { s, x: -r[0] * s, y: -r[1] * s }; };
  const full = fr([0, 0, 1170, 1893]), typ = fr([0, 560, 1170, 1893]), read = fr([0, 690, 1170, 1893]);
  const v = { s: full.s, y: full.y + (typ.y - full.y) * typeZ + (read.y - full.y) * zoom };
  const box = (r: Rect) => ({ left: r[0] * v.s, top: r[1] * v.s + v.y, width: r[2] * v.s, height: r[3] * v.s });
  const mk = (r: Rect, a: number, col: string) => { const p = ramp(f, a, a + 12, ease.inOut); const b = box(r); return p > 0 ? <div style={{ position: "absolute", ...b, width: b.width * p, background: col, mixBlendMode: "multiply", borderRadius: 6 }} /> : null; };
  const steps: [number, string, string][] = [
    [c.pack, "Data Pack खरिद", L.cyan],
    [c.down, "Network Down", L.red],
    [c.service, "सेवा प्रयोग गर्न नपाएको", L.yellow],
    [c.claim, "क्षतिपूर्ति दाबी", L.cyanHi],
    [c.fair, "उचित क्षतिपूर्ति", L.green],
  ];
  const pdfIn = sp(f, toPdf + 5, 16, 150);
  const p1 = f < toP5 + 5;
  const turn = f < toP5 ? 0 : f < toP5 + 5 ? (f - toP5) / 5 : 1 - ramp(f, toP5 + 5, toP5 + 11);
  return (
    <AbsoluteFill>
      <Stage y={42} />
      {phoneOut < 1 && (
        <>
          <div style={{ position: "absolute", left: (1080 - W - 28) / 2, top: 318, width: W + 28, height: H + 28, borderRadius: 84, background: "#05080f", border: "6px solid #4a5876", boxSizing: "border-box", boxShadow: "0 60px 150px rgba(0,0,0,.7), 0 0 110px rgba(49,133,255,.35)", padding: 8, transform: `perspective(1700px) translateX(${-1300 * phoneOut}px) translateY(${(1 - phoneIn) * 1300}px) rotateX(${(1 - phoneIn) * 30}deg) rotateY(${Math.sin(f / 18) * 3 * (1 - zoom)}deg) scale(${1 + 0.035 * zoom})` }}>
            <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 70, overflow: "hidden", background: "#fff" }}>
              <Doc src={`${APP}${shot}.png`} srcW={1170} srcH={2532} w={W} h={H} bg="#fff" keys={[{ at: 0, r: [0, -v.y / v.s, 1170, H / v.s] }]} />
              {f >= ans + 8 && mk([24, 1090, 594, 84], ans + 10, "rgba(255,212,71,.75)")}
              {f >= t0 && f < load && (() => { const b = box([999, 1430, 104, 104]); const p = ramp(f, tap - 5, tap); return <div style={{ position: "absolute", left: b.left + b.width / 2 - 60, top: b.top + b.height / 2 - 60, width: 120, height: 120, borderRadius: 60, border: `8px solid ${L.cyan}`, opacity: p * (1 - ramp(f, tap + 1, tap + 6)), transform: `scale(${1.7 - p * 0.8})` }} />; })()}
            </div>
          </div>
          <Pop text="कानुनले के भन्छ?" at={c.kanun - 2} size={88} style={{ position: "absolute", left: 60, right: 230, top: 178, textAlign: "left" }} out={toPdf - 6} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1506, display: "flex", justifyContent: "center", opacity: ramp(f, c.hw, c.hw + 8) * (1 - ramp(f, toPdf - 6, toPdf)) }}>
            <span style={{ background: "rgba(5,12,28,.92)", border: "2px solid rgba(169,205,255,.45)", borderRadius: 22, padding: "10px 28px 14px", fontFamily: F.dev, fontWeight: 700, fontSize: 32, color: "#fff", whiteSpace: "nowrap" }}>NTA को PDF हालेर सोधिएको · समय छोट्याइएको</span>
          </div>
        </>
      )}
      {f >= toPdf + 5 && (
        <>
          <Pop text={p1 ? "विनियमावली, २०७९" : "विनियम ११(३)"} at={p1 ? c.rule - 2 : c.v} size={p1 ? 92 : 112} color={L.yellow} style={{ position: "absolute", left: 60, right: 230, top: 216, textAlign: "left" }} />
          <div style={{ position: "absolute", left: 40, top: 372, width: 1000, height: 572, borderRadius: 30, overflow: "hidden", boxShadow: "0 50px 120px rgba(0,0,0,.65)", transform: `perspective(1600px) translateX(${(1 - pdfIn) * 1200}px) rotateY(${(1 - pdfIn) * -30 + turn * 80}deg) scale(${1 + 0.02 * Math.sin(f / 40)})` }}>
            {p1 ? (
              <Doc src={`${PDF}1.png`} srcW={2400} srcH={3395} w={1000} h={572} keys={[{ at: 0, r: [100, 150, 2200, 1258] }, { at: toPdf + 10, r: [330, 215, 1940, 1110], dur: 30 }]} marks={[{ at: c.rule + 4, r: wh(1366, 636, 2200, 712), color: "rgba(255,212,71,.7)" }, { at: c.y - 4, r: wh(396, 756, 536, 822), color: "rgba(255,212,71,.7)", dur: 6 }]} />
            ) : (
              <Doc src={`${PDF}5.png`} srcW={2400} srcH={3395} w={1000} h={572}
                keys={[{ at: 0, r: [220, 820, 2060, 1178] }, { at: c.n11 + 14, r: [340, 1380, 1900, 1087], dur: 20 }]}
                marks={[
                  { at: c.n11 - 2, r: wh(290, 898, 913, 972), color: "rgba(255,212,71,.7)" },
                  { at: c.pack, r: wh(758, 1680, 1277, 1755), color: "rgba(49,133,255,.38)" },
                  { at: c.down, r: wh(603, 1792, 845, 1866), color: "rgba(255,65,77,.45)" },
                  { at: c.service, r: wh(1119, 1792, 1533, 1867), color: "rgba(255,212,71,.7)" },
                  { at: c.claim, r: wh(614, 1903, 846, 1978), color: "rgba(49,133,255,.38)" },
                  { at: c.fair, r: wh(1508, 1903, 1763, 1978), color: "rgba(55,233,176,.7)" },
                ]} />
            )}
          </div>
          <Src at={toPdf + 14} style={{ position: "absolute", left: 60, top: 962, fontSize: 28 }}>स्रोत: नेपाल दूरसञ्चार प्राधिकरण (nta.gov.np) · पृष्ठ {p1 ? "१" : "५"}</Src>
          {/* the same words, as a chain he can remember */}
          {steps.map(([a, t, col], i) => {
            const p = sp(f, a - 2, 13, 190), y = 1022 + i * 108, last = i === 4;
            return (
              <React.Fragment key={t}>
                {i > 0 && <div style={{ position: "absolute", left: 100, top: y - 26, width: 10, height: 30 * p, background: col, borderRadius: 5 }} />}
                <div style={{ position: "absolute", left: 60, right: 60, top: y, height: 88, borderRadius: 28, background: last ? col : "rgba(10,24,54,.86)", border: `3px solid ${col}`, display: "flex", alignItems: "center", gap: 26, padding: "0 22px", opacity: Math.min(1, p * 1.6), transform: `translateX(${(1 - p) * (i % 2 ? 260 : -260)}px) scale(${last ? 1 + 0.045 * Math.exp(-Math.max(0, f - c.give) / 6) * (f >= c.give ? 1 : 0) : 1})`, boxShadow: last ? `0 0 60px ${col}66` : "0 14px 40px rgba(0,0,0,.4)" }}>
                  <span style={{ width: 56, height: 56, borderRadius: 18, background: last ? "#06203b" : col, color: last ? col : "#06203b", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 38, lineHeight: 1 }}>{"१२३४५"[i]}</span>
                  <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: last ? "#06203b" : "#fff", whiteSpace: "nowrap" }}>{t}</span>
                </div>
              </React.Fragment>
            );
          })}
        </>
      )}
    </AbsoluteFill>
  );
};

// ---------- S16: more offers, or a better network ----------
export const suggestCues = () => ({ a: scenes().suggest, ntc: at("NTC र Ncell लाई"), ncell: at("Ncell लाई पनि"), sug: at("Suggestion।"), naya: at("नयाँ नयाँ"), offer: at("Data Offer निकाल्न"), comp: at("Competition छ"), net: at("Network, Tower"), tower: at("Tower र Battery"), bat: at("Battery Backup सुधार्न"), fix: at("सुधार्न पनि"), end: scenes().sms });
const OFFERS = ["Night Offer!", "Double Data!", "Weekend Pack!", "थप GB!", "Festival Offer!", "Social Pack!", "Unlimited*", "Extra Data!"];
export const Suggest: React.FC = () => {
  const f = useCurrentFrame();
  const c = suggestCues();
  const letter = sp(f, c.a, 15, 150), fold = ramp(f, c.naya - 12, c.naya - 1, ease.in);
  const race = f >= c.naya - 4;
  const swap = ramp(f, c.net - 10, c.net, ease.inOut);
  const nOff = Math.min(26, Math.max(0, Math.floor((f - c.naya) / 3.1)));
  const card = (a: number, i: number, t: string, icon: (c: string) => React.ReactNode) => {
    const on = ramp(f, c.fix + i * 5, c.fix + 7 + i * 5), p = sp(f, a - 3, 12, 200), col = on > 0.5 ? L.green : L.red;
    return (
      <div key={t} style={{ position: "absolute", left: 60, right: 60, top: 640 + i * 262, height: 236, borderRadius: 48, background: on > 0.5 ? "rgba(8,56,56,.86)" : "rgba(64,14,26,.8)", border: `5px solid ${col}`, boxShadow: `0 26px 70px rgba(0,0,0,.45), 0 0 ${50 * on}px ${L.green}66`, display: "flex", alignItems: "center", gap: 36, padding: "0 40px", boxSizing: "border-box", opacity: Math.min(1, p * 1.5), transform: `perspective(1400px) translateY(${(1 - p) * 180}px) rotateX(${(1 - p) * -50 + Math.sin(on * Math.PI) * 26}deg)` }}>
        <svg width={164} height={164} viewBox="-82 -82 164 164"><rect x={-80} y={-80} width={160} height={160} rx={42} fill={col} /><g>{icon(on > 0.5 ? "#06203b" : "#fff")}</g></svg>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 66, color: "#fff", whiteSpace: "nowrap" }}>{t}</div>
          <div style={{ height: 30, borderRadius: 15, background: "rgba(255,255,255,.16)", marginTop: 22, overflow: "hidden" }}><div style={{ height: "100%", borderRadius: 15, width: `${12 + 84 * ramp(f, c.fix + i * 5, c.fix + 20 + i * 5)}%`, background: col }} /></div>
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Stage hue={swap > 0.5 ? "55,233,176" : "255,212,71"} y={40} />
      {!race && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* a polite letter to both, into the suggestion box */}
          <g transform={`translate(540 ${lerp(1500, 800, letter) + 470 * fold}) rotate(${-3 + Math.sin(f / 14) * 1.2}) scale(${lerp(1, 0.42, fold)} ${lerp(1, 0.3, fold)})`}>
            <rect x={-400} y={-360} width={800} height={640} rx={26} fill="#fffdf8" /><path d="M -400 -270 H 400" stroke="#ffb6bb" strokeWidth={4} />
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M -350 ${-150 + i * 92} H 350`} stroke="#c9d6ea" strokeWidth={4} />)}
            <text x={-350} y={-296} fontFamily={F.dev} fontWeight={800} fontSize={46} fill="#7a869f">सानो Suggestion</text>
            <text x={-350} y={-166} fontFamily={F.dev} fontWeight={800} fontSize={72} fill={NAVY}>प्रिय <tspan fill="#1261c9" opacity={f >= c.ntc - 2 ? 1 : 0}>NTC</tspan><tspan opacity={f >= c.ncell - 6 ? 1 : 0}> र </tspan><tspan fill="#6a32a0" opacity={f >= c.ncell - 2 ? 1 : 0}>Ncell,</tspan></text>
            {f >= c.sug - 3 && <g opacity={ramp(f, c.sug - 3, c.sug + 3)}><text x={-350} y={-60} fontFamily={F.dev} fontWeight={700} fontSize={60} fill={NAVY}>Offer धेरै भयो।</text><text x={-350} y={34} fontFamily={F.dev} fontWeight={700} fontSize={60} fill={NAVY}>अलिकति Network</text><text x={-350} y={126} fontFamily={F.dev} fontWeight={700} fontSize={60} fill={NAVY}>पनि पाऊँ न!</text></g>}
          </g>
          <g transform={`translate(540 ${1330 + 300 * (1 - letter)})`}><path d="M -330 0 H 330 L 300 340 H -300 Z" fill="#1a4fa6" /><rect x={-350} y={-34} width={700} height={60} rx={16} fill="#2b6fd6" /><rect x={-210} y={-14} width={420} height={18} rx={9} fill="#061227" /><text y={130} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={66} fill="#fff">SUGGESTION BOX</text></g>
        </svg>
      )}
      {race && swap < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - swap, transform: `scale(${1 + swap * 0.25})` }}>
          <Pop text={"MORE\nOFFERS?"} at={c.naya - 2} size={150} color={L.yellow} style={{ position: "absolute", left: 60, right: 240, top: 226, textAlign: "left", lineHeight: 0.98 }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {/* two towers of offers racing upwards */}
            {["NTC", "Ncell"].map((n, k) => <g key={n}><rect x={74 + k * 480} y={1450} width={452} height={92} rx={24} fill={k ? "#6a32a0" : "#1261c9"} /><text x={300 + k * 480} y={1516} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={60} fill="#fff">{n}</text></g>)}
            {Array.from({ length: nOff }).map((_, i) => {
              const k = i % 2, lv = Math.floor(i / 2), a = c.naya + i * 3.1, p = Math.min(1, (f - a) / 5);
              const x = 300 + k * 480 + Math.sin(i * 2.3) * 16 + Math.sin(f / 7 + k) * lv * 0.9, y = 1410 - lv * 68 - (1 - p) * 340;
              return <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(i * 3.7) * 3.4})`}><rect x={-196} y={-33} width={392} height={66} rx={16} fill={[L.yellow, "#ff8fa3", L.green, "#a9cdff"][(i * 3 + k) % 4]} stroke="#09172F" strokeWidth={4} /><text y={16} textAnchor="middle" fontFamily={font(OFFERS[i % 8])} fontWeight={800} fontSize={44} fill="#09172F">{OFFERS[i % 8]}</text></g>;
            })}
          </svg>
          <Note at={c.naya + 4} style={{ right: 44, top: 262, fontSize: 26 }}>Offer का नाम उदाहरण मात्र</Note>
        </div>
      )}
      {swap > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: swap }}>
          <Pop text={"BETTER\nNETWORK!"} at={c.net - 8} size={150} color={f >= c.fix ? L.green : "#fff"} style={{ position: "absolute", left: 60, right: 200, top: 240, textAlign: "left", lineHeight: 0.98 }} />
          {card(c.net, 0, "Network Capacity", (k) => <g fill={k}>{[26, 46, 68, 92].map((h, i) => <rect key={h} x={-54 + i * 29} y={46 - h} width={21} height={h} rx={5} />)}</g>)}
          {card(c.tower, 1, "Tower Upgrade", (k) => <g fill="none" stroke={k} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round"><path d="M 0 -30 L -30 54 M 0 -30 L 30 54 M -20 26 H 20 M -10 0 H 10" /><circle cy={-38} r={8} fill={k} /><path d="M -26 -58 A 32 32 0 0 0 -26 -18 M 26 -58 A 32 32 0 0 1 26 -18" /></g>)}
          {card(c.bat, 2, "Battery Backup", (k) => <g><rect x={-54} y={-30} width={96} height={60} rx={12} fill="none" stroke={k} strokeWidth={9} /><rect x={46} y={-13} width={12} height={26} rx={4} fill={k} /><path d="M 2 -20 L -20 6 H -4 L -12 22 L 12 -4 H -4 Z" fill={k} /></g>)}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- S16b: the SMS always gets through ----------
export const smsCues = () => ({ a: scenes().sms, sms: at("SMS पठाएर"), gb: at("GB पाइन्छ"), remind: at("सम्झाइरहनु"), some: at("कहिलेकाहीँ किनेको"), bought: at("किनेको GB"), works: at("चल्ने व्यवस्था"), fix: at("मिलाइदिनुस्"), end: scenes().paid });
const MSGS = ["आज मात्र! थप GB लिनुस्", "Data सकिन लाग्यो? नयाँ Pack!", "तपाईंका लागि Special Offer", "कति GB पाइन्छ, हेर्नुस्!", "भोलि सकिँदैछ! Offer लिनुस्", "फेरि आयो, Double Data!", "राति Data लिनुस्", "अझै एउटा Offer छ!", "यो त छुटाउनै नमिल्ने!", "Offer! Offer! Offer!"];
export const Sms: React.FC = () => {
  const f = useCurrentFrame();
  const c = smsCues();
  const n = Math.max(0, Math.floor((f - c.sms + 14) / 9.5) + 1);
  const cam = ramp(f, c.some - 6, c.some + 8, ease.inOut);
  const e = exprAt(f, [[0, HX.flat], [c.remind, HX.annoyed, 6], [c.some, HX.flat, 6], [c.fix, HX.lean, 6]]);
  const W = 640, H = 1240;
  const count = Math.min(99, n * 3);
  return (
    <AbsoluteFill>
      <Stage y={36} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${lerp(900, 820, cam)} ${lerp(1650, 1560, cam)}) scale(${lerp(1.36, 1.62, cam)})`}>
          <Hero id="smh" f={f} e={{ ...e, gx: lerp(-1, 0, cam), gy: lerp(0.1, 0, cam), lid: e.lid * blinkAt(f, 41, c.a) }} buds light={-1} rim="#a9cdff" glow={0.12} pose={{ ...REST, yaw: lerp(-0.3, -0.05, cam), headYaw: lerp(-0.42, 0, cam), nod: lerp(4, 0, cam), head: 3 * cam, spine: Math.sin(f / 24), ...freeHang(f), armL: [-12, 26, -5] }} hairLag={Math.sin(f / 9) * 2} />
        </g>
      </svg>
      <Phone w={W} h={H} screen="#eef2f9" style={{ position: "absolute", left: 40, top: 262, transform: `perspective(1600px) rotateY(${8 - 3 * Math.sin(f / 20)}deg) translateX(${((f - c.sms + 14) % 9.5 < 2 && f > c.sms - 14 ? 5 : 0) * Math.sin(f * 3)}px)` }}>
        <div style={{ position: "absolute", inset: 0, background: "#f4f6fb" }}>
          {/* the page behind the notifications: still loading */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 480, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <svg width={220} height={220} viewBox="-110 -110 220 220"><circle r={74} fill="none" stroke="#dbe2ee" strokeWidth={20} /><circle r={74} fill="none" stroke={L.cyan} strokeWidth={20} strokeLinecap="round" strokeDasharray="120 400" transform={`rotate(${f * 11})`} /></svg>
            <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 48, color: NAVY }}>Loading{".".repeat(1 + (Math.floor(f / 6) % 3))}</div>
          </div>
          <div style={{ position: "absolute", left: 18, right: 18, top: 92, height: 700, overflow: "hidden" }}>
            {Array.from({ length: Math.min(n, 60) }).map((_, i) => {
              const idx = n - 1 - i;
              if (i > 5) return null;
              const a = c.sms - 14 + idx * 9.5, p = Math.min(1, (f - a) / 5), push = ease.out(p);
              return (
                <div key={idx} style={{ position: "absolute", left: 0, right: 0, top: 8 + (i - (1 - push)) * 136, height: 124, borderRadius: 32, background: "#fff", boxShadow: "0 12px 30px rgba(20,40,80,.18)", display: "flex", alignItems: "center", gap: 18, padding: "0 20px", opacity: i === 0 ? p : 1 }}>
                  <span style={{ width: 78, height: 78, borderRadius: 22, background: L.green, display: "flex", alignItems: "center", justifyContent: "center" }}><svg width={48} height={48} viewBox="0 0 48 48"><path d="M 5 7 H 43 V 33 H 22 L 12 43 V 33 H 5 Z" fill="#06203b" /></svg></span>
                  <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: "block", fontFamily: F.en, fontWeight: 800, fontSize: 28, color: "#5b6680" }}>SMS · OFFER</b><b style={{ display: "block", fontFamily: F.dev, fontWeight: 800, fontSize: 35, color: NAVY, whiteSpace: "nowrap", marginTop: 2 }}>{MSGS[idx % MSGS.length]}</b></span>
                </div>
              );
            })}
          </div>
        </div>
        <StatusBar w={W - 40} ink={NAVY} />
      </Phone>
      {n > 0 && <div style={{ position: "absolute", left: 610, top: 300, minWidth: 132, height: 132, borderRadius: 66, background: L.red, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 68, border: "7px solid #fff", boxSizing: "border-box", transform: `scale(${1 + 0.2 * Math.exp(-((f - c.sms + 14) % 9.5) / 2.5)})`, boxShadow: "0 16px 44px rgba(0,0,0,.45)" }}>{count}{count === 99 ? "+" : ""}</div>}
      <Pop text={"SMS\nआइरहेको छ।"} at={c.gb} size={54} color={L.green} style={{ position: "absolute", left: 720, width: 340, top: 440, textAlign: "left" }} />
      <Pop text={"Internet\nचलिरहेको\nछैन।"} at={c.some} size={66} color={L.red} style={{ position: "absolute", left: 720, width: 350, top: 596, textAlign: "left", WebkitTextStroke: "8px #09172F", paintOrder: "stroke" }} />
      {f >= c.bought - 2 && (() => { const p = sp(f, c.bought - 2, 12, 200); return (
        <div style={{ position: "absolute", left: 40, width: 640, top: 1368, height: 156, borderRadius: 44, background: "#fff", display: "flex", alignItems: "center", gap: 26, padding: "0 28px", boxSizing: "border-box", transform: `translateY(${(1 - p) * 260}px) rotate(-1.5deg)`, boxShadow: "0 26px 70px rgba(0,0,0,.6)" }}>
          <svg width={104} height={104} viewBox="-52 -52 104 104"><circle r={50} fill={f >= c.works ? L.red : "#c9d3e6"} /><path d="M -14 -24 L 26 0 L -14 24 Z" fill="#fff" /></svg>
          <div><div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: NAVY, whiteSpace: "nowrap", lineHeight: 1.15 }}>किनेको GB</div><div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 40, color: f >= c.works ? "#d3202e" : "#8b97b0", whiteSpace: "nowrap" }}>{f >= c.works ? "चलाइदिनुस् न!" : "थिचेँ… थिचेँ…"}</div></div>
        </div>
      ); })()}
      <Note at={c.a + 4} style={{ left: 60, top: 212, fontSize: 24 }}>SMS नमुना मात्र</Note>
    </AbsoluteFill>
  );
};

// ---------- S17: into the corner of the screen, until "4G" is the whole frame ----------
export const paidCues = () => ({ a: scenes().paid, paisa: at("पैसा Internet"), net: at("Internet चलाउन तिरेको"), paid: at("तिरेको हो,"), corner: at("मोबाइलको कुनामा"), kuna: at("कुनामा 4G"), g: at("4G लेखेको"), look: at("हेर्न होइन"), no: at("होइन!", 3), end: scenes().cta });
export const Paid: React.FC = () => {
  const f = useCurrentFrame();
  const c = paidCues();
  // the corner "4G" sits at (848, 402) at scale 1; the camera flies there and stops with it full screen
  const z = ramp(f, c.corner - 2, c.g + 1, ease.inOut);
  const S = Math.pow(14.4, z), ax = 770, ay = 401;
  const tx = lerp(ax, 448, z), ty = lerp(ay, 760, z);
  const shake = useShake([c.g + 1, c.no], 22, 12);
  const load = f * 11;
  const slam = f >= c.no;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake.x}px,${shake.y}px)`, background: "#060c1c" }}>
      <Stage y={44} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${ax}px ${ay}px`, transform: `translate(${tx - ax}px, ${ty - ay}px) scale(${S})` }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={166} y={330} width={748} height={1290} rx={92} fill="#05080f" stroke="#4a5876" strokeWidth={7} /><rect x={182} y={346} width={716} height={1258} rx={78} fill="#0f2348" />
          <text x={232} y={416} fontFamily={F.en} fontWeight={800} fontSize={38} fill="#fff">7:42</text>
          {[14, 21, 28, 36].map((h, i) => <rect key={h} x={690 + i * 13} y={416 - h} width={9} height={h} rx={2} fill={L.green} />)}
          <text x={748} y={416} fontFamily={F.en} fontWeight={800} fontSize={42} fill="#fff" data-k="4g">4G</text>
          <g transform="translate(838 387)"><rect x={-20} y={0} width={44} height={26} rx={6} fill="none" stroke="#fff" strokeWidth={3.4} /><rect x={-15} y={5} width={26} height={16} rx={3} fill="#fff" /></g>
          {/* the browser that never opens */}
          <rect x={222} y={470} width={636} height={86} rx={43} fill="rgba(255,255,255,.12)" /><text x={266} y={528} fontFamily={F.en} fontWeight={700} fontSize={38} fill="#C9D3E6">INTERNET</text>
          <g transform="translate(540 920)"><circle r={128} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth={30} /><circle r={128} fill="none" stroke={L.cyan} strokeWidth={30} strokeLinecap="round" strokeDasharray="210 700" transform={`rotate(${load})`} /></g>
          {/* paid: the money goes in */}
          {[0, 1, 2].map((i) => { const a = c.paisa - 2 + i * 9, p = ramp(f, a, a + 20, ease.inOut); return p > 0 && p < 1 ? <g key={i} transform={`translate(${lerp(-150, 540, p)} ${lerp(1460 - i * 80, 920, p) - 210 * Math.sin(p * Math.PI)}) rotate(${-24 + 50 * p}) scale(${1.05 - 0.75 * p})`}><rect x={-140} y={-72} width={280} height={144} rx={12} fill={["#2f8f63", "#b5563f", "#3b6fb5"][i]} stroke="#fff" strokeWidth={5} /><circle r={42} fill="rgba(255,255,255,.3)" /><text y={22} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={62} fill="#fff">रु.</text></g> : null; })}
          {f >= c.paid - 2 && <g transform={`translate(540 1196) rotate(-6) scale(${sp(f, c.paid - 2, 10, 250)})`}><rect x={-230} y={-72} width={460} height={144} rx={26} fill="#0f2348" stroke={L.green} strokeWidth={10} /><text y={26} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={76} fill={L.green}>पैसा तिरेको ✓</text></g>}
          {z > 0 && z < 1 && <circle cx={ax} cy={ay} r={52} fill="none" stroke={L.yellow} strokeWidth={6} opacity={1 - z} />}
        </svg>
      </div>
      {f < c.corner + 4 && <Pop text={"पैसा INTERNET\nचलाउन तिरेको हो।"} at={c.net - 4} out={c.corner - 6} size={96} style={{ position: "absolute", left: 50, right: 50, top: 1344, WebkitTextStroke: "12px #09172F", paintOrder: "stroke" }} />}
      <Pop text="INTERNET खै?" at={c.g + 9} size={150} color={L.yellow} style={{ position: "absolute", left: 20, right: 20, top: 1100, WebkitTextStroke: "14px #09172F", paintOrder: "stroke", opacity: slam ? 0 : undefined }} />
      {slam && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 1108, textAlign: "center", fontFamily: F.dev, fontWeight: 800, lineHeight: 1.12, transform: `scale(${1.5 - 0.5 * sp(f, c.no, 12, 260)})`, WebkitTextStroke: "14px #09172F", paintOrder: "stroke" }}>
          <div style={{ fontSize: 124, color: "#fff" }}>4G लेखेको</div><div style={{ fontSize: 164, color: L.red }}>हेर्न होइन!</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
