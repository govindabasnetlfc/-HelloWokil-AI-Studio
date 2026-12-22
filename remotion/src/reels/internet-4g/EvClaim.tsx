import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { Crop, Doc, L, Motes, Src, useShake } from "./kit";
import { at, endOf, scenes } from "./timing";
import { Battery, CAP, Chip, ClockG, Curtain, Glow, GridFloor, Phone, Sparks, StatusBar, StopwatchG, StuckPage, T, TowerG, sheet, sp } from "./EvParts";

// S10 "तर नेपाल टेलिकम आफैँ भन्छ, सहरका Tower मा चारदेखि पाँच घण्टासम्म Backup छ। त्यसो भए बत्ती गएको पाँच
// मिनेटमै Data किन चल्न छाड्छ त?" Real: TechPana (मंसिर ४, २०८३), headline, meeting photo and the
// backup paragraph ("कम्पनीको दाबी छ"). The 5-minute half is a customer's experience, labelled as an
// example; no measurement is implied.
export const claimCues = () => ({
  from: scenes().claim,
  telecom: at("नेपाल टेलिकम आफैँ"),
  aafai: at("आफैँ भन्छ"),
  dive: at("सहरका Tower") - 7,
  sahar: at("सहरका Tower"),
  tower: at("Tower मा चारदेखि"),
  char: at("चारदेखि"),
  paanch: at("पाँच घण्टासम्म"),
  ghanta: at("घण्टासम्म Backup"),
  ghantaEnd: endOf("घण्टासम्म Backup") - 14,
  backup: at("Backup छ"),
  split: at("त्यसो भए बत्ती"),
  batti: at("बत्ती गएको पाँच"),
  five: at("पाँच मिनेटमै"),
  minute: at("मिनेटमै Data"),
  data: at("Data किन चल्न"),
  kina: at("किन चल्न"),
  thappa: at("चल्न छाड्छ"),
  ta: at("छाड्छ त") + 8,
  to: scenes().income,
});

const HEAD = CAP("techpana-ntc-battery-headline.png");
const PHOTO = CAP("techpana-ntc-battery-photo.png");
const PARA = CAP("techpana-ntc-battery-battery-backup-para.png");

// Night skyline with towers on backup (illustration under the battery).
const Skyline: React.FC<{ f: number; on: number }> = ({ f, on }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {[0, 1].map((row) => (
      <g key={row} transform={`translate(${-((f - 1650) * (0.25 + row * 0.25))} 0)`}>
        {Array.from({ length: 17 }).map((_, i) => {
          const w = 74 + rand(i * 3.1 + row * 9) * 70;
          const h = 130 + rand(i * 7.7 + row * 5) * (row ? 190 : 290);
          const x = -60 + i * 84;
          const y = 1700 + row * 60 - h;
          return (
            <g key={i}>
              <rect x={x} y={y} width={w} height={520} fill={row ? "#071225" : "#0c1d3c"} />
              <rect x={x + 8} y={y - 14} width={20} height={14} fill={row ? "#071225" : "#0c1d3c"} />
              {row === 0 ? null : <rect x={x + w * 0.3} y={y + 40} width={12} height={16} fill="rgba(255,212,71,.18)" />}
            </g>
          );
        })}
      </g>
    ))}
    <TowerG x={170} y={1640} h={360} base={120} top={26} secs={6} c="#7f98c8" led={L.green} rings={on > 0 ? L.green : undefined} sw={5} />
    <TowerG x={905} y={1650} h={390} base={130} top={28} secs={6} c="#7f98c8" led={L.green} rings={on > 0 ? L.green : undefined} sw={5} />
  </svg>
);

