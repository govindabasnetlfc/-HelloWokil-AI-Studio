import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LOGO_SRC } from "../traffic-jam/Chrome";
import { AnalogClock } from "../traffic-jam/CityUI";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { BOX, NotebookCam, type Mark } from "./Notebook";
import { SisterBg } from "./Opening";
import { at, scenes } from "./timing";
import { Night, Rise, dev } from "./ui";

// Ending: a quiet clock (five minutes shaded, the ticks slowing), "जिन्दगीभरि ढिलो…", then back to
// the same notebook (full circle) over the sister's softly blurred photo, the times marked again, the
// closing line held 1.5 s, and a quiet logo.

export const endingCues = () => {
  const s = scenes();
  return {
    from: s.ending,
    back: s.back,
    end: s.end,
    because: at("किनकि"),
    five: at("पाँच मिनेट"),
    late: at("ढिलो", 1),
    someone: at("कसैका लागि"),
    life: at("जिन्दगीभरि"),
    late2: at("ढिलो", 2),
    again: at("फेरि अर्को"),
    notebook: at("कापीभरि"),
    last: at("टिप्न"),
  };
};

// seconds hand that ticks once a second, then slower and slower after `slow`
const secAt = (f: number, from: number, slow: number) => {
  if (f < slow) {
    const n = Math.floor((f - from) / 30);
    const t = ((f - from) % 30) / 30;
    return n + (t < 0.2 ? interpolate(t, [0, 0.1, 0.2], [0, 1.1, 1], clamp) : 1);
  }
  const n0 = Math.floor((slow - from) / 30) + 1;
  // after `slow` each tick waits 10 frames longer than the last
  let fr = slow, k = 0, gap = 36;
  while (fr + gap <= f) {
    fr += gap;
    gap += 12;
    k++;
  }
  const t = Math.min(1, (f - fr) / 6);
  return n0 + k + (t < 1 ? t * 0.1 : 0);
};

