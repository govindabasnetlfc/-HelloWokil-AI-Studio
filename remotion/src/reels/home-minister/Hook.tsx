import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { Flash } from "../traffic-jam/Chrome";
import { clamp, ease, ramp } from "../traffic-jam/theme";
import { Crop, F, Hit, P, PhotoFrame, Q3D, SpokenLine, Underline, hm, useShake } from "./kit";
import { People } from "./Props";
import { at } from "./timing";

// S01 hook (0 – "वीर अस्पतालको"): frame 0 already shows the real Onlinekhabar headline of 27 Mangsir
// 2083 and a large static photo of Home Minister Sudhan Gurung over the real Bir Hospital front.
// Red underlines on "गृहमन्त्रीको निर्देशनमा" and "शौचालयमा थुनियो"; "गजबकै नियम!"; the rule in kinetic
// type with bars dropping on "थुन्ने!"; then Bir Hospital vs Singha Durbar with the question.
export const hookCues = () => ({
  tapai: at("तपाईंले"),
  gajab: at("गजबकै"),
  jasle: at("जसले"),
  jaha: at("जहाँ"),
  kaam: at("काम बिगार्छ"),
  bigarcha: at("बिगार्छ"),
  uslai: at("उसलाई"),
  tyahi: at("त्यहीँ"),
  thunne: at("थुन्ने!"),
  yo: at("यो नियम"),
  niyam: at("नियम सिंहदरबारभित्र"),
  singha: at("सिंहदरबारभित्र"),
  pani: at("पनि लागू"),
  lagu: at("लागू"),
  hunchha: at("हुन्छ कि"),
  ki: at("कि आम"),
  aam: at("आम"),
  manchhe: at("मान्छेसम्म"),
  matrai: at("मात्रै हो"),
  ho: at("हो?"),
  end: at("वीर अस्पतालको"),
});

// Onlinekhabar capture (390 CSS px wide, 3x): the h1 lines measured in the page.
const HEAD = { y: 112, h: 268, x: 12, w: 366 };
const U1 = [{ x: 20, y: 264, w: 291, h: 66 }];
const U2 = [{ x: 20, y: 312, w: 254, h: 66 }];

