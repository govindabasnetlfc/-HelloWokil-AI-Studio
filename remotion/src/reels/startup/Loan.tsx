import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { wordAt } from "./Agri";
import { Doc, L, Pop, Src, dev } from "./kit";
import { Browser, Kinetic, Stage } from "./Props";
import { endOf, scenes } from "./timing";

// 06 the government's startup loan: no land as collateral; last year 10,244 applications and 922 borrowers
// (The Kathmandu Post, Kantipur); this year 13,142 applications (Gorkhapatra). One dot = one application.
const N = 10244, OK = 922, COLS = 132, P = 7.42; // dots, borrowers, dots in a row, pitch px
const GX = (1080 - COLS * P) / 2, GY = 806;

// n dots, row by row, filled with an SVG pattern (exact count, last row partial).
const Dots: React.FC<{ n: number; cols: number; fill: string; o?: number; glow?: boolean }> = ({ n, cols, fill, o = 1, glow }) => {
  const full = Math.floor(n / cols), rest = n - full * cols;
  return (
    <g opacity={o} style={glow ? { filter: "drop-shadow(0 0 7px rgba(255,212,71,.85))" } : undefined}>
      <rect width={cols * P} height={full * P} fill={fill} />
      {rest > 0 && <rect y={full * P} width={rest * P} height={P} fill={fill} />}
    </g>
  );
};

