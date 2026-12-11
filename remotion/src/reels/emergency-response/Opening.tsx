import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CallPhone } from "../women-safety/CallPhone";
import { Shot } from "../women-safety/Footage";
import { KtmView } from "../traffic-jam/CharKtm";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { BOX, CALLS, DigiTime, focusOn, NB_SRC, NotebookCam, type CamKey, type Mark } from "./Notebook";
import { at, endOf, scenes } from "./timing";
import { Illus, Rise, useInOut } from "./ui";

// Scenes 1–3: the notebook macro on the spoken times, the zoom out, the sister (her own photo, still,
// respectful), the 100 / 112 entries, a short illustrative montage, then "एउटा ज्यान बचाउन / यति धेरै फोन?".

const SPOKEN: [string, string, number][] = [
  ["t347", "3:47", 1],
  ["t348a", "3:48", 1],
  ["t353", "3:53", 1],
  ["t354a", "3:54", 1],
  ["t355", "3:55", 1],
];
// the words that speak each time (display words from words.json)
const spokenAt = () => [at("३ बजेर"), at("३:४८"), at("३:५३"), at("३:५४"), at("३:५५")];

export const openingCues = () => {
  const s = scenes();
  const t = spokenAt();
  const contact = at("सम्पर्क गर्न");
  const noted = at("टिपेको");
  return { ...s, t, contact, noted, dial: at("प्रहरी र विभिन्न"), emerg: at("emergency नम्बरहरूमा"), didi: at("दिदीले", 1) };
};

// The sister, only as a softly blurred background (the owner's choice: no sharp photo, never the
// victim's photo). Her name sits small at the bottom with the credit.
export const SisterBg: React.FC<{ from: number; out: number; didi?: number; blur?: number; dim?: number; label?: boolean }> = ({ from, out, didi = Infinity, blur = 9, dim = 0.5, label = true }) => {
  const f = useCurrentFrame();
  const { op } = useInOut(from, out, 0);
  if (op <= 0) return null;
  const kb = interpolate(f, [from, Number.isFinite(out) ? out : from + 300], [1.14, 1.22], clamp);
  const tag = Number.isFinite(didi) ? ramp(f, didi, didi + 10) : 0;
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img
          src={staticFile("reels/emergency-response/sister-still.jpg")}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%", transform: `scale(${kb})`, transformOrigin: "50% 35%", filter: `blur(${blur}px) grayscale(.35) brightness(${1 - dim}) sepia(.08)` }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,6,13,.35) 0%, rgba(3,6,13,.1) 40%, rgba(3,6,13,.75) 100%)" }} />
      {label ? (
        <div style={{ position: "absolute", left: 60, top: 236, opacity: tag, transform: `translateY(${(1 - tag) * 12}px)` }}>
          <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 40, color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,.7)" }}>आकृति शाहकी दिदी</div>
          <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,.75)" }}>तस्बिर: सामाजिक सञ्जाल</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// Paper snippets cut from the notebook itself (real handwriting), stacked as they fly out.
const Snippet: React.FC<{ box: [number, number, number, number]; x: number; y: number; at: number; rot: number; k?: number }> = ({ box, x, y, at: a, rot, k = 1.55 }) => {
  const f = useCurrentFrame();
  const p = ramp(f, a, a + 12, ease.out);
  if (p <= 0) return null;
  const pad = 14;
  const w = (box[2] - box[0] + pad * 2) * k;
  const h = (box[3] - box[1] + pad * 2) * k;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        overflow: "hidden",
        borderRadius: 6,
        background: "#f3efe6",
        boxShadow: "0 18px 40px -14px rgba(0,0,0,.8)",
        transform: `translateY(${(1 - p) * 220}px) rotate(${rot * p + (1 - p) * rot * 3}deg) scale(${0.7 + 0.3 * p})`,
        opacity: Math.min(1, p * 1.6),
      }}
    >
      <Img src={NB_SRC} style={{ position: "absolute", left: -(box[0] - pad) * k, top: -(box[1] - pad) * k, width: 1490 * k, height: 1857 * k, maxWidth: "none" }} />
    </div>
  );
};