export const Ending: React.FC = () => {
  const f = useCurrentFrame();
  const c = endingCues();
  const toBook = ramp(f, c.back, c.back + 18, ease.inOut);
  const clockIn = ramp(f, c.from, c.from + 14, ease.out);
  const five = ramp(f, c.five, c.five + 24, ease.inOut);
  const sec = secAt(f, c.from, c.life);
  const darker = ramp(f, c.life, c.life + 30);
  const minutes = 15 * 60 + 47 + five * 5; // the notebook's 3:47 → 3:52
  // the notebook again: all five spoken times marked in turn
  const keys = [
    { f: 0, cx: 745, cy: 560, s: 0.7, rot: -2.5, sx: 540, sy: 1080 },
    { f: c.back + 10, cx: 760, cy: 520, s: 0.76, rot: -2, sx: 540, sy: 1060, dur: 120 },
  ];
  const marks: Mark[] = ["t347", "t348a", "t353", "t354a", "t355"].map((k, i) => ({ box: BOX[k], at: c.again + 6 + i * 5 }));
  const finalP = ramp(f, c.last - 4, c.last + 12, ease.out);
  return (
    <AbsoluteFill>
      {/* the clock */}
      <AbsoluteFill style={{ opacity: 1 - toBook }}>
        <Night glow={`rgba(229,56,59,${0.05 + five * 0.08})`} y={42} />
        <AbsoluteFill style={{ background: "#000", opacity: darker * 0.35 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 430, display: "flex", justifyContent: "center", opacity: clockIn, transform: `scale(${0.9 + 0.1 * clockIn + darker * 0.04})` }}>
          <div style={{ position: "relative", width: 640, height: 640 }}>
            <AnalogClock minutes={minutes} sec={sec} size={640} />
            {/* the five minutes, shaded on the dial */}
            <svg viewBox="-120 -120 240 240" style={{ position: "absolute", inset: 0 }}>
              {five > 0 ? (
                <path
                  d={(() => {
                    const a0 = (47 * 6 * Math.PI) / 180;
                    const a1 = ((47 + 5 * five) * 6 * Math.PI) / 180;
                    const r = 92;
                    return `M 0 0 L ${Math.sin(a0) * r} ${-Math.cos(a0) * r} A ${r} ${r} 0 0 1 ${Math.sin(a1) * r} ${-Math.cos(a1) * r} Z`;
                  })()}
                  fill="#ff5a52"
                  opacity={0.32}
                />
              ) : null}
            </svg>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", opacity: ramp(f, c.five, c.five + 8) * (1 - ramp(f, c.life - 6, c.life + 4)) }}>
          <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 150, color: "#fff", lineHeight: 1 }}>
            {dev(5)} <span style={{ color: "#ff8a80" }}>मिनेट</span>
          </div>
          <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 52, color: "rgba(255,255,255,.75)", marginTop: 10, opacity: ramp(f, c.late, c.late + 8) }}>ढिलो</div>
        </div>
        {f >= c.life - 2 ? (
          <div style={{ position: "absolute", left: 40, right: 40, top: 1120 }}>
            <Rise words={[["जिन्दगीभरि", c.life], ["ढिलो…", c.late2]]} size={112} color="#fff" />
          </div>
        ) : null}
      </AbsoluteFill>

      {/* back to the notebook, over the sister's blurred photo */}
      {toBook > 0 ? (
        <AbsoluteFill style={{ opacity: toBook }}>
          <SisterBg from={c.back} out={Infinity} blur={10} dim={0.5} label={false} />
          <AbsoluteFill style={{ opacity: 0.94 }}>
            <NotebookCam keys={keys.map((k) => ({ ...k, f: Math.max(0, k.f) }))} marks={marks} desk={0} dim={finalP * 0.5} blur={finalP * 4} />
          </AbsoluteFill>
          {/* the closing line */}
          <div style={{ position: "absolute", left: 50, right: 50, top: 1180, textAlign: "center", opacity: finalP, transform: `translateY(${(1 - finalP) * 30}px)` }}>
            <div style={{ display: "inline-block", padding: "22px 40px 30px", borderRadius: 34, background: "rgba(6,11,24,.82)", border: "1.5px solid rgba(255,226,160,.35)", boxShadow: "0 40px 90px -30px rgba(0,0,0,.9)" }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 70, lineHeight: 1.2, color: "#fff" }}>फेरि कसैले यस्तो कापी</div>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 70, lineHeight: 1.2, color: C.goldHi }}>भर्न नपरोस्।</div>
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// Quiet logo after the closing line.
export const LogoEnd: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 4, fps, config: { damping: 20, stiffness: 110 } });
  const sweep = interpolate(f, [8, 46], [-30, 130], clamp);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(80% 50% at 50% 46%, rgba(32,53,102,.85), ${C.ink950} 75%)`, opacity: ramp(f, 0, 10, ease.out) }}>
      <AbsoluteFill style={{ background: `linear-gradient(115deg, rgba(232,185,84,0) ${sweep - 12}%, rgba(255,226,160,.12) ${sweep}%, rgba(232,185,84,0) ${sweep + 12}%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: F.dev, fontWeight: 700, fontSize: 48, color: "rgba(255,255,255,.85)", opacity: ramp(f, 2, 14) }}>
        सुरक्षित समाजका लागि
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center" }}>
        <Img src={LOGO_SRC} style={{ width: 500, height: "auto", opacity: Math.min(1, s * 1.4), transform: `scale(${0.88 + 0.12 * s})`, filter: "drop-shadow(0 24px 50px rgba(0,0,0,.55))" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center", opacity: ramp(f, 14, 26), transform: `translateY(${(1 - ramp(f, 14, 28, ease.out)) * 20}px)` }}>
        <div style={{ padding: "14px 40px 18px", borderRadius: 999, border: `2px solid ${C.goldHi}`, fontFamily: F.en, fontWeight: 800, fontSize: 44, color: C.goldHi }}>Follow HelloWokil</div>
      </div>
    </AbsoluteFill>
  );
};
