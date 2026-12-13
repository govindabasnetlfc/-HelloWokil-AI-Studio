import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import caps from "../../../public/reels/women-safety/news/captures.json";
import capsNp from "../../../public/reels/women-safety/news-np/captures.json";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { fontFor } from "../traffic-jam/Type";
import { SourceCard, type Source } from "./ui";

// Real headline captures (public/reels/women-safety/news, made by Playwright from the outlets' own
// pages, photos excluded) shown on a paper card with the outlet and date above, and highlights that
// sweep over the exact words (boxes measured on the page) when the narration reaches them.
type Cap = { file: string; url: string; outlet?: string; headline?: string; date?: string; width: number; height: number; boxes?: Record<string, number[][]> };
// news-np: Nepali captures (Setopati, Onlinekhabar, Ratopati) keyed by file name; names of accused
// people are covered in the image file itself.
const CAPS: Record<string, Cap> = {
  ...(caps as unknown as Record<string, Cap>),
  ...Object.fromEntries((capsNp as unknown as Cap[]).map((c) => [c.file.split("/").pop()!.replace(/\.png$/, ""), c])),
};
export const hasCap = (slug: string) => Boolean(CAPS[slug]?.file);

export const NewsCard: React.FC<{
  slug: string;
  src: Source; // our label (outlet, date) and the fallback card when the capture is missing
  at: number;
  out?: number;
  width?: number;
  marks?: [string, number][]; // phrase key in boxes, frame it is spoken
  label?: boolean;
  tilt?: number;
  maxH?: number; // crop the paper to this height (px)
  dark?: boolean; // page with a dark banner: no paper, gold underline marks
  style?: React.CSSProperties;
}> = ({ slug, src, at, out = Infinity, width = 940, marks = [], label = true, tilt = 0, maxH, dark = false, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cap = CAPS[slug];
  if (!cap?.file) return <SourceCard src={src} at={at} out={out} width={width} size={44} style={style} />;
  if (f < at - 1) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 20, stiffness: 140 } });
  const o = Number.isFinite(out) ? interpolate(f, [out - 8, out], [1, 0], clamp) : 1;
  const k = (width - (dark ? 0 : 36)) / cap.width;
  const h = cap.height * k;
  const drift = interpolate(f, [at, at + 240], [0, -10], clamp);
  return (
    <div style={{ width, opacity: Math.min(1, s * 1.6) * o, transform: `perspective(1800px) rotateX(${(1 - s) * 18}deg) rotateZ(${tilt * s}deg) translateY(${(1 - s) * 80 + drift}px)`, ...style }}>
      {label && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12, marginLeft: 6 }}>
          <div style={{ fontFamily: fontFor(src.outlet), fontWeight: 800, fontSize: 30, color: C.ink900, background: `linear-gradient(135deg, ${C.goldHi}, ${C.gold})`, borderRadius: 10, padding: "4px 14px 6px" }}>{src.outlet}</div>
          <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 28, color: "#fff", background: "rgba(6,11,24,.7)", border: "1px solid rgba(255,255,255,.22)", borderRadius: 10, padding: "4px 14px 6px" }}>{src.date}</div>
          {src.kind && <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: C.text }}>{src.kind}</div>}
        </div>
      )}
      <div
        style={{
          position: "relative",
          padding: dark ? 0 : 18,
          borderRadius: 22,
          background: dark ? "transparent" : "#ffffff",
          boxShadow: "0 40px 90px -28px rgba(0,0,0,.8), 0 0 0 1px rgba(255,255,255,.4)",
          overflow: "hidden",
          maxHeight: maxH,
        }}
      >
        <div style={{ position: "relative", width: width - (dark ? 0 : 36), height: dark ? cap.height * (width / cap.width) : h }}>
          {marks.map(([p, a], i) =>
            (cap.boxes?.[p] ?? []).map(([x, y, w, bh], j) => {
              const lineAt = a + j * 6;
              const pr = ramp(f, lineAt, lineAt + 9, ease.inOut);
              return (
                <div
                  key={`${i}-${j}`}
                  style={{
                    position: "absolute",
                    left: x * k - 4,
                    top: dark ? y * k + bh * k * 0.86 : y * k + bh * k * 0.1,
                    width: (w * k + 8) * pr,
                    height: dark ? 6 : bh * k * 0.82,
                    background: dark ? C.goldHi : "rgba(255, 214, 10, .55)",
                    zIndex: dark ? 2 : 0,
                    borderRadius: 6,
                  }}
                />
              );
            }),
          )}
          <Img src={staticFile(cap.file.startsWith("reels/") ? cap.file : `reels/women-safety/news/${cap.file}`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: dark ? "normal" : "multiply" }} />
        </div>
      </div>
    </div>
  );
};

