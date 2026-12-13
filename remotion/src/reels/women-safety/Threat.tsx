import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { NewsCard, SRC } from "./News";
import { at } from "./timing";
import { Backdrop } from "./ui";
import { Blackmailer } from "./Blackmailer";

// "पहिलो धम्कीमै action देखियोस्": the law already exists. A real search in the HelloWokil app
// (app.hellowokil.com, demo account, recorded with Playwright on 10 Dec 2026): "धम्की दिएर रकम माग्नु"
// → दफा २५३, मुलुकी अपराध संहिता, २०७४. Shown as an example of the law, not as the charge in any case.
// Then "पुराना केस" (the same dated reports, small) and the attitude line over an anonymous,
// faceless silhouette scrolling those old cases (Blackmailer.tsx).
const APP = (n: string) => staticFile(`reels/women-safety/app/${n}.png`);
const SHOT_W = 390; // CSS px of the capture (1170 px @3x)
const SHOT_H = 844;

// highlight boxes in CSS px of 05-section.png (measured on the page; first line extended to the
// end of "पारी", checked against the screenshot)
const MARK_1: [number, number, number, number][] = [
  [107, 280, 205, 24],
  [66, 312, 125, 24],
];
const MARK_2: [number, number, number, number][] = [[66, 411, 244, 26]];

const Phone: React.FC<{ children: React.ReactNode; scale: number; style?: React.CSSProperties }> = ({ children, scale, style }) => (
  <div
    style={{
      width: SHOT_W * scale + 28,
      height: SHOT_H * scale + 28,
      padding: 14,
      borderRadius: 64,
      background: "linear-gradient(145deg, #2a3350, #0c1222)",
      boxShadow: "0 50px 110px -30px rgba(0,0,0,.85), inset 0 0 0 2px rgba(255,255,255,.12)",
      ...style,
    }}
  >
    <div style={{ position: "relative", width: SHOT_W * scale, height: SHOT_H * scale, borderRadius: 50, overflow: "hidden", background: "#fff" }}>{children}</div>
  </div>
);

