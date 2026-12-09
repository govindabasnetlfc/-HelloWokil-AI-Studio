import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import cap from "../../../public/reels/traffic-jam/app/capture.json";
import { Chip } from "./Type";
import { C, F, clamp, ease, ramp } from "./theme";

// Real HelloWokil app (app.hellowokil.com, demo account, captured 9 Dec 2026 at 390x844 @3x):
// कानून → ऐन → "सवारी तथा यातायात व्यवस्था ऐन, २०४९" → यस ऐनभित्र "१२१" → Enter → scroll to दफा १२१
// (परिच्छेद ७ आवागमन नियन्त्रण). Every screen is a real screenshot of that session in order; the
// marker boxes are the phrases' real on-screen line rectangles measured in the page.
const IMG = (f: string) => staticFile(`reels/traffic-jam/app/${f}`);

type Rect = { x: number; y: number; w: number; h: number };
const last = cap.steps[cap.steps.length - 1] as unknown as { marks: Record<string, Rect[]> };
const MARK1 = last.marks["मूल सडकको आवागमनमा प्रतिकूल असर नपर्ने गरी"];
const MARK2 = last.marks["पार्किङ्गस्थल तथा बस बिसौनीहरू निर्धारण गर्नु पर्छ"];
const stepRect = (file: string, key: string): Rect | null => {
  const s = (cap.steps as unknown as Record<string, unknown>[]).find((x) => x.file === file);
  return (s?.[key] as Rect) ?? null;
};
const SEARCH = stepRect("01-acts-tab.png", "box") ?? { x: 22, y: 240, w: 346, h: 52 };
const ACT_HIT = stepRect("03-suggest.png", "hit") ?? { x: 30, y: 370, w: 330, h: 50 };
const IN_ACT = stepRect("04-act-top.png", "box") ?? { x: 46, y: 174, w: 321, h: 42 };
const SEC_HIT = stepRect("06-sec-suggest.png", "hit") ?? { x: 19, y: 224, w: 352, h: 45 };

export type AppCues = { typeStart: number; typeEnd: number; dafa: number; flow?: number; mark1: number; mark1End: number; mark2: number; mark2End: number; end: number };

// Phone screen: 390 css px wide → PHONE_W on screen.
const PHONE_W = 600;
const S = PHONE_W / 390;
const PHONE_H = 844 * S;

