import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import cases from "../../../public/reels/women-safety/hook-cases/cases.json";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";

// The hook's montage: five real, widely reported cases where a woman or girl was killed, each a
// Nepali outlet's own headline + lead photo (Playwright captures, see hook-cases/cases.json), landing
// on the spoken words "भन्दा · उनको · serious · उनकै · मृत्युको" and freezing grey on "headline".
// Photos are the face-safe copies (-photo-safe.jpg): minor victims of sexual offences are softly
// blurred, an accused is fully blurred with his eyes barred, and no accused is named.
type Case = {
  file: string;
  photoSafe: string;
  width: number;
  height: number;
  photoSize: [number, number];
  headCrop: number;
  marks: Record<string, number[][]>;
};
const CASES = cases as unknown as Record<string, Case>;

export const HOOK_ORDER: { slug: string; label: string; chip?: string; word: string }[] = [
  { slug: "nirmala-pant", label: "रातोपाटी · १० साउन २०८३", chip: "आठ वर्ष बित्यो, हत्यारा भेटिएनन्", word: "भन्दा" },
  { slug: "anshu-gautam", label: "अनलाइनखबर · २० कात्तिक २०८२", word: "उनको" },
  { slug: "inisha-bk", label: "अनलाइनखबर · २७ फागुन २०८२", word: "serious" },
  { slug: "ishwari-bhujel", label: "रातोपाटी · २९ जेठ २०८३", chip: "बलात्कारको उजुरी दिएकी थिइन्, तर…", word: "उनकै" },
  { slug: "aakriti-shah", label: "रातोपाटी · २४ मंसिर २०८३", chip: "परिवारले खोजिदिन गुहारे, तर…", word: "मृत्युको" },
];

const CARD_W = 960;
const PHOTO_H = 500;

const Card: React.FC<{ c: Case; label: string; chip?: string; t0: number; depth: number; rot: number; grey: number; idx: number }> = ({ c, label, chip, t0, depth, rot, grey, idx }) => {
  const f = useCurrentFrame();
  const p = ramp(f, t0, t0 + 8, ease.snap);
  if (p <= 0) return null;
  const k = CARD_W / c.width;
  const headH = c.headCrop * k;
  const kb = interpolate(f, [t0, t0 + 70], [1.0, 1.08], clamp);
  const markP = (i: number) => ramp(f, t0 + 3 + i * 3, t0 + 9 + i * 3, ease.inOut);
  const chipP = ramp(f, t0 + 8, t0 + 14, ease.snap);
  const scale = (1.16 - 0.16 * p) * (1 - 0.045 * depth);
  const dy = -30 * depth + (idx % 2 ? 10 : -6) * Math.min(1, depth);
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - CARD_W) / 2,
        top: 330,
        width: CARD_W,
        borderRadius: 26,
        overflow: "hidden",
        background: "#fff",
        boxShadow: "0 40px 90px -30px rgba(0,0,0,.9)",
        opacity: Math.min(1, p * 1.6),
        transform: `translateY(${dy}px) rotate(${rot * (0.4 + 0.6 * p)}deg) scale(${scale})`,
        filter: `grayscale(${grey}) brightness(${(1 - 0.22 * Math.min(depth, 3)) * (1 - 0.5 * grey)})`,
      }}
    >
      {/* the outlet's lead photo (face-safe copy), slow push */}
      <div style={{ position: "relative", width: CARD_W, height: PHOTO_H, overflow: "hidden", background: "#111" }}>
        <Img src={staticFile(c.photoSafe)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb})` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,.55) 100%)" }} />
        <div style={{ position: "absolute", left: 22, top: 20, padding: "6px 16px 8px", borderRadius: 12, background: "rgba(6,11,24,.82)", fontFamily: F.dev, fontWeight: 800, fontSize: 28, color: "#fff" }}>{label}</div>
        {chip && (
          <div
            style={{
              position: "absolute",
              left: 22,
              bottom: 20,
              padding: "8px 18px 10px",
              borderRadius: 14,
              background: C.red,
              fontFamily: F.dev,
              fontWeight: 800,
              fontSize: 34,
              color: "#fff",
              opacity: chipP,
              transform: `translateX(${(1 - chipP) * -30}px)`,
            }}
          >
            {chip}
          </div>
        )}
      </div>
      {/* the outlet's own headline (capture), highlights sweep in behind the words */}
      <div style={{ position: "relative", width: CARD_W, height: headH + 14, overflow: "hidden", background: "#fff" }}>
        {Object.values(c.marks)
          .flat()
          .map(([x, y, w, h], i) => (
            <div key={i} style={{ position: "absolute", left: x * k - 4, top: y * k + 4, width: (w * k + 8) * markP(i), height: h * k - 2, background: C.marker, borderRadius: 4 }} />
          ))}
        <Img src={staticFile(c.file)} style={{ position: "absolute", left: 0, top: 0, width: CARD_W, height: c.height * k, mixBlendMode: "multiply" }} />
      </div>
    </div>
  );
};

export const HookCases: React.FC<{ times: number[]; freeze: number; out: number }> = ({ times, freeze, out }) => {
  const f = useCurrentFrame();
  const grey = ramp(f, freeze - 2, freeze + 6);
  const fade = interpolate(f, [out - 9, out], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: fade }}>
      {HOOK_ORDER.map((h, i) => {
        // depth = how many later cards have landed on top of this one
        let depth = 0;
        for (let j = i + 1; j < times.length; j++) depth += ramp(f, times[j], times[j] + 8, ease.inOut);
        return <Card key={h.slug} c={CASES[h.slug]} label={h.label} chip={h.chip} t0={times[i]} depth={depth} rot={[-3, 2.5, -2, 3, -1][i]} grey={grey} idx={i} />;
      })}
    </div>
  );
};