export const Threat: React.FC<{ from: number; end: number }> = ({ from, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const natra = at("नत्र");
  const purana = at("पुराना केस");
  const aaja = at("आज blackmail");
  const ujuri = at("“उजुरी");
  const ke = at("के हुन्छ");
  const himmat = at("हिम्मत");

  // app timeline
  const typeA = from + 4;
  const typeStep = 2.5;
  const typed = Math.floor((f - typeA) / typeStep) + 1; // 1..8
  const waitAt = typeA + 8 * typeStep + 1;
  const resultAt = waitAt + 5;
  const tapAt = resultAt + 9;
  const sectionAt = tapAt + 6;
  let shot = "00-laws";
  if (f >= typeA) shot = `01-type-${Math.min(8, Math.max(1, typed))}`;
  if (f >= waitAt) shot = "02-wait-00";
  if (f >= resultAt) shot = "03-result";
  if (f >= sectionAt) shot = "05-section";

  const scale = 1.28; // phone screen 499 × 1080
  const inP = spring({ frame: f - from, fps, config: { damping: 20, stiffness: 120 } });
  // zoom into the section text once it is open
  const zoom = ramp(f, sectionAt + 2, sectionAt + 16, ease.inOut);
  const zS = 1 + 0.35 * zoom;
  const zY = -300 * zoom;
  const phoneAway = ramp(f, purana - 6, purana + 12, ease.inOut);
  const quoteMode = ramp(f, aaja - 6, aaja + 8, ease.inOut);
  const out = interpolate(f, [end - 6, end], [1, 0], clamp);

  const tapP = interpolate(f, [tapAt, tapAt + 12], [0, 1], clamp);
  const hit = { x: 27, y: 326, w: 336, h: 59 };

  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Backdrop glow="rgba(232,185,84,.12)" y={42} />

      {/* label */}
      <div style={{ position: "absolute", left: 70, right: 200, top: 150, fontFamily: F.dev, opacity: ramp(f, from + 4, from + 14) * (1 - phoneAway) }}>
        <div style={{ fontWeight: 800, fontSize: 48, color: "#fff" }}>
          कानुन त छ<span style={{ color: C.goldHi }}>।</span>
        </div>
        <div style={{ fontWeight: 600, fontSize: 26, color: C.text }}>HelloWokil app मा वास्तविक खोज</div>
      </div>

      {/* phone */}
      <div
        style={{
          position: "absolute",
          left: 540 - (SHOT_W * scale + 28) / 2,
          top: 300,
          opacity: Math.min(1, inP * 1.4) * (1 - 0.45 * phoneAway) * (1 - quoteMode),
          transform: `translateY(${(1 - inP) * 120}px) translateX(${-170 * phoneAway}px) scale(${1 - 0.3 * phoneAway})`,
          transformOrigin: "50% 30%",
        }}
      >
        <Phone scale={scale}>
          <div style={{ position: "absolute", inset: 0, transform: `translateY(${zY}px) scale(${zS})`, transformOrigin: "45% 0%" }}>
            <Img src={APP(shot)} style={{ width: "100%", height: "100%" }} />
            {shot === "03-result" && (
              <>
                <div
                  style={{
                    position: "absolute",
                    left: hit.x * scale - 4,
                    top: hit.y * scale - 4,
                    width: hit.w * scale + 8,
                    height: hit.h * scale + 8,
                    borderRadius: 14,
                    border: `4px solid ${C.gold}`,
                    boxShadow: `0 0 0 ${8 * (1 - ramp(f, resultAt, resultAt + 14))}px rgba(232,185,84,.35)`,
                    opacity: ramp(f, resultAt, resultAt + 4),
                  }}
                />
                {f >= tapAt && (
                  <div
                    style={{
                      position: "absolute",
                      left: (hit.x + hit.w * 0.4) * scale - 40 * tapP,
                      top: (hit.y + hit.h / 2) * scale - 40 * tapP,
                      width: 80 * tapP,
                      height: 80 * tapP,
                      borderRadius: "50%",
                      background: "rgba(14,26,51,.25)",
                      opacity: 1 - tapP,
                    }}
                  />
                )}
              </>
            )}
            {shot === "05-section" &&
              [
                [MARK_1, sectionAt + 14],
                [MARK_2, Math.max(sectionAt + 26, natra)],
              ].map(([boxes, a], i) =>
                (boxes as [number, number, number, number][]).map(([x, y, w, h], j) => {
                  const p = ramp(f, (a as number) + j * 6, (a as number) + j * 6 + 9, ease.inOut);
                  return (
                    <div key={`${i}-${j}`} style={{ position: "absolute", left: (x - 2) * scale, top: (y + 1) * scale, width: (w + 4) * scale * p, height: h * scale, background: "rgba(255,214,10,.5)", mixBlendMode: "multiply", borderRadius: 4 }} />
                  );
                }),
              )}
          </div>
        </Phone>
      </div>

      {/* the section, named (big, under the phone) */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 1430, fontFamily: F.dev, opacity: ramp(f, sectionAt, sectionAt + 10) * (1 - phoneAway) }}>
        <div style={{ fontWeight: 800, fontSize: 40, color: "#fff" }}>मुलुकी अपराध संहिता, २०७४ · दफा २५३</div>
        <div style={{ fontWeight: 600, fontSize: 26, color: C.text }}>उदाहरण: डर त्रास देखाएर लाभ लिनु कसुर · स्रोत: नेपाल कानून आयोग</div>
      </div>

      {/* "पुराना केस" — the same dated reports, small, as a pile of files */}
      {f >= purana - 8 && (
        <AbsoluteFill style={{ opacity: 1 - quoteMode }}>
          {[
            { slug: "ratopati-nirmala", src: SRC.ratopatiNirmala, x: 380, y: 300, r: -4, d: 0 },
            { slug: "nagarik-garima", src: SRC.nagarikGarima, x: 410, y: 640, r: 3, d: 5, dark: true },
            { slug: "ratopati-gunaso", src: SRC.ratopatiGunaso, x: 390, y: 980, r: -2, d: 10 },
          ].map((c) => (
            <div key={c.slug} style={{ position: "absolute", left: c.x, top: c.y }}>
              <NewsCard slug={c.slug} src={c.src} at={purana - 6 + c.d} width={620} tilt={c.r} dark={c.dark} />
            </div>
          ))}
        </AbsoluteFill>
      )}

      {/* the attitude (type only, no face, no chat) */}
      {f >= aaja - 6 && (
        <AbsoluteFill style={{ transform: `scale(${interpolate(f, [aaja - 6, end], [1, 1.05], clamp)}) translateY(${interpolate(f, [aaja - 6, end], [10, -10], clamp)}px)`, transformOrigin: "40% 45%" }}>
          <div style={{ position: "absolute", left: 0, top: 790, width: 1080, height: 640, opacity: quoteMode }}>
            <Blackmailer f={f} from={aaja - 6} ke={ke} scroll0={aaja - 6} />
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 280, fontFamily: F.dev, opacity: quoteMode }}>
            <div style={{ fontWeight: 700, fontSize: 40, color: C.text }}>
              आज <span style={{ fontFamily: F.en, fontWeight: 800, color: "#ff8a80" }}>blackmail</span> गर्नेले पनि:
            </div>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 420, fontFamily: F.dev }}>
            <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 130, lineHeight: 0.6, color: "#8f9bb8", opacity: ramp(f, ujuri - 4, ujuri + 4) }}>“</div>
            {[
              ["उजुरी गरे गरोस्,", ujuri],
              ["मलाई के हुन्छ र?", ke - 6],
            ].map(([t, a], i) => {
              const p = ramp(f, a as number, (a as number) + 10);
              return (
                <div key={i} style={{ fontWeight: 800, fontSize: 92, lineHeight: 1.25, color: "#d7dceb", opacity: p, transform: `translateY(${(1 - p) * 14}px)`, filter: `blur(${(1 - p) * 4}px)` }}>
                  {t as string}
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 1450, fontFamily: F.dev, opacity: ramp(f, himmat - 4, himmat + 8) }}>
            <div style={{ height: 4, width: 220, background: C.gold, marginBottom: 30, transformOrigin: "left", transform: `scaleX(${ramp(f, himmat - 4, himmat + 12, ease.inOut)})` }} />
            <div style={{ fontWeight: 800, fontSize: 84, lineHeight: 1.2, color: "#fff" }}>
              भनेर <span style={{ color: C.goldHi }}>हिम्मत</span> पाउँदैन र?
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
