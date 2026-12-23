import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, ease, ramp, rand } from "../traffic-jam/theme";
import { Glow, T, sp } from "../internet-4g/EvParts";
import { L, MediaAt, Motes } from "./kit";
import { at, endOf, scenes } from "./timing";

// Owner's change 1: every religion, culture and festival matters; the question is service management.
// Real Nepali festivals, warm colours, light sweeps. No marks, crosses or warnings on any of them.
export const respectCues = () => ({
  in: scenes().respect, dh: at("हरेक धर्म"), sn: at("संस्कृति र"), ch: at("चाडपर्वको आफ्नै"), mh: at("महत्त्व छ"),
  q: at("यहाँ प्रश्न"), kun: at("कुनै चाडपर्वको"), no: at("होइन"), ham: at("हाम्रो बिदा"), sew: at("सरकारी सेवा व्यवस्थापनको"), vy: at("व्यवस्थापनको हो"), end: scenes().world,
});
const H = (n: string) => `holidays/festival-${n}.mp4`;
const CLIPS = [
  { src: H("boudha-stupa-prayer-flags-kathmandu-vertical"), from: 1, pos: "50% 30%" },
  { src: H("newar-chariot-jatra-kathmandu-vertical"), from: 1, pos: "50% 45%" },
  { src: H("kirat-sakela-dance-nepal"), from: 1, pos: "50% 50%" },
  { src: H("mountain-village-drums-nepal-vertical"), from: 3, pos: "50% 50%" },
  { src: H("traditional-drum-duet-nepal"), from: 0.5, pos: "52% 50%" },
  { src: H("traditional-dress-dance-hills-nepal-vertical"), from: 4, pos: "50% 60%" },
  { src: H("newar-jatra-band-kathmandu-vertical"), from: 4, pos: "50% 60%" },
  { src: H("swayambhu-prayer-flags-kathmandu-vertical"), from: 1, pos: "50% 40%" },
  { src: H("buddha-jayanti-procession-kathmandu-vertical"), from: 1, pos: "50% 60%" },
];
const GRID = [0, 6, 5, 2, 3, 7]; // the six that stay on screen
export const Respect: React.FC = () => {
  const f = useCurrentFrame();
  const c = respectCues();
  const cuts = [c.in - 8, c.dh + 8, c.sn + 1, c.ch + 3, c.mh - 8].map(Math.round); // about 0.9 s each
  const wall = c.q - 3; // the pictures gather into one wall …
  const g = ramp(f, wall, wall + 14, ease.inOut);
  const up = ramp(f, c.ham - 5, c.ham + 11, ease.inOut); // … and stay bright above while the desk comes in
  const cellW = 340 - 0 * up, cellH = 470 - 254 * up;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 70% at 50% 30%, #7a3b14 0%, #4a1d1c 45%, #1d1026 100%)", overflow: "hidden" }}>
      <Glow x={540} y={500} r={900} c="rgba(255,190,90,.35)" />
      {f < wall + 15
        ? cuts.map((a, i) => {
            const b = i + 1 < cuts.length ? cuts[i + 1] + 13 : wall + 15;
            if (f < a || f >= b) return null;
            const p = i ? ramp(f, a, a + 13, ease.inOut) : 1;
            return (
              <div key={i} style={{ position: "absolute", inset: 0, WebkitMaskImage: p < 1 ? `linear-gradient(${i % 2 ? 105 : 255}deg, #000 ${p * 130 - 30}%, transparent ${p * 130}%)` : undefined, maskImage: p < 1 ? `linear-gradient(${i % 2 ? 105 : 255}deg, #000 ${p * 130 - 30}%, transparent ${p * 130}%)` : undefined }}>
                <MediaAt a={a} b={b + 1} {...CLIPS[i]} dur={44} zoom={i % 2 ? [1.13, 1.03] : [1.03, 1.12]} grade="warm" />
                {p < 1 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: `${(i % 2 ? p : 1 - p) * 120 - 20}%`, width: 260, background: "linear-gradient(90deg, transparent, rgba(255,214,130,.75), transparent)", filter: "blur(16px)" }} /> : null}
              </div>
            );
          })
        : null}
      {f < wall + 15 ? <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(40,12,10,.35) 0%, rgba(40,12,10,0) 30%, rgba(40,12,10,.1) 52%, rgba(30,8,14,.86) 82%)", opacity: 1 - g }} /> : null}
      {g > 0 ? (
        <div style={{ position: "absolute", inset: 0 }}>
          {GRID.map((k, i) => {
            const s = sp(f, wall + (i % 3) * 2 + Math.floor(i / 3) * 3, { damping: 16, stiffness: 150 });
            const x = 24 + (i % 3) * 346, y = (up > 0 ? 250 - 18 * up : 250) + Math.floor(i / 3) * (cellH + 14);
            return (
              <div key={k} style={{ position: "absolute", left: x, top: y, width: cellW, height: cellH, borderRadius: 34, overflow: "hidden", transform: `scale(${0.5 + 0.5 * s})`, opacity: Math.min(1, s * 1.4), border: "4px solid rgba(255,226,160,.9)", boxShadow: "0 24px 60px -20px rgba(20,4,10,.9), 0 0 40px rgba(255,190,90,.35)" }}>
                <MediaAt a={wall} b={c.end + 9} {...CLIPS[k]} zoom={[1.03, 1.12]} dur={120} grade="warm" />
              </div>
            );
          })}
        </div>
      ) : null}
      <Motes n={34} color="rgba(255,214,130,.85)" seed={8} />
      {/* हरेक संस्कृतिको सम्मान */}
      {f < wall + 6 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1064, opacity: 1 - ramp(f, wall - 2, wall + 5) }}>
          <div>
            <T t="हरेक" at={c.dh} y={0} size={132} color="#fff" mode="rise" />
            <T t="संस्कृतिको" at={c.sn} y={118} size={186} color={L.yellow} />
            <T t="सम्मान" at={c.mh} y={296} size={176} color="#fff" />
          </div>
        </div>
      ) : null}
      <T t="हरेक संस्कृतिको सम्मान" at={wall + 7} out={c.ham - 6} y={1258} size={104} color={L.yellow} mode="rise" />
      {/* सरकारी सेवाको व्यवस्थापन: a calendar and a service desk that must turn together */}
      {up > 0 ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${(1 - up) * 900}px)`, opacity: up }}>
          <div style={{ position: "absolute", left: 50, top: 760, width: 980, height: 740, borderRadius: 48, background: "linear-gradient(180deg, rgba(16,38,75,.96), rgba(9,23,47,.97))", border: "2px solid rgba(169,205,255,.35)", boxShadow: "0 50px 120px -30px rgba(0,0,0,.9)" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <Cog x={540} y={944} r={86} t={f * 1.6} c={L.yellow} />
            <Cog x={672} y={1022} r={56} t={-f * 1.6 * (12 / 8) + 12} c="#7FB2FF" n={8} />
            {/* calendar */}
            <g transform={`translate(218 962) scale(${sp(f, c.ham + 4)})`}>
              <rect x={-104} y={-96} width={208} height={200} rx={26} fill="#fffdf9" />
              <path d="M-104 -46 v-24 a26 26 0 0 1 26 -26 h156 a26 26 0 0 1 26 26 v24 z" fill="#3185FF" />
              {Array.from({ length: 15 }).map((_, i) => <rect key={i} x={-84 + (i % 5) * 35} y={-28 + Math.floor(i / 5) * 40} width={26} height={28} rx={7} fill={i % 5 > 2 ? "#7FB2FF" : "#d6deee"} />)}
              <path d="M-52 -112 v34 M52 -112 v34" stroke="#c9d6ee" strokeWidth={13} strokeLinecap="round" />
            </g>
            {/* service desk */}
            <g transform={`translate(868 962) scale(${sp(f, c.sew)})`}>
              <rect x={-112} y={-100} width={224} height={130} rx={20} fill="#dce8ff" />
              <path d="M-112 -58 V-80 a20 20 0 0 1 20 -20 H92 a20 20 0 0 1 20 20 V-58 Z" fill="#37E9B0" />
              <circle cx={0} cy={-18} r={21} fill="#b77b55" /><path d="M-40 34 a40 34 0 0 1 80 0 z" fill="#2f62c4" /><path d="M-22 -24 a22 22 0 0 1 44 0 q-22 -12 -44 0" fill="#1c1a1f" />
              <rect x={-128} y={30} width={256} height={26} rx={9} fill="#fff" /><rect x={-114} y={56} width={228} height={52} rx={8} fill="#b9cbe9" />
            </g>
          </svg>
          <T t="बिदा" at={c.ham + 4} x={98} w={240} y={1084} size={56} mode="rise" color="#cfe0ff" />
          <T t="सेवा" at={c.sew} x={748} w={240} y={1084} size={56} mode="rise" color="#cfe0ff" />
          <T t="सरकारी सेवाको" at={c.sew} y={1180} size={122} color="#fff" mode="rise" />
          <T t="व्यवस्थापन" at={c.vy} y={1308} size={168} color={L.yellow} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
export const Cog: React.FC<{ x: number; y: number; r: number; t: number; c: string; n?: number }> = ({ x, y, r, t, c, n = 12 }) => (
  <g transform={`translate(${x} ${y}) rotate(${t})`}>
    {Array.from({ length: n }).map((_, i) => <rect key={i} x={-r * 0.13} y={-r * 1.2} width={r * 0.26} height={r * 0.34} rx={r * 0.05} fill={c} transform={`rotate(${(i * 360) / n})`} />)}
    <circle r={r * 0.96} fill={c} /><circle r={r * 0.62} fill="rgba(9,23,47,.28)" /><circle r={r * 0.3} fill="#0f2348" />
  </g>
);
void F; void rand; void endOf;
