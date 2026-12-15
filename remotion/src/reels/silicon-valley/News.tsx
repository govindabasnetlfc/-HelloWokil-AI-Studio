import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, ease, ramp } from "../traffic-jam/theme";
import nepal from "../women-safety/nepal-outline.json";
import { A, CAP } from "./assets";
import { Card, Chip, Crop, DataLines, MediaAt, Tag, TechBg, V, has, usePop } from "./kit";
import { at, scenes } from "./timing";

// S02 "नेपालमा अब साढे तीन खर्ब रुपैयाँसम्मको विदेशी लगानीमा AI Data Center बनाउने प्रस्ताव आएको छ।"
// The real Bizmandu report (२०८३ मंसिर २५) and Khabarhub's line, a US$ 2.5 billion counter that
// turns into "करिब साढे तीन खर्ब रुपैयाँ", and a "प्रस्तावित" stamp with Bizmandu's own correction:
// only an LOA, no MoU yet. Nothing here says the money has arrived.
export const newsCues = () => {
  const s = scenes();
  return {
    from: s.news,
    to: s.support,
    nepal: at("नेपालमा अब"),
    sadhe: at("साढे"),
    kharba: at("खर्ब"),
    foreign: at("विदेशी लगानीमा"),
    ai: at("AI Data"),
    banaune: at("बनाउने प्रस्ताव"),
    prastav: at("प्रस्ताव"),
  };
};

const HEAD = CAP.bizHead; // 1170 × 1560: headline 0–480, byline and date 540–720, photo 800–1560
const KH = CAP.news2Body; // 1170 × 1304: "$2.5 billion proposed for green data centre" at the top