// The sources used on screen (outlet + date as printed on the outlet's page).
export const SRC: Record<string, Source> = {
  ratopatiHatya: { outlet: "रातोपाटी", date: "२३ मंसिर २०८३", headline: "सुन्धाराको होटलमा किशोरीको हत्या, युवक पक्राउ", url: "ratopati.com/story/610719" },
  ratopatiGunaso: { outlet: "रातोपाटी", date: "२४ मंसिर २०८३", headline: "खोजी कार्यमा चासो नदेखाउँदा आकृतिको मृत्यु भएको परिवारको गुनासो", url: "ratopati.com/story/610810" },
  ratopatiPolice: { outlet: "रातोपाटी", date: "२४ मंसिर २०८३", headline: "सम्पर्कविहीन युवतीको खोजीमा समन्वय नभएको गुनासोप्रति ध्यानाकर्षण भएको छ : नेपाल प्रहरी", url: "ratopati.com/story/610765" },
  kpAakriti: { outlet: "The Kathmandu Post", date: "10 Dec 2026", headline: "Woman found dead in Kathmandu hotel, man arrested on suspicion of murder", url: "kathmandupost.com" },
  okSundhara: { outlet: "अनलाइनखबर", date: "२४ मंसिर २०८३", headline: "सुन्धारा घटना : युवतीको मोबाइलमा केटाको फोन आएपछि विवाद, घाँटी थिचेर हत्या", url: "onlinekhabar.com/2026/12/2074233" },
  kpNirmala: { outlet: "The Kathmandu Post", date: "27 Jul 2026", headline: "Eight years on, Nirmala case still without answers", url: "kathmandupost.com" },
  ratopatiNirmala: { outlet: "रातोपाटी", date: "१० साउन २०८३", headline: "निर्मला पन्त प्रकरणका आठ वर्ष पूराः अनुसन्धान अधुरै", url: "ratopati.com/story/580112" },
  nagarikGarima: { outlet: "नागरिक", date: "२५ भदौ २०८३", headline: "गरिमा ह*त्या प्रकरण : दुई नाबालकलाई बाल सुधार गृह पठाउन अदालतको आदेश", url: "nagariknews.nagariknetwork.com" },
  okGarima: { outlet: "अनलाइनखबर", date: "२६ भदौ २०८३", headline: "गरिमा हत्या प्रकरण : दुई बालकलाई सुधार गृह, १० प्रतिवादीलाई तारिखमा रिहा गर्न आदेश", url: "onlinekhabar.com/2026/09/2015341" },
  spAakriti: { outlet: "सेतोपाटी", date: "२४ मंसिर २०८३", kind: "दिदीको दाबी", headline: "बाइक फिर्ता लिन फोन गरेपछि खुलेको थियो सुन्धारामा आकृतिको हत्या भएको घटना", url: "setopati.com/social/404462" },
  okArrest: { outlet: "अनलाइनखबर", date: "२४ मंसिर २०८३", headline: "सुन्धाराको होटलमा युवतीको हत्या … युवक पक्राउ", url: "onlinekhabar.com/2026/12/2074198" },
  abc2800: { outlet: "ABC News Nepal", date: "Dec 2026", headline: "Nepal Grapples with Surge in Digital Violence Against Women as AI-Fueled Abuse Escalates", url: "abcnews.com.np" },
};
