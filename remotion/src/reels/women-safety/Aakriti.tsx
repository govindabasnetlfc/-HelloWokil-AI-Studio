import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { Shot } from "./Footage";
import nepal from "./nepal-outline.json";
import { NewsCard, SRC } from "./News";
import { MemorialFrame, PhotoCard } from "./Photo";
import { at } from "./timing";
import { AttrRow, Backdrop, DemoTag, Hi } from "./ui";

// Aakriti: the verified Nepali reports (Ratopati, Setopati, Onlinekhabar), a श्रद्धाञ्जलि frame, the
// police handout photo of the arrested man (face blurred, eyes barred, never his name), a real Nepal map
// (Natural Earth outline) from Surkhet to Sundhara, the family's words always labelled as theirs,
// and "सहयोग मागेको त…" alone on a steady frame. Frames are ABSOLUTE (the parent passes no offset).
type P = { from: number; end: number };

// ---------- Nepal map (glass) ----------
const NepalMap: React.FC<{ at0: number; surkhet: number; ktm: number; sundhara: number; dead: number; out: number; width?: number }> = ({ at0, surkhet, ktm, sundhara, dead, out, width = 940 }) => {
  const f = useCurrentFrame();
  const inP = ramp(f, at0, at0 + 14);
  const o = interpolate(f, [out - 10, out], [1, 0], clamp);
  const k = (width - 60) / nepal.w;
  const h = nepal.h * k;
  const [sx, sy] = nepal.points.surkhet;
  const [kx, ky] = nepal.points.kathmandu;
  const arc = ramp(f, ktm - 6, ktm + 18, ease.inOut);
  // quadratic arc Surkhet → Kathmandu
  const cx = (sx + kx) / 2;
  const cy = Math.min(sy, ky) - 120;
  const pt = (t: number) => [(1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * kx, (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ky];
  const N = 40;
  const pts = Array.from({ length: Math.max(2, Math.round(N * arc)) }, (_, i) => pt((i / (N - 1)) * 1)).slice(0, Math.max(2, Math.round(N * arc)));
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const sP = ramp(f, surkhet - 2, surkhet + 10);
  const kP = ramp(f, sundhara - 2, sundhara + 10);
  const ring = (f - sundhara) % 40;
  const deadP = ramp(f, dead, dead + 20);
  return (
    <div
      style={{
        width,
        padding: "26px 30px 22px",
        borderRadius: 34,
        background: "linear-gradient(160deg, rgba(255,255,255,.14), rgba(255,255,255,.05))",
        backdropFilter: "blur(22px) saturate(140%)",
        border: "1.5px solid rgba(255,255,255,.22)",
        boxShadow: "0 40px 90px -30px rgba(0,0,0,.75), inset 0 1px 0 rgba(255,255,255,.22)",
        opacity: inP * o,
        transform: `translateY(${(1 - inP) * 40}px)`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: F.dev, marginBottom: 6 }}>
        <div style={{ fontWeight: 800, fontSize: 32, color: C.goldHi }}>नेपाल</div>
        <div style={{ fontWeight: 600, fontSize: 22, color: C.textDim }}>लिम्पियाधुरा, लिपुलेक, कालापानीसहित</div>
      </div>
      <svg width={width - 60} height={h} viewBox={`0 0 ${nepal.w} ${nepal.h}`} style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id="np-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1b2d55" />
            <stop offset="1" stopColor="#101d3b" />
          </linearGradient>
        </defs>
        {/* Nepal's official map (2077): Limpiyadhura–Lipulekh–Kalapani included. Strokes first, fills
            on top, so the seam between the two shapes is hidden and only the outer border shows. */}
        <path d={nepal.path} fill="none" stroke="rgba(255,226,160,.75)" strokeWidth={4.4} strokeLinejoin="round" />
        <path d={nepal.claim} fill="none" stroke="rgba(255,226,160,.75)" strokeWidth={4.4} strokeLinejoin="round" />
        <path d={nepal.path} fill="url(#np-fill)" />
        <path d={nepal.claim} fill="url(#np-fill)" />
        {arc > 0 && <path d={d} fill="none" stroke={C.goldHi} strokeWidth={4} strokeDasharray="10 9" strokeLinecap="round" />}
        {/* Surkhet */}
        <g opacity={sP} transform={`translate(${sx} ${sy})`}>
          <circle r={11} fill={C.goldHi} stroke="#0b1428" strokeWidth={3} />
          <text x={0} y={-24} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={34} fill="#fff">
            सुर्खेत
          </text>
        </g>
        {/* Kathmandu / Sundhara */}
        <g opacity={kP} transform={`translate(${kx} ${ky})`}>
          {f >= sundhara && deadP < 1 && <circle r={12 + ring * 0.9} fill="none" stroke={C.goldHi} strokeOpacity={(1 - ring / 40) * (1 - deadP)} strokeWidth={3} />}
          <circle r={13} fill={interpolate(deadP, [0, 1], [0, 1]) > 0.5 ? "#fff" : C.goldHi} stroke="#0b1428" strokeWidth={3} />
          <rect x={-150} y={30} width={300} height={70} rx={14} fill="rgba(6,11,24,.78)" stroke="rgba(255,226,160,.5)" />
          <text x={0} y={76} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={36} fill="#fff">
            सुन्धारा, काठमाडौं
          </text>
        </g>
      </svg>
    </div>
  );
};

// ---------- the scene ----------
export const Aakriti: React.FC<P> = ({ from, end }) => {
  const f = useCurrentFrame();
  const surkhet = at("सुर्खेतकी");
  const age = at("१९");
  const ktm = at("काठमाडौंको");
  const sundhara = at("सुन्धारामा");
  const dead = at("ज्यान गयो");
  const family = at("परिवारका अनुसार");
  const fake = at("नक्कली भिडियो");
  const threat = at("धम्की");
  const arrest = at("एक युवक");
  const pakrau = at("पक्राउ");
  const but = at("तर परिवारको");
  const gunaso = at("परिवारको गुनासो");
  const guhar = at("गुहार");
  const help = at("सहयोग मागेको");
  const alive = at("जिउँदै");

  const A = from; // reports + map
  const B = family - 10; // footage + family's words
  const Cc = but - 6; // complaint
  const D = help - 8; // steady line

  return (
    <AbsoluteFill>
      {/* A: the reports and the map */}
      {f < B + 2 && (
        <AbsoluteFill>
          <Backdrop glow="rgba(120,150,230,.12)" y={30} />
          <div style={{ position: "absolute", left: 70, top: 210 }}>
            <NewsCard slug="ratopati-hatya" src={SRC.ratopatiHatya} at={A + 2} out={B + 2} width={940} marks={[["सुन्धाराको होटलमा", sundhara]]} maxH={330} />
          </div>
          <div style={{ position: "absolute", left: 70, top: 640 }}>
            <NewsCard slug="ratopati-hatya-line" src={SRC.ratopatiHatya} label={false} at={surkhet - 4} out={age + 14} width={940} marks={[["सुर्खेत", surkhet], ["१९ वर्षीय आकृति शाह", age]]} maxH={300} />
          </div>
          <div style={{ position: "absolute", left: 70, top: 640 }}>
            <NepalMap at0={ktm - 8} surkhet={ktm - 6} ktm={ktm} sundhara={sundhara} dead={dead} out={B + 2} />
          </div>
          {/* Aakriti: a श्रद्धाञ्जलि frame (no published photo of her yet: a plain silhouette, labelled),
              which then sits small in the map's empty top-right corner */}
          <div style={{ position: "absolute", left: 280, top: 600 }}>
            <MemorialFrame at={age + 8} out={B + 2} width={520} name="आकृति शाह" sub="१९ वर्ष · सुर्खेत" photo="reels/women-safety/photos/aakriti.jpg" credit="फोटो: सामाजिक सञ्जाल" shrinkAt={ktm - 10} thumb={{ x: 470, y: 120, scale: 0.4 }} />
          </div>
        </AbsoluteFill>
      )}

      {/* B: real Sundhara-area footage (file footage, not the incident) + the family's words */}
      {f >= B - 2 && f < Cc + 4 && (
        <AbsoluteFill style={{ opacity: ramp(f, B - 2, B + 8) * interpolate(f, [Cc - 4, Cc + 4], [1, 0], clamp) }}>
          <Sequence from={B - 2} layout="none">
            <Shot name="kathmandu-dharahara-sundhara-junction-vertical" dur={Cc - B} from={0.5} zoom={[1.08, 1.16]} grade="contrast(1.05) saturate(.55) brightness(.6) blur(2px)" />
          </Sequence>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,5,11,.82) 0%, rgba(2,5,11,.55) 40%, rgba(2,5,11,.82) 100%)" }} />
          <div style={{ position: "absolute", left: 44, top: 1470 }}>
            <DemoTag at={B + 6}>सुन्धारा क्षेत्र · फाइल फुटेज (Pexels), घटनाको दृश्य होइन</DemoTag>
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 250, opacity: interpolate(f, [arrest - 8, arrest], [1, 0], clamp) }}>
            <AttrRow label="परिवारका अनुसार" at={family} textAt={family + 10} size={60}>
              उनलाई <Hi at={fake}>नक्कली भिडियो</Hi> सार्वजनिक गर्ने <Hi at={threat} color="rgba(227,20,31,.45)">धम्की</Hi> आइरहेको थियो
            </AttrRow>
          </div>
          {/* the sister's claim, as Setopati reported it (the accused's name is covered in the file) */}
          <div style={{ position: "absolute", left: 70, top: 740 }}>
            <NewsCard slug="sp-aakriti-ai-video-line" src={SRC.spAakriti} at={fake + 6} out={arrest} width={940} marks={[["एआईबाट बनाइएका भिडिओ", fake + 10], ["ब्ल्याकमेल", threat]]} />
          </div>
          {/* "एक युवक पक्राउ परे": the headline, then his photo from social media (eyes covered by a bar baked into the file) */}
          <div style={{ position: "absolute", left: 70, top: 230 }}>
            <NewsCard slug="ratopati-hatya" src={SRC.ratopatiHatya} at={arrest - 4} out={Cc + 4} width={940} marks={[["युवक पक्राउ", pakrau]]} maxH={330} />
          </div>
          <div style={{ position: "absolute", left: 260, top: 620 }}>
            <PhotoCard
              src="reels/women-safety/photos/accused-eyes-covered.jpg"
              at={arrest + 4}
              out={Cc + 4}
              width={560}
              height={600}
              pos="50% 22%"
              zoom={[1.02, 1.08]}
              name="पक्राउ परेका युवक"
              sub="आरोपित · आँखा छोपिएको"
              credit="फोटो: सामाजिक सञ्जाल"
              tone="red"
              tilt={-1.2}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* C: the family's complaint (and the police response, for fairness) */}
      {f >= Cc - 4 && f < D + 6 && (
        <AbsoluteFill style={{ opacity: ramp(f, Cc - 4, Cc + 6) * interpolate(f, [D - 4, D + 6], [1, 0], clamp) }}>
          <Backdrop glow="rgba(227,20,31,.10)" y={30} />
          <div style={{ position: "absolute", left: 70, top: 200 }}>
            <NewsCard slug="ratopati-gunaso" src={SRC.ratopatiGunaso} at={Cc} width={940} marks={[["परिवारको गुनासो", gunaso], ["चासो नदेखाउँदा", guhar]]} />
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 660 }}>
            <AttrRow label="परिवारको गुनासो" tone="red" at={gunaso} textAt={guhar - 4} size={58}>
              गुहार माग्दा <Hi at={at("समयमै")} color="rgba(227,20,31,.45)">समयमै मद्दत पाइएन</Hi>
            </AttrRow>
          </div>
          {/* the relatives' complaint AND the police's claim, in one real paragraph */}
          <div style={{ position: "absolute", left: 70, top: 930 }}>
            <NewsCard slug="ok-sundhara-phone" src={SRC.okSundhara} at={guhar + 2} width={940} marks={[["फोन नउठेको", at("मद्दत")]]} />
          </div>
        </AbsoluteFill>
      )}

      {/* D: steady frame, one clean line */}
      {f >= D - 4 && (
        <AbsoluteFill style={{ opacity: ramp(f, D - 4, D + 8) * interpolate(f, [end - 6, end], [1, 0], clamp) }}>
          <Sequence from={D - 4} layout="none">
            <Shot name="kathmandu-dharahara-skyline-dark-clouds" dur={1} from={2} zoom={[1.06, 1.06]} freezeAt={0} grade="contrast(1.05) saturate(.35) brightness(.5)" objectPosition="50% 50%" />
          </Sequence>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,5,11,.55), rgba(2,5,11,.35) 45%, rgba(2,5,11,.7))" }} />
          <div style={{ position: "absolute", left: 80, right: 80, top: 760, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 76, lineHeight: 1.3, color: "#fff", textShadow: "0 8px 40px rgba(0,0,0,.6)" }}>
            <div style={{ opacity: ramp(f, help - 2, help + 10) }}>सहयोग मागेको त</div>
            <div style={{ opacity: ramp(f, at("आकृति", 2) - 2, at("आकृति", 2) + 10) }}>
              आकृति <span style={{ color: ramp(f, alive, alive + 8) > 0.5 ? C.goldHi : "#fff" }}>जिउँदै हुँदा</span> हो नि।
            </div>
          </div>
          <div style={{ position: "absolute", left: 44, top: 1470 }}>
            <DemoTag at={D + 6}>काठमाडौं · फाइल फुटेज (Pexels)</DemoTag>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