const Bars: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  if (f < a - 2) return null;
  const p = ramp(f, a - 2, a + 5, ease.in);
  const y = interpolate(p, [0, 1], [-900, 0]);
  return (
    <svg width={1080} height={900} style={{ position: "absolute", left: 0, top: 420, transform: `translateY(${y}px)` }}>
      <defs>
        <linearGradient id="bar" x1="0" x2="1">
          <stop offset="0" stopColor="#1b1f27" />
          <stop offset="0.45" stopColor="#6d7480" />
          <stop offset="1" stopColor="#14171d" />
        </linearGradient>
      </defs>
      <rect x={70} y={10} width={940} height={26} rx={8} fill="url(#bar)" />
      <rect x={70} y={860} width={940} height={26} rx={8} fill="url(#bar)" />
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={95 + i * 110} y={0} width={24} height={900} rx={12} fill="url(#bar)" opacity={0.92} />
      ))}
    </svg>
  );
};

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const c = hookCues();
  const shake = useShake([c.thunne + 2], 16, 12);

  // phase A: headline + photo (0 → jasle); dims behind the rule; gone at "यो नियम"
  const dimB = ramp(f, c.jasle - 4, c.jasle + 8);
  const outA = ramp(f, c.yo - 6, c.yo + 4);
  const intro = ramp(f, 0, 22, ease.out);
  // phase C: split comparison
  const inC = ramp(f, c.yo - 4, c.yo + 10, ease.out);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* ---------- A + B ---------- */}
      {outA < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - outA }}>
          <AbsoluteFill style={{ transform: `scale(${1.08 - 0.05 * ramp(f, 0, c.yo, ease.inOut)})` }}>
            <Img src={hm("photos/bir-2019.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "55% 30%", filter: "brightness(.5) contrast(1.1) saturate(.8) blur(1.5px)" }} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,15,.55) 0%, rgba(4,7,15,.15) 30%, rgba(60,4,8,.55) 62%, rgba(4,7,15,.95) 100%)" }} />

          <AbsoluteFill style={{ opacity: 1 - dimB * 0.82, transform: `scale(${1 - dimB * 0.06})`, filter: dimB > 0 ? `blur(${dimB * 6}px)` : undefined }}>
            {/* photo: static, its frame settles in */}
            <div style={{ position: "absolute", left: 420, top: 140 + (1 - intro) * 30 }}>
              <PhotoFrame src="photos/gurung-commons.png" w={600} h={636} pos="50% 30%" border="rgba(255,253,248,.95)" credit="फोटो: विकिमिडिया कमन्स (CC0)" />
            </div>
            <div style={{ position: "absolute", left: 56, top: 260, width: 340 }}>
              <div style={{ width: 70, height: 8, background: P.red, borderRadius: 4, marginBottom: 18, transform: `scaleX(${intro})`, transformOrigin: "0 0" }} />
              <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 34, color: "rgba(255,255,255,.85)" }}>गृहमन्त्री</div>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 64, lineHeight: 1.05, color: "#fff" }}>सुधन</div>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 64, lineHeight: 1.05, color: "#fff" }}>गुरुङ</div>
            </div>
            {/* the real headline (Onlinekhabar, 27 Mangsir 2083) */}
            <div
              style={{
                position: "absolute",
                left: 70,
                top: 800,
                width: 940,
                padding: "26px 30px 26px",
                borderRadius: 26,
                background: "#fffdf8",
                boxShadow: "0 50px 100px -30px rgba(0,0,0,.9)",
                transform: `translateY(${(1 - intro) * 40}px) rotate(${-0.6 + intro * 0.6}deg)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 6 }}>
                <Crop src="news/onlinekhabar-lede.png" x={18} y={298} w={300} h={40} k={2.1} />
              </div>
              <Crop src="news/onlinekhabar.png" x={HEAD.x} y={HEAD.y} w={HEAD.w} h={HEAD.h} k={2.2}>
                <Underline boxes={U1} at={10} per={14} y={0.8} thick={6} />
                <Underline boxes={U2} at={26} per={14} y={0.8} thick={6} />
              </Crop>
              <div style={{ position: "absolute", right: 26, top: 26, padding: "6px 16px 8px", borderRadius: 10, background: P.red, color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 26 }}>
                आज
              </div>
            </div>
            {/* "गजबकै नियम!" */}
            <div style={{ position: "absolute", left: 40, top: 610, transform: "rotate(-5deg)" }}>
              <Hit text="गजबकै नियम!" at={c.gajab} size={96} color="#fff" style={{ padding: "6px 28px 14px", background: P.red, borderRadius: 18 }} />
            </div>
          </AbsoluteFill>

          {/* B: the rule, word by word; bars drop on "थुन्ने!" */}
          {f >= c.jasle - 2 ? (
            <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px)` }}>
              <Bars at={c.thunne} />
              <div style={{ position: "absolute", left: 60, right: 60, top: 560 }}>
                <SpokenLine
                  words={[
                    ["जसले", c.jasle],
                    ["जहाँ", c.jaha],
                    ["काम", c.kaam],
                    ["बिगार्छ,", c.bigarcha],
                  ]}
                  size={104}
                  hi={{ "बिगार्छ,": P.yellow }}
                />
                <div style={{ height: 40 }} />
                <SpokenLine
                  words={[
                    ["उसलाई", c.uslai],
                    ["त्यहीँ", c.tyahi],
                  ]}
                  size={110}
                />
                <div style={{ display: "flex", justifyContent: "center", marginTop: 10 }}>
                  <Hit text="थुन्ने!" at={c.thunne} size={210} color={P.red} ring />
                </div>
              </div>
              <Flash at={c.thunne + 1} color={P.red} max={0.35} dur={8} />
            </AbsoluteFill>
          ) : null}
        </AbsoluteFill>
      ) : null}

      {/* ---------- C: Bir Hospital → Singha Durbar → ordinary people ---------- */}
      {f >= c.yo - 4 ? (
        <AbsoluteFill style={{ opacity: inC }}>
          {/* C1: Bir Hospital, full frame */}
          <AbsoluteFill style={{ overflow: "hidden" }}>
            <Img src={hm("photos/bir-2026-05.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 40%", filter: "brightness(.72) contrast(1.06) saturate(.9)", transform: `scale(${1.08 + 0.06 * ramp(f, c.yo, c.singha, ease.inOut)})` }} />
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,15,.6) 0%, rgba(4,7,15,0) 30%, rgba(4,7,15,.85) 100%)" }} />
            <div style={{ position: "absolute", left: 50, top: 230, fontFamily: F.dev, fontWeight: 800, fontSize: 76, color: "#fff", textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>वीर अस्पताल</div>
            <div style={{ position: "absolute", left: 52, top: 330, fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,.75)" }}>फोटो: Bijay Chaurasia, विकिमिडिया कमन्स (CC BY-SA 4.0)</div>
          </AbsoluteFill>
          {/* C2: Singha Durbar wipes in on "सिंहदरबारभित्र", full frame; in C3 it moves to the top half */}
          {f >= c.singha - 4 ? (
            <AbsoluteFill
              style={{
                overflow: "hidden",
                clipPath: `inset(0 0 0 ${(1 - ramp(f, c.singha - 4, c.singha + 5, ease.inOut)) * 100}%)`,
              }}
            >
              <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 - 960 * ramp(f, c.ki - 4, c.ki + 8, ease.inOut), overflow: "hidden" }}>
                <Img
                  src={hm("photos/singha-durbar-2008.jpg")}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: 1984 * 1.35 * (1.0 + 0.06 * ramp(f, c.singha, c.end, ease.inOut)),
                    height: 1488 * 1.35 * (1.0 + 0.06 * ramp(f, c.singha, c.end, ease.inOut)),
                    transform: "translate(-63%, -48%)",
                    filter: "brightness(.92) contrast(1.12) saturate(1.05)",
                  }}
                />
                <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,15,.55) 0%, rgba(4,7,15,0) 28%, rgba(4,7,15,0) 60%, rgba(4,7,15,.8) 100%)" }} />
                <div style={{ position: "absolute", left: 50, top: 230, fontFamily: F.dev, fontWeight: 800, fontSize: 92, color: "#fff", textShadow: "0 8px 30px rgba(0,0,0,.65)" }}>सिंहदरबार</div>
                <div style={{ position: "absolute", left: 52, top: 350, fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,.8)" }}>फोटो: Sigismund von Dobschütz, विकिमिडिया कमन्स (पब्लिक डोमेन) · फाइल</div>
              </div>
            </AbsoluteFill>
          ) : null}
          {/* C3: ordinary people on the bottom half */}
          {f >= c.ki - 4 ? (
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 960,
                width: 1080,
                height: 960,
                overflow: "hidden",
                background: "radial-gradient(80% 70% at 50% 70%, #3a2a1c 0%, #0b0d14 80%)",
                transform: `translateY(${(1 - ramp(f, c.ki - 4, c.ki + 8, ease.inOut)) * 960}px)`,
              }}
            >
              <div style={{ position: "absolute", left: 40, right: 40, top: 70 }}>
                <SpokenLine
                  words={[
                    ["कि", c.ki],
                    ["आम", c.aam],
                    ["मान्छेसम्म", c.manchhe],
                    ["मात्रै?", c.matrai],
                  ]}
                  size={92}
                  hi={{ आम: P.yellow, मान्छेसम्म: P.yellow }}
                />
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 230, height: 380 }}>
                <People at={c.aam} />
              </div>
              <div style={{ position: "absolute", right: 46, bottom: 236, fontFamily: F.dev, fontWeight: 600, fontSize: 20, color: "rgba(255,255,255,.6)" }}>चित्रण</div>
            </div>
          ) : null}
          {/* the divider */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 944, height: 32, background: P.red, boxShadow: `0 0 50px ${P.red}`, transform: `scaleX(${ramp(f, c.ki - 2, c.ki + 10, ease.out)})` }} />
          {/* the question (C1–C2), then the question mark */}
          {f < c.ki + 2 ? (
            <div style={{ position: "absolute", left: 40, right: 40, top: 1180, padding: "26px 20px 30px", borderRadius: 30, background: "rgba(6,11,24,.72)", backdropFilter: "blur(18px)", border: "1.5px solid rgba(255,255,255,.16)", opacity: 1 - ramp(f, c.ki - 4, c.ki + 2) }}>
              <SpokenLine
                words={[
                  ["यो", c.yo],
                  ["नियम", c.niyam],
                  ["सिंहदरबारभित्र", c.singha],
                  ["पनि", c.pani],
                  ["लागू", c.lagu],
                  ["हुन्छ?", c.hunchha],
                ]}
                size={80}
                hi={{ सिंहदरबारभित्र: P.yellow }}
              />
            </div>
          ) : null}
          <div style={{ position: "absolute", left: 800, top: 560, opacity: interpolate(f, [c.ki + 4, c.ki + 10], [0, 1], clamp) }}>
            <Q3D at={c.ki + 4} size={230} color={P.red} side="#5c070c" />
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
