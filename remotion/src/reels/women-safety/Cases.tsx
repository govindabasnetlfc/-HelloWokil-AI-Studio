import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { NewsCard, SRC } from "./News";
import { PhotoCard } from "./Photo";
import { at } from "./timing";
import { Backdrop } from "./ui";

// Nirmala (her photo, her mother, 8 years of dated reports) and Garima (the placard photo, then the
// court's order on the two minors). Both victims were children: their faces are softly blurred in the
// files (photos/*-safe.jpg). Never the accused minors. Frames ABSOLUTE.
const YEARS = ["२०७५", "२०७६", "२०७७", "२०७८", "२०७९", "२०८०", "२०८१", "२०८२", "२०८३"];

const Timeline: React.FC<{ at0: number; run: [number, number]; out: number }> = ({ at0, run, out }) => {
  const f = useCurrentFrame();
  const inP = ramp(f, at0, at0 + 12);
  const o = interpolate(f, [out - 8, out], [1, 0], clamp);
  const p = interpolate(f, [run[0], run[1]], [0, YEARS.length - 1], { ...clamp, easing: ease.inOut });
  const W = 900;
  const step = W / (YEARS.length - 1);
  return (
    <div style={{ width: W + 40, opacity: inP * o, transform: `translateY(${(1 - inP) * 24}px)`, fontFamily: F.dev }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginBottom: 18, marginLeft: 20 }}>
        <div style={{ fontWeight: 800, fontSize: 96, color: C.goldHi, lineHeight: 1 }}>{["०", "१", "२", "३", "४", "५", "६", "७", "८"][Math.round(p)]}</div>
        <div style={{ fontWeight: 800, fontSize: 50, color: "#fff" }}>वर्ष</div>
        <div style={{ fontWeight: 600, fontSize: 30, color: C.text, marginLeft: 8 }}>साउन २०७५ देखि</div>
      </div>
      <svg width={W + 40} height={90} style={{ overflow: "visible" }}>
        <line x1={20} y1={24} x2={20 + W} y2={24} stroke="rgba(255,255,255,.18)" strokeWidth={6} strokeLinecap="round" />
        <line x1={20} y1={24} x2={20 + step * p} y2={24} stroke={C.gold} strokeWidth={6} strokeLinecap="round" />
        {YEARS.map((y, i) => {
          const on = p >= i - 0.05;
          return (
            <g key={y} transform={`translate(${20 + i * step} 24)`}>
              <circle r={on ? 10 : 7} fill={on ? C.goldHi : "#2a3a60"} stroke="#0b1428" strokeWidth={3} />
              {(i % 2 === 0 || i === YEARS.length - 1) && (
                <text y={56} textAnchor="middle" fontFamily={F.dev} fontWeight={700} fontSize={26} fill={on ? "#fff" : C.textDim}>
                  {y}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div style={{ marginTop: 8, marginLeft: 20, fontWeight: 700, fontSize: 34, color: "#fff", opacity: ramp(f, run[1], run[1] + 10) }}>
        हत्यारा अझै पहिचान भएको छैन <span style={{ fontWeight: 500, fontSize: 24, color: C.textDim }}>· The Kathmandu Post, २७ जुलाई २०२६</span>
      </div>
    </div>
  );
};

export const Cases: React.FC<{ from: number; end: number }> = ({ from, end }) => {
  const f = useCurrentFrame();
  const nirmala = at("निर्मला");
  const family = at("परिवारले");
  const kasle = at("कसले");
  const maryo = at("मार्‍यो?”");
  const aath = at("आठ");
  const chhori = at("छोरीलाई");
  const jawaf = at("जवाफ");
  const garima = at("गरिमा");
  const aarop = at("आरोप लागेका");
  const nabalak = at("नाबालक");
  const jail = at("jail");
  const G = garima - 10;

  return (
    <AbsoluteFill>
      <Backdrop glow="rgba(232,185,84,.08)" y={28} />
      {/* Nirmala */}
      {f < G + 6 && (
        <AbsoluteFill style={{ opacity: interpolate(f, [G - 4, G + 6], [1, 0], clamp) }}>
          <div style={{ position: "absolute", left: 70, top: 200 }}>
            <NewsCard slug="ratopati-nirmala" src={SRC.ratopatiNirmala} at={from + 2} width={940} marks={[["आठ वर्ष", aath], ["अनुसन्धान अधुरै", jawaf]]} maxH={280} />
          </div>
          {/* निर्मला: her photo (Onlinekhabar's composite, face softly blurred) */}
          <div style={{ position: "absolute", left: 70, top: 530 }}>
            <PhotoCard
              src="reels/women-safety/photos/nirmala-safe.jpg"
              at={nirmala - 2}
              out={family + 10}
              width={940}
              height={470}
              pos="30% 45%"
              zoom={[1.05, 1.16]}
              name="निर्मला पन्त"
              sub="१३ वर्ष · कञ्चनपुर · साउन २०७५"
              credit="फोटो: अनलाइनखबर"
              tilt={-1}
              dimAt={family}
            />
          </div>
          {/* परिवारले: her mother, Durga Devi Pant (Kantipur, 10 Saun 2083) */}
          <div style={{ position: "absolute", left: 90, top: 560 }}>
            <PhotoCard
              src="reels/women-safety/photos/nirmala-mother.jpg"
              at={family - 2}
              out={G + 4}
              width={910}
              height={470}
              pos="50% 22%"
              zoom={[1.04, 1.12]}
              pan={[0, -12]}
              name="आमा दुर्गादेवी पन्त"
              sub="कान्तिपुर · १० साउन २०८३"
              credit="तस्बिर: भवानी भट्ट / कान्तिपुर"
              tilt={1.2}
            />
          </div>
          {/* the family's question, word by word, over the mother's photo */}
          <div style={{ position: "absolute", left: 120, right: 120, top: 880, fontFamily: F.dev, fontWeight: 800, fontSize: 70, lineHeight: 1.2, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,.85)", transform: `rotate(1.2deg)`, opacity: interpolate(f, [G - 6, G + 2], [1, 0], clamp) }}>
            {([["“छोरीलाई", chhori], ["कसले", kasle], ["मार्‍यो?”", maryo]] as [string, number][]).map(([w, a]) => (
              <span key={w} style={{ display: "inline-block", marginRight: 18, opacity: ramp(f, a - 2, a + 6), transform: `translateY(${(1 - ramp(f, a - 2, a + 8, ease.out)) * 24}px)`, color: w === "कसले" ? C.goldHi : "#fff" }}>
                {w}
              </span>
            ))}
          </div>
          <div style={{ position: "absolute", left: 50, top: 1170 }}>
            <Timeline at0={aath - 10} run={[aath - 6, jawaf]} out={G + 6} />
          </div>
        </AbsoluteFill>
      )}

      {/* Garima: the court's order */}
      {f >= G - 4 && (
        <AbsoluteFill style={{ opacity: ramp(f, G - 4, G + 8) * interpolate(f, [end - 6, end], [1, 0], clamp) }}>
          {/* गरिमा: the protest placard (Onlinekhabar, Kathmandu, 4 Bhadau 2083), her face softly blurred */}
          <div style={{ position: "absolute", left: 70, top: 190 }}>
            <PhotoCard
              src="reels/women-safety/photos/garima-safe.jpg"
              at={G - 4}
              out={aarop}
              width={940}
              height={470}
              pos="50% 50%"
              zoom={[1.03, 1.12]}
              pan={[10, -10]}
              name="गरिमा चौधरी"
              sub="३ वर्ष · जितपुर–सिमरा, बारा · भदौ २०८३"
              credit="फोटो: अनलाइनखबर"
              tilt={-0.8}
            />
          </div>
          {/* "आरोप लागेका दुई जना नाबालक": the user's photo of an accused minor with police; his face is blurred in the file */}
          <div style={{ position: "absolute", left: 70, top: 150 }}>
            <PhotoCard
              src="reels/women-safety/photos/garima-accused-minor-safe.jpg"
              at={aarop - 2}
              width={940}
              height={430}
              pos="45% 40%"
              zoom={[1.02, 1.08]}
              pan={[0, -12]}
              name="आरोपित नाबालक, प्रहरीसँग"
              sub="अनुहार छोपिएको · नाम राखिएको छैन"
              credit="फोटो: सामाजिक सञ्जाल"
              tone="red"
              tilt={0.8}
            />
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 720, opacity: ramp(f, aarop + 2, aarop + 12) }}>
            <span style={{ display: "inline-block", padding: "6px 18px 8px", borderRadius: 999, border: "2px solid #ff8a80", color: "#ff8a80", fontFamily: F.dev, fontWeight: 800, fontSize: 32, background: "rgba(6,11,24,.5)" }}>
              आरोप · मुद्दा चलिरहेको
            </span>
          </div>
          {/* court-confirmed fact, own layout (glass source card) */}
          <div
            style={{
              position: "absolute",
              left: 70,
              top: 800,
              width: 940,
              padding: "30px 38px 28px",
              borderRadius: 34,
              background: "linear-gradient(160deg, rgba(255,255,255,.16), rgba(255,255,255,.06))",
              backdropFilter: "blur(22px) saturate(140%)",
              border: "1.5px solid rgba(255,255,255,.24)",
              boxShadow: "0 40px 90px -30px rgba(0,0,0,.75)",
              opacity: ramp(f, nabalak - 4, nabalak + 10),
              transform: `translateY(${(1 - ramp(f, nabalak - 4, nabalak + 14)) * 40}px)`,
              fontFamily: F.dev,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 10, height: 34, borderRadius: 4, background: C.gold }} />
              <div style={{ fontWeight: 800, fontSize: 34, color: C.goldHi }}>अदालतको आदेश</div>
              <div style={{ fontWeight: 600, fontSize: 26, color: C.text }}>बारा जिल्ला अदालत</div>
            </div>
            <div style={{ marginTop: 16, fontWeight: 800, fontSize: 52, lineHeight: 1.3, color: "#fff" }}>
              मुद्दा चल्दासम्म दुई नाबालक आरोपितलाई{" "}
              <span style={{ position: "relative", whiteSpace: "nowrap" }}>
                <span style={{ position: "absolute", left: -4, right: -4, top: "14%", bottom: "2%", background: "rgba(232,185,84,.4)", borderRadius: 6, transformOrigin: "left", transform: `scaleX(${ramp(f, jail - 2, jail + 10, ease.inOut)})` }} />
                <span style={{ position: "relative" }}>बाल सुधार गृहमा</span>
              </span>{" "}
              राख्ने आदेश
            </div>
            <div style={{ marginTop: 14, fontWeight: 500, fontSize: 24, color: C.textDim }}>स्रोत: नागरिक (२५ भदौ २०८३) · अनलाइनखबर (२६ भदौ २०८३)</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