export const Claim: React.FC = () => {
  const f = useCurrentFrame();
  const c = claimCues();
  const sh = useShake([c.split, c.minute + 5], 22, 12);

  // ---- act 1: the article swings in, the camera dives through it into the paragraph
  const headIn = sp(f, c.from - 4, { damping: 16, stiffness: 150 });
  const photoIn = sp(f, c.telecom - 1, { damping: 15, stiffness: 130 });
  const dive = ramp(f, c.dive, c.dive + 13, ease.in);
  const paraIn = ramp(f, c.dive + 3, c.dive + 17, ease.out);
  const drift = (f - c.from) * 0.05;
  const level = interpolate(f, [c.char - 2, c.char + 9, c.paanch, c.ghanta, c.ghantaEnd + 12], [0, 2, 3.2, 4, 5], clamp);
  const batIn = sp(f, c.sahar - 2, { damping: 14, stiffness: 170 });
  const batY = (1 - ramp(f, c.char - 6, c.char + 5, ease.inOut)) * -210;

  // ---- act 2: face-off
  const split = sp(f, c.split - 1, { damping: 15, stiffness: 210, mass: 0.9 });
  const sec = interpolate(f, [c.batti, c.batti + 12, c.minute + 5], [0, 40, 300], clamp);
  const hit = f >= c.minute + 5;
  const dark = f < c.batti ? 0 : [0.9, 0.2, 1, 0.45, 1][Math.min(4, f - c.batti)];
  const fail = ramp(f, c.thappa - 2, c.thappa + 5);
  const flood = ramp(f, c.to - 9, c.to, ease.in);
  const q = sp(f, c.kina, { damping: 9, stiffness: 210 });
  const act2 = f >= c.split - 1;

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #071228 0%, ${L.navy} 48%, #04091a 100%)`, overflow: "hidden" }}>
      {!act2 || split < 0.99 ? (
        <AbsoluteFill>
          <Glow x={540} y={760} r={820} c="rgba(49,133,255,.30)" />
          <GridFloor o={1 - paraIn * 0.6} top={1120} />
          <Motes n={26} color="rgba(169,205,255,.65)" seed={41} />

          {/* headline + photo, 3D swing */}
          <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 42%" }}>
            <AbsoluteFill style={{ transformStyle: "preserve-3d", transform: `translateZ(${dive * 900}px) rotateX(${dive * -10}deg)`, opacity: 1 - ramp(f, c.dive + 6, c.dive + 13) }}>
              <div style={{ position: "absolute", left: 270, top: 905, width: 760, opacity: Math.min(1, photoIn * 1.5), transform: `translateZ(-60px) translateX(${(1 - photoIn) * 700}px) rotateY(${-16 + (1 - photoIn) * -40 + drift * 1.2}deg) rotateZ(2.2deg)` }}>
                <Crop src={PHOTO} srcW={1166} crop={[4, 6, 1156, 646]} w={760} style={{ ...sheet, border: "10px solid #fff" }} />
              </div>
              <div style={{ position: "absolute", left: 50, top: 480, opacity: Math.min(1, headIn * 1.6), transformOrigin: "0% 50%", transform: `translateX(${(1 - headIn) * -420}px) rotateY(${9 + (1 - headIn) * 82 - drift * 1.4}deg) rotateZ(-1.6deg)` }}>
                <Doc src={HEAD} srcW={1290} srcH={582} w={980} h={442} style={sheet} keys={[{ at: 0, r: [0, 0, 1290, 582] }]} marks={[{ at: c.telecom + 2, r: [60, 345, 372, 64], color: "rgba(49,133,255,.38)", dur: 14 }, { at: c.aafai + 6, r: [376, 470, 220, 62], dur: 9 }]} />
              </div>
            </AbsoluteFill>
          </AbsoluteFill>
          <T t="नेपाल टेलिकम" at={c.telecom - 2} y={224} size={104} mode="left" align="left" x={62} out={c.dive + 1} />
          <T t="आफैँ भन्छ:" at={c.aafai - 1} y={336} size={104} color={L.yellow} mode="left" align="left" x={62} out={c.dive + 1} />
          <Src at={c.telecom + 12} style={{ position: "absolute", left: 62, top: 1450, fontSize: 32, opacity: ramp(f, c.telecom + 12, c.telecom + 20) * (1 - dive) }}>स्रोत: TechPana, मंसिर ४, २०८३</Src>

          {/* the paragraph */}
          {paraIn > 0 ? (
            <>
              <Skyline f={f} on={ramp(f, c.ghanta, c.ghanta + 6)} />
              <T t="सहरका Tower मा" at={c.sahar} y={226} size={96} mode="rise" align="left" x={62} />
              <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 30%" }}>
                <div style={{ position: "absolute", left: 50, top: 356, opacity: paraIn, transform: `translateZ(${(1 - paraIn) * -1500}px) rotateY(${interpolate(f, [c.dive, c.split], [-9, 5], clamp)}deg) rotateX(4deg)` }}>
                  <Doc
                    src={PARA}
                    srcW={1198}
                    srcH={394}
                    w={980}
                    h={306}
                    style={sheet}
                    keys={[
                      { at: c.dive, r: [0, 10, 1198, 374] },
                      { at: c.tower - 4, r: [-6, 158, 740, 226], dur: 18 },
                    ]}
                    marks={[
                      { at: c.char, r: [148, 238, 338, 64], dur: c.ghantaEnd + 14 - c.char, color: "rgba(255,212,71,.72)" },
                      { at: c.backup + 3, r: [438, 311, 208, 60], ring: true, color: L.red },
                    ]}
                  />
                </div>
              </AbsoluteFill>
              <T t="४–५" at={c.char} y={690} x={60} w={440} size={268} color={L.green} glow="rgba(55,233,176,.45)" align="right" />
              <T t="घण्टा" at={c.ghanta} y={712} x={530} w={500} size={218} align="left" mode="right" />
              <AbsoluteFill style={{ opacity: Math.min(1, batIn * 1.5), transform: `translateY(${(1 - batIn) * 500 + batY}px) scale(${1 + 0.02 * Math.sin(f / 6)})`, transformOrigin: "50% 57%" }}>
                <Battery x={110} y={1010} w={820} h={230} level={level} labels={["१", "२", "३", "४", "५"]} softLast />
              </AbsoluteFill>
              <T t="BACKUP" at={c.backup} y={1262} x={60} w={960} size={92} color="#fff" mode="rise" style={{ letterSpacing: 14 }} />
              <Chip t="कम्पनीको दाबी" at={c.backup + 3} y={1376} size={50} />
              <Src at={c.dive + 14} style={{ position: "absolute", left: 60, right: 60, textAlign: "center", top: 1484, fontSize: 32, color: "#dfe8f8", textShadow: "0 2px 10px rgba(0,0,0,.9)" }}>स्रोत: TechPana, मंसिर ४, २०८३</Src>
            </>
          ) : null}
        </AbsoluteFill>
      ) : null}

      {/* ---------------- face-off ---------------- */}
      {act2 ? (
        <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px)` }}>
          {/* left: the claim */}
          <div style={{ position: "absolute", left: 0, top: 0, width: 545, height: 1920, overflow: "hidden", transform: `translateX(${(1 - split) * -600}px)`, background: "linear-gradient(180deg, #0a2c3c 0%, #0b3a45 45%, #071a2a 100%)" }}>
            <Glow x={270} y={560} r={430} c="rgba(55,233,176,.42)" />
            <svg width={545} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ClockG x={272} y={560} r={186} time={interpolate(f, [c.split, c.to], [0.02, 4.5], clamp)} from={0} sector="rgba(55,233,176,.75)" rim="#37e9b0" />
              <TowerG x={272} y={1500} h={330} base={150} top={30} secs={6} c="#b9f5e0" led={L.green} rings={L.green} sw={6} />
              <rect x={0} y={1500} width={545} height={420} fill="#06141f" />
            </svg>
            <T t="४–५ घण्टा" at={c.split + 3} x={0} w={545} y={778} size={112} color={L.green} glow="rgba(55,233,176,.35)" />
            <T t="Backup" at={c.split + 7} x={0} w={545} y={900} size={86} />
          </div>
          {/* right: the experience */}
          <div style={{ position: "absolute", left: 535, top: 0, width: 545, height: 1920, overflow: "hidden", transform: `translateX(${(1 - split) * 600}px)`, background: "linear-gradient(180deg, #4a1222 0%, #2c0c1c 48%, #12060f 100%)" }}>
            <AbsoluteFill style={{ background: "linear-gradient(180deg, #ffdf9a 0%, #f2ab4c 45%, #a8602a 100%)", opacity: 1 - dark }} />
            <Glow x={270} y={560} r={430} c={hit ? "rgba(255,65,77,.6)" : "rgba(255,65,77,.3)"} o={hit ? 0.75 + 0.25 * Math.sin(f / 2.4) : 1} />
            <svg width={545} height={1920} style={{ position: "absolute", inset: 0 }}>
              <StopwatchG x={272} y={570} r={176} sec={sec} rot={hit ? Math.sin(f * 1.9) * 5 * Math.exp(-(f - c.minute - 5) / 14) : Math.sin(f / 3) * 1.4} />
            </svg>
            <T t="५ मिनेटमै" at={c.five} x={0} w={545} y={778} size={112} color="#ff8d94" glow="rgba(255,65,77,.4)" />
            <T t="Data ठप्प?" at={c.data} x={0} w={545} y={896} size={96} />
            <div style={{ position: "absolute", left: 134, top: 1062, transform: `rotate(${3 + Math.sin(f / 9) * 1.2}deg) scale(${0.94 + 0.06 * split})` }}>
              <Phone w={278} h={440} glow="rgba(255,65,77,.45)" style={{ position: "relative" }}>
                <StatusBar w={258} bars={hit ? 1 : 4} />
                <StuckPage w={258} h={390} load={interpolate(f, [c.split, c.batti, c.minute + 6], [0.1, 0.5, 0.56], clamp)} fail={fail} />
              </Phone>
            </div>
          </div>
          {/* seam */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path d={`M540 0 L${548} 260 L530 420 L552 700 L528 960 L550 1230 L532 1480 L544 1920`} fill="none" stroke="#fff" strokeWidth={7} strokeLinejoin="round" opacity={Math.min(1, split) * (0.75 + 0.25 * Math.sin(f * 1.3))} style={{ filter: "drop-shadow(0 0 14px rgba(169,205,255,.95))" }} />
          </svg>
          <Chip t="कम्पनीको दाबी" at={c.split + 5} x={0} w={540} y={246} size={42} tone="mint" />
          <Chip t="भोगाइको उदाहरण" at={c.split + 8} x={540} w={540} y={246} size={42} tone="red" />
          <Sparks at={c.split + 3} x={540} y={760} c="#a9cdff" v={30} seed={5} n={30} />
          <Sparks at={c.minute + 5} x={812} y={570} c={L.red} v={22} seed={9} />
          {/* किन? */}
          {f >= c.kina ? (
            <div style={{ position: "absolute", left: 540 - 190, top: 1040, width: 380, height: 190, borderRadius: 40, background: L.yellow, color: L.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 158, lineHeight: 1, transform: `rotate(-6deg) scale(${q * (1 + 0.03 * Math.sin(f / 2.5))})`, boxShadow: "0 30px 80px -20px rgba(0,0,0,.8), 0 0 90px -10px rgba(255,212,71,.7)" }}>
              {/* gone before the yellow iris opens out of this card */}
              <span style={{ transform: "translateY(6px)", opacity: 1 - ramp(f, c.to - 9, c.to - 6) }}>किन?</span>
            </div>
          ) : null}
          <Chip t="Tower चले पनि Network मा भीड हुन सक्छ" at={c.kina + 3} y={1498} size={40} tone="dark" />
        </AbsoluteFill>
      ) : null}
      {/* flash on the smash cut; yellow flood into the quiz */}
      <Curtain o={interpolate(f, [c.split - 1, c.split + 1, c.split + 7], [0, 0.75, 0], clamp)} c="#eaf4ff" />
      {flood > 0 ? <div style={{ position: "absolute", left: 540 - 1250 * flood, top: 1135 - 1250 * flood, width: 2500 * flood, height: 2500 * flood, borderRadius: "50%", background: L.yellow }} /> : null}
    </AbsoluteFill>
  );
};