export const News: React.FC = () => {
  const f = useCurrentFrame();
  const c = newsCues();
  const inP = usePop(c.from + 2, true);
  const shrink = ramp(f, c.sadhe - 4, c.sadhe + 12, ease.inOut);
  const photoOut = ramp(f, c.sadhe - 6, c.sadhe + 6);
  const cnt = ramp(f, c.sadhe, c.kharba + 2, ease.out);
  const usd = (2.5 * cnt).toFixed(1);
  const npr = ramp(f, c.kharba, c.kharba + 10, ease.snap);
  const stamp = ramp(f, c.prastav, c.prastav + 8, ease.snap);
  const out = ramp(f, c.to - 8, c.to);
  return (
    <AbsoluteFill style={{ opacity: 1 - out * 0.0 }}>
      <TechBg glow={0.8} />
      <DataLines speed={0.8} opacity={0.35} seed={3} />

      {/* the real report: headline + date, then its photo (until the counter takes over) */}
      <div
        style={{
          position: "absolute", left: 90, top: 250,
          transform: `perspective(1400px) rotateX(${(1 - inP) * 24}deg) translateY(${(1 - inP) * 160 - shrink * 10}px) scale(${1 - shrink * 0.08})`,
          transformOrigin: "50% 0%", opacity: Math.min(1, inP * 1.4),
        }}
      >
        <Card light style={{ padding: 0, overflow: "hidden", width: 900 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 26px 6px" }}>
            <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 26, color: "#b3121c" }}>बिजमाण्डू</span>
            <span style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 24, color: "#4b5875" }}>२०८३ मंसिर २५</span>
          </div>
          <div style={{ padding: "0 26px" }}>
            <Crop src={HEAD} srcW={1170} crop={[0, 0, 1170, 500]} w={848} />
          </div>
          <div style={{ height: 461 * (1 - photoOut), overflow: "hidden", opacity: 1 - photoOut }}>
            <Crop src={HEAD} srcW={1170} crop={[0, 800, 1170, 600]} w={900} />
          </div>
        </Card>
      </div>

      {/* second source: Khabarhub */}
      <div style={{ position: "absolute", left: 120, top: 790 - 461 * photoOut + 461, opacity: ramp(f, c.nepal + 18, c.nepal + 28) * (1 - stamp * 0.0), transform: `rotate(-1.5deg) translateY(${(1 - ramp(f, c.nepal + 18, c.nepal + 30, ease.out)) * 40}px)` }}>
        {shrink > 0.5 ? (
          <Card light style={{ padding: "10px 22px 12px", width: 840 }}>
            <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 20, color: "#123b73", letterSpacing: 0.4 }}>KHABARHUB · 10 DEC 2026</div>
            <Crop src={KH} srcW={1170} crop={[0, 20, 1170, 120]} w={796} />
          </Card>
        ) : null}
      </div>

      {/* counter: US$ 2.5 BILLION ↓ करिब साढे तीन खर्ब रुपैयाँ */}
      {f >= c.sadhe - 2 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 990, textAlign: "center", opacity: ramp(f, c.sadhe - 2, c.sadhe + 4) }}>
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 118, color: "#eafcff", letterSpacing: -3, lineHeight: 1, textShadow: `0 0 40px rgba(52,214,255,.7)` }}>
            US$ {f >= c.kharba - 2 ? "2–2.5" : usd} <span style={{ color: V.cyan }}>BILLION</span>
          </div>
          <div style={{ height: 70, display: "flex", justifyContent: "center", alignItems: "center", opacity: npr }}>
            <svg width={40} height={60} viewBox="0 0 40 60">
              <path d={`M 20 4 L 20 ${4 + 46 * npr}`} stroke={V.amber} strokeWidth={6} strokeLinecap="round" />
              <path d="M 6 38 L 20 54 L 34 38" fill="none" stroke={V.amber} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={npr} />
            </svg>
          </div>
          <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 84, color: V.amber, lineHeight: 1.05, opacity: npr, transform: `scale(${interpolate(npr, [0, 1], [1.3, 1])})`, textShadow: "0 0 30px rgba(255,150,60,.45)" }}>
            करिब साढे तीन खर्ब रुपैयाँसम्म
          </div>
          <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 26, color: "#C9D3E6", opacity: npr, marginTop: 4 }}>प्रस्तावित रकम: US$ 2.5 अर्ब (बिजमाण्डू, खबरहब) · US$ 2 अर्ब (नेपाल न्युज)</div>
        </div>
      ) : null}

      {/* what it is: foreign investment · AI / green data centre */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1310, display: "flex", justifyContent: "center", gap: 16 }}>
        <Chip at={c.foreign} size={36}>विदेशी लगानी</Chip>
        <Chip at={c.ai} size={36}>
          <ServerIcon /> AI · GREEN DATA CENTRE
        </Chip>
      </div>

      {/* "प्रस्तावित" stamp + Bizmandu's correction */}
      {stamp > 0 ? (
        <>
          <div style={{ position: "absolute", right: 70, top: 560, transform: `rotate(-8deg) scale(${interpolate(stamp, [0, 1], [1.8, 1])})`, opacity: Math.min(1, stamp * 1.6) }}>
            <div style={{ padding: "6px 30px 14px", border: `6px solid ${V.red}`, borderRadius: 18, color: V.red, fontFamily: F.dev, fontWeight: 800, fontSize: 76, background: "rgba(255,253,248,.88)", boxShadow: "0 14px 40px rgba(0,0,0,.35)" }}>प्रस्तावित</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1400, display: "flex", justifyContent: "center", opacity: ramp(f, c.prastav + 6, c.prastav + 16) }}>
            <div style={{ padding: "10px 26px 14px", borderRadius: 18, background: "rgba(229,56,59,.16)", border: "1.5px solid rgba(229,56,59,.6)", color: "#ffd9d9", fontFamily: F.dev, fontWeight: 700, fontSize: 32 }}>
              LOA मात्र · समझदारी (MoU) भएको छैन
            </div>
          </div>
        </>
      ) : null}
      <Tag at={c.from + 10} top={1490} left={90}>स्रोत: बिजमाण्डू (२०८३ मंसिर २५), खबरहब र नेपाल न्युज (१० डिसेम्बर २०२६)</Tag>
    </AbsoluteFill>
  );
};

const ServerIcon: React.FC = () => (
  <svg width={34} height={34} viewBox="0 0 34 34">
    {[3, 13, 23].map((y) => (
      <g key={y}>
        <rect x={3} y={y} width={28} height={8} rx={2} fill="none" stroke={V.cyanHi} strokeWidth={2.4} />
        <circle cx={9} cy={y + 4} r={1.8} fill={V.greenHi} />
      </g>
    ))}
  </svg>
);