// House on its plot, with the lender's lock on it.
const HouseLand: React.FC<{ f: number; lock: number; off: number }> = ({ f, lock, off }) => {
  const l = ramp(f, lock, lock + 7, ease.snap), g = ramp(f, off, off + 9), fall = ramp(f, off + 2, off + 20, ease.in);
  return (
    <g>
      <path d="M -430 150 L -60 20 L 430 120 L 40 290 Z" fill="#3b7d4d" stroke="#9fe0ae" strokeWidth={5} strokeLinejoin="round" />
      <path d="M -430 150 L 40 290 V 330 L -430 190 Z" fill="#6b4630" /><path d="M 40 290 L 430 120 V 160 L 40 330 Z" fill="#54361f" />
      <path d="M -300 146 L 60 254 M -180 104 L 190 206 M -50 60 L 320 150" stroke="#2f6640" strokeWidth={6} opacity={0.7} />
      {[[-430, 150], [430, 120], [40, 290], [-60, 20]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} V ${y - 46}`} stroke="#ffd447" strokeWidth={10} strokeLinecap="round" />)}
      <g transform="translate(-10 100)">
        <path d="M -150 20 V -140 L 60 -110 V 74 Z" fill="#f2e6cf" /><path d="M 60 74 V -110 L 180 -150 V 20 Z" fill="#d8c7a6" />
        <path d="M -176 -130 L -40 -262 L 84 -100 L 60 -92 Z" fill="#c43b34" /><path d="M -40 -262 L 96 -292 L 206 -146 L 84 -100 Z" fill="#9d2a28" />
        <path d="M -120 -92 L -66 -84 V -22 L -120 -32 Z M -40 -80 L 14 -72 V -8 L -40 -18 Z" fill="#5f86ad" stroke="#7b5a3a" strokeWidth={6} />
        <path d="M 96 40 V -70 L 146 -88 V 28 Z" fill="#7b4a2a" /><circle cx={134} cy={-22} r={5} fill="#ffd447" />
      </g>
      {f >= lock && fall < 1 && (
        <g transform={`translate(20 ${40 + fall * 620}) rotate(${fall * 38}) scale(${(1.7 - 0.7 * l) * 1.15})`} opacity={Math.min(1, l * 2) * (1 - ramp(f, off + 10, off + 20))}>
          <path d={`M -62 -20 V -74 C -62 -156 62 -156 62 -74 V ${-20 - 34 * g}`} fill="none" stroke="#e6ecf6" strokeWidth={26} strokeLinecap="round" transform={`rotate(${-28 * g} -62 -20)`} />
          <rect x={-104} y={-26} width={208} height={168} rx={28} fill="#e3182c" stroke="#ff8b94" strokeWidth={5} />
          <text textAnchor="middle" y={88} fontFamily="Mukta" fontWeight={800} fontSize={84} fill="#fff">धितो</text>
        </g>
      )}
    </g>
  );
};

export const Loan: React.FC = () => {
  const f = useCurrentFrame();
  const s = scenes(), a = s.loan;
  const ghar = wordAt("घरजग्गा", a), dhi = wordAt("धितो", a), nac = wordAt("नचाहिने", a), st = wordAt("Startup", nac), ln = wordAt("Loan", nac);
  const tar = wordAt("तर", ln), gat = wordAt("गत", tar), das = wordAt("१०", tar), haj = wordAt("हजार", das), dsc = wordAt("२४४", tar), ave = wordAt("आवेदन", dsc), n922 = wordAt("९२२", ave), jan = wordAt("जनाले", n922), rin = wordAt("ऋण", n922);
  const yas = wordAt("यसपालि", n922), ter = wordAt("१३", yas), bha = wordAt("हजारभन्दा", yas), bad = wordAt("बढी", yas), av2 = wordAt("आवेदन", yas), par = wordAt("परिसके", yas);
  const out1 = tar - 5, o1 = 1 - ramp(f, out1, out1 + 9, ease.in);
  const n = Math.round(N * interpolate(f, [das - 6, das + 6, haj, dsc + 6, ave + 2], [0, 0.12, 0.45, 0.93, 1], clamp));
  const sel = ramp(f, n922 - 1, n922 + 9), out2 = yas - 6, o2 = 1 - ramp(f, out2, out2 + 10, ease.in);
  const lift = f >= n922 ? Math.exp(-(f - n922) / 7) * Math.cos((f - n922) * 0.28) : 0; // the 922 jump out of the crowd
  const kp = ramp(f, tar - 2, tar + 11, ease.snap), ek = ramp(f, n922 - 9, n922 + 3, ease.snap), gk = ramp(f, yas - 5, yas + 8, ease.snap);
  const pz = ramp(f, st - 2, st + 10, ease.snap);
  const scan = interpolate(f, [jan, rin + 10], [0, 1], clamp);
  return (
    <Stage world="vault">
      {/* A: घरजग्गा धितो चाहिँदैन */}
      {f < tar + 6 && (
        <AbsoluteFill style={{ opacity: o1, transform: `scale(${1 + 0.12 * (1 - o1)})` }}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(540 ${590 + Math.sin(f / 22) * 8}) scale(${0.92 + 0.08 * ramp(f, a - 6, a + 14)})`}><ellipse cy={330} rx={430} ry={46} fill="#000" opacity={0.35} /><HouseLand f={f} lock={dhi - 2} off={nac + 1} /></g>
          </svg>
          <Kinetic size={112} style={{ top: 958 }} words={[{ t: "घरजग्गा", at: ghar }, { t: "धितो", at: dhi }]} />
          <Kinetic size={150} style={{ top: 1080 }} words={[{ t: "चाहिँदैन", at: nac, c: L.green }]} />
          {f >= st - 2 && (
            <div style={{ position: "absolute", left: 60, right: 60, top: 1286, height: 246, borderRadius: 36, background: "linear-gradient(135deg,#fffdf8,#e9effb)", boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)", opacity: Math.min(1, pz * 1.6), transform: `translateY(${(1 - pz) * 190}px)`, textAlign: "center", paddingTop: 18 }}>
              <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 92, lineHeight: 1.1, letterSpacing: -2, color: L.ink }}>STARTUP <span style={{ color: L.red, opacity: ramp(f, ln, ln + 5) }}>LOAN</span></div>
              <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 40, lineHeight: 1.3, color: "#24365f", opacity: ramp(f, ln + 2, ln + 10) }}>परियोजना धितो · ३% ब्याज · ५–२० लाख</div>
              <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 25, lineHeight: 1.3, color: "#5b6a88", opacity: ramp(f, ln + 4, ln + 12) }}>स्रोत: गोरखापत्र, ९ पुस २०८३</div>
            </div>
          )}
        </AbsoluteFill>
      )}
      {/* B: the evidence on top, the applications as dots below */}
      {f >= tar - 2 && f < yas + 6 && (
        <AbsoluteFill style={{ opacity: o2, transform: `translateY(${(1 - o2) * -120}px)` }}>
          <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, kp * 1.6) * (1 - 0.55 * ek), transform: `translateY(${(1 - kp) * -420 - 16 * ek}px) scale(${1 - 0.05 * ek})`, transformOrigin: "540px 450px" }}>
            <Browser url="kathmandupost.com" w={960} h={344} style={{ left: 60, top: 256 }}>
              <Doc src="startup/cap/tkp.jpg" srcW={1075} srcH={7500} w={960} h={344} keys={[{ at: 0, r: [0, 384, 960, 322] }, { at: gat, r: [18, 386, 893, 320], dur: 60 }]} marks={[{ at: das, r: [36, 512, 208, 70], dur: Math.max(12, dsc - das) }]} />
            </Browser>
          </div>
          {f >= n922 - 9 && (
            <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - ek) * 1080}px)` }}>
              <Browser url="ekantipur.com" w={960} h={344} style={{ left: 60, top: 256 }}>
                <Doc src="startup/cap/ekan-922.jpg" srcW={1100} srcH={720} w={960} h={344} keys={[{ at: 0, r: [236, 176, 830, 322] }]} marks={[{ at: n922, r: [562, 258, 188, 78], dur: 12 }, { at: rin - 2, r: [754, 338, 204, 78], dur: 10 }, { at: rin + 6, r: [264, 420, 86, 76], dur: 4 }]} />
              </Browser>
            </div>
          )}
          {/* the crowd of applications: seen from low down while it fills, then it stands up to be compared */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", transformOrigin: `540px ${GY + 78 * P}px`, transform: `perspective(1100px) rotateX(${42 * (1 - ramp(f, n922 - 11, n922 + 3, ease.inOut))}deg) rotateZ(${-5 * (1 - ramp(f, das, n922 + 1, ease.inOut))}deg) scale(${1 + 0.16 * (1 - ramp(f, n922 - 11, n922 + 3, ease.inOut))})` }}>
            <defs>
              {([["b", "#5b9dff"], ["g", "#71809f"], ["y", "#FFD447"]] as const).map(([k, c]) => <pattern key={k} id={`dt-${k}`} width={P} height={P} patternUnits="userSpaceOnUse"><circle cx={P / 2} cy={P / 2} r={2.75} fill={c} /></pattern>)}
            </defs>
            <g transform={`translate(${GX} ${GY})`}>
              <Dots n={n} cols={COLS} fill="url(#dt-b)" o={1 - sel} />
              <Dots n={n} cols={COLS} fill="url(#dt-g)" o={0.42 * sel} />
              {sel > 0 && (
                <g transform={`translate(0 ${-70 * lift}) scale(${1 + 0.42 * lift})`}>
                  <rect x={8} y={12 + 60 * lift} width={31 * P} height={30 * P} rx={10} fill="#000" opacity={0.5 * lift} />
                  <Dots n={OK} cols={31} fill="url(#dt-y)" o={sel} glow />
                  <rect x={-6} y={-6} width={31 * P + 12} height={30 * P + 12} rx={10} fill="none" stroke={L.yellow} strokeWidth={4} opacity={sel} />
                </g>
              )}
              {sel > 0 && scan < 1 && <rect x={-6 + scan * COLS * P} y={-10} width={4} height={78 * P + 20} fill="#fff" opacity={0.3} />}
            </g>
          </svg>
          <div style={{ position: "absolute", left: 60, right: 60, top: 684, display: "flex", alignItems: "baseline", gap: 20, opacity: ramp(f, gat - 2, gat + 6) }}>
            <span style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 52, color: L.text }}>गत वर्ष</span>
            <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 104, lineHeight: 1, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{dev(n.toLocaleString("en-US"))}</span>
            <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: "#9cc2ff", opacity: ramp(f, ave - 1, ave + 6) }}>आवेदन</span>
          </div>
          {f >= n922 && (
            <div style={{ position: "absolute", left: 316, top: 878, width: 700, height: 420, borderRadius: 34, background: "rgba(7,17,39,.86)", border: "2px solid rgba(255,212,71,.5)", opacity: ramp(f, n922, n922 + 6) }}>
              <Pop text={dev(OK)} at={n922} size={218} color={L.yellow} style={{ lineHeight: 1.02, marginTop: 6 }} />
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 70, lineHeight: 1.05, color: "#fff", textAlign: "center" }}><span style={{ opacity: ramp(f, jan, jan + 5) }}>जनाले </span><span style={{ opacity: ramp(f, rin, rin + 5) }}>ऋण पाए</span></div>
              <div style={{ margin: "14px auto 0", width: 430, borderRadius: 40, background: L.yellow, color: L.ink, fontFamily: F.dev, fontWeight: 800, fontSize: 48, lineHeight: 1.36, textAlign: "center", opacity: ramp(f, jan + 4, jan + 11), transform: `scale(${1.2 - 0.2 * ramp(f, jan + 4, jan + 12, ease.snap)})` }}>करिब ९% ले</div>
            </div>
          )}
          <div style={{ position: "absolute", left: 60, right: 60, top: 1396, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: F.dev, fontWeight: 700, fontSize: 34, color: "#fff", opacity: ramp(f, das + 6, das + 14) }}>
            <span style={{ display: "flex", alignItems: "center", gap: 12 }}><span style={{ width: 16, height: 16, borderRadius: 9, background: "#5b9dff" }} />= एउटा आवेदन</span>
            <span style={{ opacity: ramp(f, n922 + 4, n922 + 12) }}>आवेदन ≠ सिफारिस ≠ ऋण पाउने</span>
          </div>
          <Src at={das + 8} style={{ position: "absolute", left: 60, top: 1456, fontSize: 27 }}>स्रोत: The Kathmandu Post, Nov 2025{f >= n922 ? " · कान्तिपुर, Dec 2026" : ""}</Src>
        </AbsoluteFill>
      )}
      {/* C: this year */}
      {f >= yas - 5 && (
        <AbsoluteFill>
          <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, gk * 1.6), transform: `translateY(${(1 - gk) * 620}px) rotate(${(1 - gk) * 2}deg)` }}>
            <Browser url="gorkhapatraonline.com" w={960} h={740} style={{ left: 60, top: 262 }}>
              <Doc src="startup/cap/gkp.jpg" srcW={1075} srcH={7500} w={960} h={740} keys={[{ at: 0, r: [0, 100, 1075, 828] }, { at: bha - 1, r: [0, 1470, 1075, 828], dur: 14 }]}
                marks={[{ at: ter, r: [838, 412, 98, 128], dur: 5 }, { at: ter + 5, r: [335, 522, 168, 126], dur: 7 }, { at: bad - 3, r: [184, 1776, 549, 94], dur: 13 }]} />
            </Browser>
            <Src at={yas + 6} style={{ position: "absolute", left: 76, top: 1080, fontSize: 28 }}>गोरखापत्र · ९ पुस २०८३</Src>
          </div>
          <Kinetic size={92} style={{ top: 1136 }} words={[{ t: "यसपालि", at: yas }]} />
          <Kinetic size={138} style={{ top: 1240 }} words={[{ t: "१३", at: ter, c: L.yellow, s: 176 }, { t: "हजारभन्दा", at: bha, c: L.yellow }]} />
          <Kinetic size={104} style={{ top: 1416 }} words={[{ t: "बढी", at: bad }, { t: "आवेदन", at: av2 }]} />
          {f >= par && <div style={{ position: "absolute", left: 200, right: 200, top: 1546, height: 8, borderRadius: 6, background: L.yellow, transform: `scaleX(${ramp(f, par, endOf("परिसके"))})` }} />}
        </AbsoluteFill>
      )}
    </Stage>
  );
};