export const AppScene: React.FC<{ cues: AppCues }> = ({ cues }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = cues;
  // timeline of real screens
  const typeFiles = ["02-type-1.png", "02-type-2.png", "02-type-3.png", "02-type-4.png", "02-type-5.png", "02-type-6.png", "02-type-7.png"];
  const tSuggest = c.typeEnd - 4;
  // screen flow after the Act opens; `flow` < 1 plays the same real screens a little faster
  const k0 = c.flow ?? 1;
  const d = (n: number) => c.dafa + Math.round(n * k0);
  const tTapAct = d(-6);
  const tActTop = d(-2);
  const tTapIn = d(3);
  const tSec = [d(7), d(12), d(17)];
  const tSecSuggest = d(21);
  const tEnter = d(27);
  const tScroll = d(42);
  const tSection = d(58);
  let file = "01-acts-tab.png";
  if (f >= c.typeStart) {
    const k = Math.min(typeFiles.length - 1, Math.floor(interpolate(f, [c.typeStart, tSuggest], [0, typeFiles.length], clamp)));
    file = typeFiles[k];
  }
  if (f >= tSuggest) file = "03-suggest.png";
  if (f >= tActTop) file = "04-act-top.png";
  if (f >= tSec[0]) file = "05-sec-1.png";
  if (f >= tSec[1]) file = "05-sec-2.png";
  if (f >= tSec[2]) file = "05-sec-3.png";
  if (f >= tSecSuggest) file = "06-sec-suggest.png";
  if (f >= tEnter) file = `06-enter-${Math.min(6, 1 + Math.floor((f - tEnter) / (2.5 * k0)))}.png`;
  if (f >= tScroll) file = `07-scroll-${String(Math.min(6, 1 + Math.floor((f - tScroll) / (2.6 * k0)))).padStart(2, "0")}.png`;
  if (f >= tSection) file = "08-section.png";

  // phone entrance + camera keyframes: whole phone → closer on the search area while typing →
  // back out for the jump and scroll → close on the paragraph for the markers
  const enter = spring({ frame: f, fps, config: { damping: 15, stiffness: 120, mass: 0.9 } });
  const phoneLeft = (1080 - PHONE_W) / 2;
  const phoneTop = 330;
  type K = { at: number; z: number; cx: number; cy: number; sx: number; sy: number };
  const keys: K[] = [
    { at: 0, z: 1, cx: 195, cy: 422, sx: 540, sy: phoneTop + 422 * S },
    { at: c.typeStart - 4, z: 1, cx: 195, cy: 422, sx: 540, sy: phoneTop + 422 * S },
    { at: c.typeStart + 8, z: 1.5, cx: 195, cy: 330, sx: 540, sy: 860 },
    { at: tSecSuggest + 4, z: 1.5, cx: 195, cy: 300, sx: 540, sy: 860 },
    { at: tEnter + 6, z: 1.08, cx: 195, cy: 470, sx: 540, sy: 1000 },
    { at: tSection + 2, z: 1.08, cx: 195, cy: 470, sx: 540, sy: 1000 },
    { at: tSection + 22, z: 1.78, cx: 200, cy: 600, sx: 540, sy: 930 },
    { at: c.end + 1, z: 1.86, cx: 200, cy: 604, sx: 540, sy: 930 },
  ];
  let k = 0;
  while (k < keys.length - 2 && f >= keys[k + 1].at) k++;
  const A = keys[k];
  const B = keys[k + 1];
  const kp = ramp(f, A.at, B.at, ease.inOut);
  const lerp = (x: number, y: number) => x + (y - x) * kp;
  const Z = lerp(A.z, B.z);
  const cx = lerp(A.cx, B.cx);
  const cy = lerp(A.cy, B.cy);
  const tx = lerp(A.sx, B.sx) - phoneLeft - cx * S * Z;
  const ty = lerp(A.sy, B.sy) - phoneTop - cy * S * Z;
  const zoomP = ramp(f, tSection + 2, tSection + 22, ease.inOut);
  const tilt = (1 - enter) * 24 + (1 - zoomP) * 4 * Math.sin(f / 40);
  const drift = Math.sin(f / 50) * 5 * (1 - zoomP);

  // touch pointer path (css coords) between taps
  const taps: { at: number; x: number; y: number }[] = [
    { at: c.typeStart - 6, x: SEARCH.x + 60, y: SEARCH.y + SEARCH.h / 2 },
    { at: tTapAct, x: ACT_HIT.x + 140, y: ACT_HIT.y + ACT_HIT.h / 2 },
    { at: tTapIn, x: IN_ACT.x + 90, y: IN_ACT.y + IN_ACT.h / 2 },
    { at: tEnter - 2, x: SEC_HIT.x + 120, y: SEC_HIT.y + SEC_HIT.h / 2 },
  ];
  const pointerOn = f >= taps[0].at - 10 && f < tSection;
  let px = taps[0].x;
  let py = taps[0].y;
  for (let i = 0; i < taps.length - 1; i++) {
    const a = taps[i];
    const b = taps[i + 1];
    if (f >= a.at) {
      const p = ramp(f, a.at + 4, b.at - 1, ease.inOut);
      px = a.x + (b.x - a.x) * p;
      py = a.y + (b.y - a.y) * p;
    }
  }
  const tapNow = taps.find((t) => f >= t.at && f < t.at + 12);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* backdrop: deep navy, faint lane lines (callback to the road) */}
      <AbsoluteFill style={{ background: `radial-gradient(80% 50% at 50% 40%, #1b2d57 0%, ${C.ink900} 60%, ${C.ink950} 100%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.22 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={-200 + i * 300} y1={1920} x2={340 + i * 80} y2={0} stroke={C.gold} strokeWidth={2} strokeDasharray="40 50" strokeDashoffset={-f * 6} />
        ))}
      </svg>

      {/* floating glass phone */}
      <div
        style={{
          position: "absolute",
          left: phoneLeft,
          top: phoneTop,
          width: PHONE_W,
          height: PHONE_H,
          transformOrigin: "0 0",
          transform: `translate(${tx}px, ${ty + (1 - enter) * 500 + drift}px) scale(${Z}) perspective(1800px) rotateX(${tilt * 0.4}deg) rotateY(${-tilt}deg)`,
          opacity: Math.min(1, enter * 1.4),
        }}
      >
        {/* glass bezel */}
        <div
          style={{
            position: "absolute",
            inset: -22,
            borderRadius: 74,
            background: "linear-gradient(145deg, rgba(255,255,255,.32), rgba(255,255,255,.06) 40%, rgba(232,185,84,.18))",
            border: "1.5px solid rgba(255,255,255,.45)",
            backdropFilter: "blur(18px)",
            boxShadow: "0 60px 120px -30px rgba(0,0,0,.75), 0 0 0 1px rgba(0,0,0,.2) inset",
          }}
        />
        <div style={{ position: "absolute", inset: 0, borderRadius: 54, overflow: "hidden", background: "#fff" }}>
          <Img src={IMG(file)} style={{ width: "100%", height: "100%", display: "block" }} />
          {/* yellow marker on the real line boxes (multiply keeps the real text crisp) */}
          {f >= c.mark1 - 2 && <Marks rects={MARK1} from={c.mark1} to={c.mark1End} />}
          {f >= c.mark2 - 2 && <Marks rects={MARK2} from={c.mark2} to={c.mark2End} />}
          {/* touch pointer */}
          {pointerOn && (
            <div style={{ position: "absolute", left: px * S - 26, top: py * S - 26, width: 52, height: 52 }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: "rgba(14,26,51,.32)", border: "3px solid rgba(255,255,255,.95)", boxShadow: "0 6px 18px rgba(0,0,0,.35)" }} />
              {tapNow && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 99,
                    border: `3px solid ${C.gold}`,
                    transform: `scale(${1 + (f - tapNow.at) / 5})`,
                    opacity: 1 - (f - tapNow.at) / 12,
                  }}
                />
              )}
            </div>
          )}
        </div>
      </div>
      {/* dark band so the labels never sit on the app's text */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 360, background: "linear-gradient(180deg, rgba(6,11,24,.96) 0%, rgba(6,11,24,.88) 55%, rgba(6,11,24,0) 100%)" }} />
      {/* label */}
      <div style={{ position: "absolute", left: 44, top: 150, display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
        <Chip at={2} tone="dark" size={30}>
          सवारी तथा यातायात व्यवस्था ऐन, २०४९
        </Chip>
        <Chip at={c.dafa} tone="gold" size={34}>
          परिच्छेद ७ · दफा १२१
        </Chip>
      </div>

      {/* "real app" tag */}
      <div
        style={{
          position: "absolute",
          left: 44,
          top: 290,
          padding: "8px 16px",
          borderRadius: 12,
          background: "rgba(6,11,24,.6)",
          border: "1px solid rgba(255,255,255,.14)",
          color: C.text,
          fontFamily: F.dev,
          fontWeight: 500,
          fontSize: 24,
          opacity: interpolate(f, [6, 16, tSection + 6, tSection + 14], [0, 1, 1, 0], clamp),
        }}
      >
        app.hellowokil.com · वास्तविक स्क्रिन
      </div>
    </AbsoluteFill>
  );
};

const Marks: React.FC<{ rects: Rect[]; from: number; to: number }> = ({ rects, from, to }) => {
  const f = useCurrentFrame();
  const total = rects.reduce((n, r) => n + r.w, 0);
  const p = ramp(f, from, to, ease.inOut) * total;
  let used = 0;
  return (
    <>
      {rects.map((r, i) => {
        const w = Math.max(0, Math.min(r.w, p - used));
        used += r.w;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (r.x - 2) * S,
              top: (r.y + 1) * S,
              width: (w + 4) * S,
              height: (r.h + 2) * S,
              background: C.marker,
              mixBlendMode: "multiply",
              borderRadius: 4 * S,
              transform: "skewX(-4deg)",
            }}
          />
        );
      })}
    </>
  );
};