// S03 "बिल्कुल बनाउनुपर्छ। देशमा investment आउँछ, रोजगारी सिर्जना हुन सक्छ, economy grow हुन्छ।"
// Genuine support: a green "बिल्कुल ✓", then Nepal (glowing outline) with a chain of possibilities,
// timed to the words. Potential only: no numbers are invented.
export const supportCues = () => {
  const s = scenes();
  return {
    from: s.support,
    to: s.server,
    bilkul: at("बिल्कुल"),
    banau: at("बनाउनुपर्छ।"),
    desh: at("देशमा"),
    inv: at("investment"),
    job: at("रोजगारी"),
    hun: at("हुन सक्छ,"),
    eco: at("economy"),
    grow: at("grow"),
  };
};

const parse = (d: string): [number, number][] => (d.match(/-?[\d.]+,-?[\d.]+/g) ?? []).map((s) => s.split(",").map(Number) as [number, number]);
const OUT = parse(nepal.path);
const CLAIM = parse(nepal.claim);
const toD = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ") + " Z";
const KTM = nepal.points.kathmandu as [number, number];

const CHAIN: { t: string; key: "inv" | "dc" | "power" | "job" | "eco" }[] = [
  { t: "विदेशी लगानी", key: "inv" },
  { t: "AI Data Center", key: "dc" },
  { t: "विद्युत् उपयोग", key: "power" },
  { t: "रोजगारीको सम्भावना", key: "job" },
  { t: "आर्थिक गतिविधि", key: "eco" },
];