export const Opening: React.FC<{ end: number }> = ({ end }) => {
  const f = useCurrentFrame();
  const c = openingCues();
  const [, t48, t53, t54, t55] = c.t;
  const M = 2.05; // macro zoom (screen px per notebook px)

  const keys: CamKey[] = [
    focusOn("t347", 0, M, { rot: -2, sy: 760 }),
    focusOn("t347", 1, M * 1.03, { rot: -2, sy: 760, dur: Math.max(10, t48 - 4) }),
    focusOn("t348a", t48 - 3, M, { rot: -1.6, dur: 9, sy: 760 }),
    focusOn("t353", t53 - 3, M * 1.02, { rot: -1.2, dur: 9, sy: 760 }),
    focusOn("t354a", t54 - 3, M, { rot: -1, dur: 9, sy: 760 }),
    focusOn("t355", t55 - 3, M * 1.04, { rot: -0.8, dur: 9, sy: 760 }),
    { f: c.look - 2, cx: 745, cy: 900, s: 0.7, rot: 0, dur: 22, sx: 540, sy: 860 },
    // the 100 / 112 column (police and "different emergency numbers")
    { f: c.dial - 6, cx: 420, cy: 700, s: 1.15, rot: -0.5, dur: 16, sx: 540, sy: 820 },
    { f: c.noted - 4, cx: 745, cy: 900, s: 0.74, rot: 0.4, dur: 16, sx: 540, sy: 860 },
    { f: c.why - 2, cx: 745, cy: 760, s: 0.9, rot: 0.8, dur: 30, sx: 540, sy: 760 },
  ];
  const marks: Mark[] = SPOKEN.map(([k], i) => ({ box: BOX[k], at: c.t[i] }));
  const glows = [
    ...CALLS.c100.map((b, i) => ({ box: b, at: c.dial + i * 3, out: c.contact })),
    { box: CALLS.c112, at: c.emerg, out: c.contact },
  ];

  // the notebook steps back behind the sister, and dims under the "why" text
  const sisterOut = c.dial - 2;
  const back = interpolate(f, [c.sister - 4, c.sister + 10, sisterOut - 6, sisterOut + 6], [0, 1, 1, 0], clamp);
  const whyDim = ramp(f, c.why, c.why + 14);
  const montage = f >= c.contact && f < c.noted;

  // montage: three short illustrative shots between "सम्पर्क गर्न खोज्दा" and "टिपेको"
  const span = Math.max(24, c.noted - c.contact);
  const m1 = c.contact, m2 = c.contact + Math.round(span / 3), m3 = c.contact + Math.round((2 * span) / 3);
  const fade = interpolate(f, [end - 8, end], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <NotebookCam keys={keys} marks={marks} glows={glows} dim={back * 0.62 + whyDim * 0.7} blur={back * 10 + whyDim * 8} />

      {/* the times, big, as each is spoken */}
      <DigiTime items={SPOKEN.map(([, t], i) => ({ t, at: c.t[i] }))} out={c.look + 6} top={1130} />

      {/* "एकपटक यो कापी हेर्नुस् त" — a label pins the page */}
      {f >= c.look && f < c.sister ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center", opacity: useInOutOp(f, c.look + 6, c.sister) }}>
          <div style={{ padding: "8px 24px 12px", borderRadius: 999, background: "rgba(6,11,24,.72)", border: "1.5px solid rgba(255,226,160,.35)", fontFamily: F.dev, fontWeight: 700, fontSize: 34, color: C.goldHi }}>
            हस्तलिखित कापी
          </div>
        </div>
      ) : null}

      {/* the sister */}
      <SisterBg from={c.sister} out={sisterOut} didi={c.didi} />
      {f >= c.sister - 2 && f < sisterOut ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 760, opacity: interpolate(f, [sisterOut - 8, sisterOut], [1, 0], clamp) }}>
          <Rise
            words={[
              ["आफ्नी", c.sister],
              ["बहिनीलाई", at("बहिनीलाई", 1)],
            ]}
            size={92}
          />
          <Rise words={[["बचाउन", at("बचाउन", 1)]]} size={150} color={C.goldHi} style={{ marginTop: -8 }} />
        </div>
      ) : null}

      {/* police + different emergency numbers */}
      {f >= c.dial && f < c.contact ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1240, display: "flex", justifyContent: "center", gap: 22 }}>
          {[
            ["१००", c.dial],
            ["११२", c.emerg],
          ].map(([t, a]) => {
            const p = ramp(f, a as number, (a as number) + 10, ease.snap);
            return (
              <div key={t as string} style={{ opacity: p, transform: `scale(${0.8 + 0.2 * p})`, padding: "6px 34px 12px", borderRadius: 26, background: "rgba(6,11,24,.75)", border: `2px solid ${C.gold}`, fontFamily: F.dev, fontWeight: 800, fontSize: 84, color: C.goldHi }}>
                {t}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* montage (all illustrative) */}
      {montage ? (
        <AbsoluteFill>
          <Sequence from={m1} durationInFrames={m2 - m1} layout="none">
            <AbsoluteFill>
              <Shot name="emergency-response/woman-worried-phone-call-dark-bedroom" from={6} dur={m2 - m1} zoom={[1.18, 1.28]} objectPosition="72% 50%" grade="contrast(1.06) saturate(.7) brightness(.85)" />
            </AbsoluteFill>
          </Sequence>
          <Sequence from={m2} durationInFrames={m3 - m2} layout="none">
            <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 45%, #1a2440, #05080f)" }}>
              <svg viewBox="-160 -260 320 520" style={{ position: "absolute", left: 140, top: 240, width: 800, height: 1300 }}>
                <g transform={`scale(${1 + (f - m2) * 0.004})`}>
                  <CallPhone id="er-dial" number="100" label="प्रहरी" state="ringing" secs={0} f={f} ring={1} />
                </g>
              </svg>
            </AbsoluteFill>
          </Sequence>
          <Sequence from={m3} durationInFrames={c.noted - m3} layout="none">
            <AbsoluteFill>
              {/* Kathmandu at night (illustration): stupa hill, pagoda roof, lit houses, wires */}
              <svg viewBox={`${690 + (f - m3) * 0.7} 0 427 760`} preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%", display: "block" }}>
                <KtmView dawn={0} f={f} id="er-ktm" lights={1} />
              </svg>
              <AbsoluteFill style={{ background: "linear-gradient(rgba(5,8,15,0) 55%, rgba(5,8,15,.55))" }} />
            </AbsoluteFill>
          </Sequence>
          <Illus at={m1}>प्रतीकात्मक दृश्य</Illus>
        </AbsoluteFill>
      ) : null}

      {/* attribution when the notebook comes back */}
      {f >= c.noted && f < c.why + 10 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 220, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: useInOutOp(f, c.noted, c.why + 10) }}>
          <div style={{ padding: "10px 26px 14px", borderRadius: 22, background: "rgba(6,11,24,.8)", border: "1.5px solid rgba(255,226,160,.4)", fontFamily: F.dev, fontWeight: 700, fontSize: 34, color: "#fff" }}>
            दिदीले सार्वजनिक गरेको हस्तलिखित विवरण
          </div>
          <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,.7)" }}>निजी फोन नम्बरहरू धमिलो पारिएको</div>
        </div>
      ) : null}

      {/* why so many numbers: the written times, cut from the page, pile up */}
      {f >= c.why ? (
        <AbsoluteFill>
          {(["t347", "t348a", "t348b", "t353", "t354a", "t354b", "t355", "t356", "t357"] as const).map((k, i) => {
            const col = i % 3;
            const row = Math.floor(i / 3);
            return <Snippet key={k} box={BOX[k]} x={200 + col * 340 + (row % 2) * 20} y={480 + row * 170} at={c.why + 2 + i * 3} rot={((i * 37) % 7) - 3} />;
          })}
          <div style={{ position: "absolute", left: 40, right: 40, top: 1060 }}>
            <Rise words={[["एउटा", at("एउटा ज्यान")], ["ज्यान", at("ज्यान", 1)], ["बचाउन", at("बचाउन", 2)]]} size={92} />
            <Rise words={[["यति", at("यति धेरै")], ["धेरै", at("धेरै", 1)], ["फोन?", at("फोन गर्नुपर्ने")]]} size={132} color={C.goldHi} style={{ marginTop: -6 }} />
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const useInOutOp = (f: number, a: number, b: number) => Math.min(ramp(f, a, a + 10), interpolate(f, [b - 8, b], [1, 0], clamp));

export const openingEnd = () => scenes().food + 2;
export { endOf };