export const Support: React.FC = () => {
  const f = useCurrentFrame();
  const c = supportCues();
  const yes = ramp(f, c.bilkul, c.bilkul + 9, ease.snap);
  const yesUp = ramp(f, c.desh - 10, c.desh + 6, ease.inOut);
  const mapIn = ramp(f, c.desh - 6, c.desh + 18, ease.out);
  const times = { inv: c.inv, dc: c.inv + 12, power: c.job - 8, job: c.job, eco: c.eco };
  const tick = ramp(f, c.banau, c.banau + 12, ease.inOut);
  // the map's outline draws itself; hydropower in the hills sends energy to a data-centre pin
  const draw = ramp(f, c.desh - 6, c.desh + 30, ease.inOut);
  const DC: [number, number] = [KTM[0] - 30, KTM[1] + 40];
  const HY: [number, number] = [760, 270];
  return (
    <AbsoluteFill>
      <TechBg glow={1.1} />
      {has(A.ktmHimalaya) ? (
        <AbsoluteFill style={{ opacity: 0.32 * mapIn }}>
          <MediaAt a={c.from} b={c.to} src={A.ktmHimalaya} grade="tech" zoom={[1.1, 1.18]} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ background: "radial-gradient(80% 50% at 50% 35%, rgba(34,181,115,.12), rgba(0,0,0,0) 70%)" }} />

      {/* "बिल्कुल ✓" */}
      <div style={{ position: "absolute", left: 0, right: 0, top: interpolate(yesUp, [0, 1], [640, 250]), display: "flex", justifyContent: "center", alignItems: "center", gap: 26, transform: `scale(${interpolate(yes, [0, 1], [1.5, 1]) * (1 - 0.42 * yesUp)})`, opacity: Math.min(1, yes * 1.5), transformOrigin: "50% 0%" }}>
        <svg width={150} height={150} viewBox="0 0 150 150">
          <circle cx={75} cy={75} r={66} fill="rgba(34,181,115,.2)" stroke={V.green} strokeWidth={8} />
          <path d="M 42 78 L 66 102 L 110 52" fill="none" stroke={V.greenHi} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={120} strokeDashoffset={120 * (1 - tick)} />
        </svg>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 150, color: "#eafff4", textShadow: "0 0 40px rgba(34,181,115,.6)", lineHeight: 1 }}>बिल्कुल</div>
      </div>
      {f >= c.banau && yesUp < 1 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 72, color: V.greenHi, opacity: ramp(f, c.banau, c.banau + 8) * (1 - yesUp) }}>बनाउनुपर्छ।</div>
      ) : null}

      {/* Nepal, glowing */}
      {mapIn > 0 ? (
        <svg width={1080} height={700} viewBox="-20 -40 1040 640" style={{ position: "absolute", left: 0, top: 390, opacity: mapIn, transform: `perspective(1600px) rotateX(${28 - 6 * mapIn}deg) scale(${0.92 + 0.08 * mapIn})`, transformOrigin: "50% 60%" }}>
          <defs>
            <linearGradient id="sv-np" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="rgba(52,214,255,.22)" />
              <stop offset="1" stopColor="rgba(34,181,115,.12)" />
            </linearGradient>
            <filter id="sv-glow" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          <path d={toD(OUT)} fill="url(#sv-np)" opacity={draw} />
          <path d={toD(CLAIM)} fill="url(#sv-np)" opacity={draw} />
          <path d={toD(OUT)} fill="none" stroke={V.cyan} strokeWidth={8} filter="url(#sv-glow)" opacity={0.7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          <path d={toD(OUT)} fill="none" stroke={V.cyanHi} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          <path d={toD(CLAIM)} fill="none" stroke={V.cyanHi} strokeWidth={3} opacity={draw} />
          {/* hydropower → data centre energy line (possibility) */}
          {f >= times.power ? (
            <g>
              <path d={`M ${HY[0]} ${HY[1]} Q ${(HY[0] + DC[0]) / 2} ${HY[1] - 120} ${DC[0]} ${DC[1]}`} fill="none" stroke={V.yellow} strokeWidth={5} strokeDasharray="14 12" strokeDashoffset={-f * 2.4} opacity={ramp(f, times.power, times.power + 8)} />
              <g transform={`translate(${HY[0]} ${HY[1]})`} opacity={ramp(f, times.power, times.power + 8)}>
                <circle r={26} fill="rgba(255,210,63,.25)" />
                <path d="M 4 -16 L -8 3 L 0 3 L -4 17 L 9 -3 L 1 -3 Z" fill={V.yellow} />
              </g>
            </g>
          ) : null}
          {f >= times.dc ? (
            <g transform={`translate(${DC[0]} ${DC[1]})`} opacity={ramp(f, times.dc, times.dc + 8)}>
              {[0, 1, 2].map((i) => {
                const t = ((f - times.dc) / 30 + i / 3) % 1;
                return <circle key={i} r={14 + t * 70} fill="none" stroke={V.cyan} strokeWidth={3} opacity={(1 - t) * 0.7} />;
              })}
              <rect x={-20} y={-30} width={40} height={52} rx={6} fill={V.ink} stroke={V.cyanHi} strokeWidth={3} />
              {[-20, -6, 8].map((y) => (
                <rect key={y} x={-13} y={y} width={26} height={7} rx={2} fill={V.cyan} opacity={0.5 + 0.5 * Math.sin(f / 4 + y)} />
              ))}
            </g>
          ) : null}
        </svg>
      ) : null}

      {/* the chain of possibilities */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 1010, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", rowGap: 14, columnGap: 10 }}>
        {CHAIN.map((n, i) => {
          const a = times[n.key];
          const p = ramp(f, a, a + 9, ease.snap);
          if (f < a) return null;
          return (
            <React.Fragment key={n.key}>
              {i > 0 ? <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 40, color: V.cyan, opacity: p }}>→</span> : null}
              <span style={{ padding: "10px 24px 14px", borderRadius: 18, background: n.key === "eco" ? "rgba(34,181,115,.22)" : "rgba(52,214,255,.12)", border: `1.5px solid ${n.key === "eco" ? "rgba(127,240,182,.7)" : "rgba(156,239,255,.45)"}`, fontFamily: /^[\x00-\x7F ]+$/.test(n.t) ? F.en : F.dev, fontWeight: 800, fontSize: 38, color: n.key === "eco" ? V.greenHi : "#eafcff", transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`, opacity: p, whiteSpace: "nowrap" }}>
                {n.t}
              </span>
            </React.Fragment>
          );
        })}
      </div>
      <Tag at={c.job + 4} top={1290} left={70}>सम्भावना मात्र · कुनै अनुमानित संख्या होइन</Tag>
      <Tag at={c.desh + 10} top={1340} left={70}>नेपालको नक्सा: प्रतिनिधिमूलक</Tag>
    </AbsoluteFill>
  );
};
