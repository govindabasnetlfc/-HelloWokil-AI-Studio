import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Shot } from "../safe-nepal/media";
import { Flash } from "../traffic-jam/Chrome";
import { ease, rand, ramp } from "../traffic-jam/theme";
import { Chip, F, Hit, P, Pop, Rise } from "./kit";
import { People } from "./Props";
import { at } from "./timing";

// S08 the turn ("हामीले कति आशाले जिताएर पठाएका हौँ।"): warm Kathmandu morning (Pexels), fictional
// voters, an ink-marked finger, and "आशा · विश्वास · परिवर्तन".
export const hopeCues = () => ({
  hamile: at("हामीले कति"),
  aasha: at("आशाले"),
  jitaera: at("जिताएर"),
  pathaeka: at("पठाएका"),
  end: at("सस्तो publicity"),
});

const InkFinger: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  const p = ramp(f, a, a + 14, ease.out);
  return (
    <svg width={220} height={300} viewBox="0 0 220 300" style={{ opacity: p, transform: `translateY(${(1 - p) * 60}px) rotate(-8deg)` }}>
      <path d="M 70 300 L 70 120 C 70 96 104 96 104 120 L 104 60 C 104 28 146 28 146 60 L 146 190 C 170 170 200 180 196 206 C 186 250 160 300 130 300 Z" fill="#c98d64" />
      <path d="M 104 60 C 104 28 146 28 146 60 L 146 120 L 104 120 Z" fill="rgba(0,0,0,.08)" />
      <path d="M 110 52 C 112 38 138 38 140 52 L 140 70 C 130 74 118 74 110 70 Z" fill="#3b2a7a" />
      <path d="M 116 56 L 134 56" stroke="#6c5ad6" strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
};

export const Hope: React.FC = () => {
  const c = hopeCues();
  const words: [string, number][] = [
    ["आशा", c.aasha],
    ["विश्वास", c.jitaera],
    ["परिवर्तन", c.pathaeka],
  ];
  return (
    <AbsoluteFill>
      <Shot src="emergency-response/kathmandu-aerial-rooftops-hills-morning.mp4" dur={c.end - c.hamile + 12} from={2} grade="warm" zoom={[1.08, 1.16]} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(40,20,8,.5) 0%, rgba(40,20,8,.15) 40%, rgba(8,8,12,.85) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(70% 40% at 50% 38%, rgba(255,190,110,.28), rgba(0,0,0,0) 70%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        {words.map(([w, a], i) => (
          <Rise key={w} at={a} dur={14} dy={90}>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 150, lineHeight: 1.12, color: i === 2 ? "#ffd9a0" : "#fffdf8", textShadow: "0 10px 50px rgba(0,0,0,.55)" }}>{w}</div>
          </Rise>
        ))}
      </div>
      <div style={{ position: "absolute", right: 70, top: 1000 }}>
        <InkFinger at={c.hamile + 4} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 330, height: 380 }}>
        <People at={c.hamile + 2} />
      </div>
      <div style={{ position: "absolute", left: 44, top: 1230, fontFamily: F.dev, fontWeight: 600, fontSize: 21, color: "rgba(255,255,255,.75)" }}>काठमाडौं (Pexels) · मतदाता: चित्रण</div>
    </AbsoluteFill>
  );
};

// S09 the system ("सस्तो publicity stunt होइन, यस्तो system बनाइदिनुस्, जहाँ अस्पताल सफा हुन गृहमन्त्री नै
// बिरामी भएर भर्ना हुन नपरोस्।"): camera flashes on a photo-op, then an original 2D hospital that runs on
// a system (inspection, cleaning schedule, supervision, complaint QR, accountable management) turning
// from neglected to clean for an ordinary family, then the hero lines.
export const systemCues = () => ({
  sasto: at("सस्तो"),
  publicity: at("publicity"),
  stunt: at("stunt"),
  hoina: at("होइन,"),
  yasto: at("यस्तो system"),
  system: at("system"),
  banaidinus: at("बनाइदिनुस्,"),
  jaha: at("जहाँ अस्पताल"),
  aspatal: at("अस्पताल सफा"),
  safa: at("सफा हुन"),
  grihamantri: at("गृहमन्त्री नै"),
  birami: at("बिरामी"),
  bharna: at("भर्ना"),
  naparos: at("नपरोस्।"),
  end: at("हामीले सत्ता"),
});

const Viewfinder: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const f = useCurrentFrame();
  const o = ramp(f, a, a + 6) * (1 - ramp(f, b - 6, b));
  const L = 90;
  const st = { stroke: "#fff", strokeWidth: 8, fill: "none" };
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o }}>
      <path d={`M 80 ${300 + L} L 80 300 L ${80 + L} 300`} {...st} />
      <path d={`M ${1000 - L} 300 L 1000 300 L 1000 ${300 + L}`} {...st} />
      <path d={`M 80 ${1450 - L} L 80 1450 L ${80 + L} 1450`} {...st} />
      <path d={`M ${1000 - L} 1450 L 1000 1450 L 1000 ${1450 - L}`} {...st} />
      <circle cx={130} cy={360} r={14} fill={P.red} opacity={Math.floor(f / 8) % 2 ? 1 : 0.3} />
      <text x={158} y={372} fontFamily={F.en} fontWeight={800} fontSize={34} fill="#fff">
        REC
      </text>
    </svg>
  );
};

// The illustrated hospital (front cross-section): three floors, a red-cross sign, an entrance with an
// ordinary family walking in, a cleaner, a supervisor with a clipboard and the system's boards.
export const Hospital: React.FC<{ clean: number; t: number }> = ({ clean, t }) => {
  const dirt = 1 - clean;
  return (
    <svg width={1080} height={1150} viewBox="0 0 1080 1150">
      <defs>
        <linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={clean > 0.5 ? "#bcd9f0" : "#8d96a4"} />
          <stop offset="1" stopColor={clean > 0.5 ? "#eaf3fa" : "#b3b6bb"} />
        </linearGradient>
      </defs>
      <rect width={1080} height={1150} fill="url(#hsky)" />
      {/* building */}
      <rect x={90} y={170} width={900} height={780} rx={10} fill="#f1ebe0" stroke="#c9bfae" strokeWidth={4} />
      <rect x={90} y={170} width={900} height={60} fill="#2a6f6a" />
      <rect x={430} y={92} width={220} height={96} rx={14} fill="#fff" stroke="#2a6f6a" strokeWidth={6} />
      <path d="M 520 110 L 560 110 L 560 132 L 582 132 L 582 162 L 560 162 L 560 184 L 520 184 L 520 162 L 498 162 L 498 132 L 520 132 Z" fill={P.red} transform="translate(-12 -4) scale(1.0)" />
      <text x={540} y={214} fontFamily={F.dev} fontWeight={800} fontSize={34} fill="#fff" textAnchor="middle">
        सरकारी अस्पताल
      </text>
      {/* windows, three floors */}
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4, 5].map((cI) => (
          <rect key={`${r}${cI}`} x={130 + cI * 140} y={270 + r * 190} width={100} height={120} rx={8} fill={clean > 0.5 ? "#cfe6f4" : "#9ea9b0"} stroke="#c9bfae" strokeWidth={4} />
        )),
      )}
      {/* stains (fade out as the system runs) */}
      {Array.from({ length: 14 }).map((_, i) => (
        <ellipse key={i} cx={120 + rand(i * 3.3) * 840} cy={250 + rand(i * 5.1) * 640} rx={28 + rand(i) * 40} ry={16 + rand(i * 2) * 24} fill="#7a6a4a" opacity={0.28 * dirt} />
      ))}
      {/* entrance */}
      <rect x={440} y={790} width={200} height={160} rx={10} fill="#2b4a62" />
      <rect x={455} y={805} width={80} height={145} fill={clean > 0.5 ? "#d9eef8" : "#5d6f7c"} />
      <rect x={545} y={805} width={80} height={145} fill={clean > 0.5 ? "#d9eef8" : "#5d6f7c"} />
      <rect x={0} y={950} width={1080} height={200} fill={clean > 0.5 ? "#c9ced3" : "#8f8a7e"} />
      {Array.from({ length: 8 }).map((_, i) => (
        <path key={i} d={`M ${80 + i * 130} ${1000 + (i % 2) * 40} q 20 -10 40 0`} stroke="#6b5a3a" strokeWidth={6} fill="none" opacity={0.6 * dirt} />
      ))}
      {/* the family walking in (from behind) */}
      <g transform={`translate(${300 + Math.min(1, t / 120) * 120} 880)`}>
        <ellipse cx={0} cy={0} rx={22} ry={26} fill="#1c1a1f" />
        <path d="M -40 120 C -40 50 -30 30 0 30 C 30 30 40 50 40 120 Z" fill="#7a3b52" />
        <ellipse cx={70} cy={10} rx={20} ry={24} fill="#cfd2d6" />
        <path d="M 36 124 C 36 60 46 40 70 40 C 94 40 104 60 104 124 Z" fill="#3c5a80" />
        <line x1={110} y1={60} x2={128} y2={124} stroke="#8a6a43" strokeWidth={6} />
      </g>
      {/* cleaner with a mop (in uniform, respected) */}
      <g transform="translate(800 860)">
        <circle cx={0} cy={0} r={22} fill="#9a6040" />
        <path d="M -36 110 C -36 50 -26 28 0 28 C 26 28 36 50 36 110 Z" fill="#2a8c7a" />
        <path d="M 30 40 L 70 120" stroke="#8a6a43" strokeWidth={7} />
        <path d="M 58 116 C 70 136 96 136 100 122 Z" fill="#d9d4c3" />
      </g>
      {/* supervisor with a clipboard */}
      <g transform="translate(200 860)">
        <circle cx={0} cy={0} r={22} fill="#b77b55" />
        <path d="M -36 110 C -36 50 -26 28 0 28 C 26 28 36 50 36 110 Z" fill="#33415c" />
        <rect x={20} y={46} width={34} height={44} rx={4} fill="#fff" stroke="#999" strokeWidth={3} />
      </g>
      {/* sparkles once clean */}
      {clean > 0.6
        ? Array.from({ length: 10 }).map((_, i) => {
            const k = ((t + i * 9) % 40) / 40;
            return <path key={i} d="M 0 -14 L 4 -4 L 14 0 L 4 4 L 0 14 L -4 4 L -14 0 L -4 -4 Z" fill="#fff" opacity={(1 - k) * (clean - 0.6) * 2.5} transform={`translate(${140 + rand(i * 7) * 800} ${260 + rand(i * 11) * 600}) scale(${0.6 + k})`} />;
          })
        : null}
    </svg>
  );
};

const BOARDS: [string, string][] = [
  ["नियमित निरीक्षण", "✓"],
  ["सरसफाइ तालिका", "✓"],
  ["सुपरिवेक्षण", "✓"],
  ["गुनासो QR", "✓"],
  ["व्यवस्थापन जवाफदेही", "✓"],
];

export const SystemScene: React.FC = () => {
  const f = useCurrentFrame();
  const c = systemCues();
  const toB = ramp(f, c.yasto - 6, c.yasto + 6, ease.inOut);
  const clean = ramp(f, c.system + 6, c.jaha, ease.inOut);
  const hero = ramp(f, c.jaha - 4, c.jaha + 8, ease.out);
  const last = ramp(f, c.naparos + 4, c.naparos + 12, ease.out);
  const strike = ramp(f, c.hoina, c.hoina + 8, ease.out);
  return (
    <AbsoluteFill style={{ background: P.night }}>
      {/* A: the photo-op */}
      {toB < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - toB, background: "radial-gradient(70% 45% at 50% 45%, #2a1c22 0%, #05060b 80%)" }}>
          <Viewfinder a={c.sasto - 4} b={c.yasto} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center" }}>
            <Hit text="सस्तो" at={c.sasto} size={110} color="#ffb4ae" />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ position: "relative" }}>
              <Hit text="publicity" at={c.publicity} size={150} font={F.en} color="#fff" />
            </div>
            <div style={{ position: "relative" }}>
              <Hit text="stunt" at={c.stunt} size={170} font={F.en} color="#fff" />
              <div style={{ position: "absolute", left: -30, right: -30, top: "52%", height: 22, background: P.red, transform: `scaleX(${strike}) rotate(-6deg)`, transformOrigin: "0 50%", borderRadius: 11, boxShadow: `0 0 30px ${P.red}` }} />
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1240, display: "flex", justifyContent: "center" }}>
            <Pop at={c.hoina}>
              <Chip tone="red" size={64}>होइन</Chip>
            </Pop>
          </div>
          <Flash at={c.publicity} color="#fff" max={0.7} dur={6} />
          <Flash at={c.stunt} color="#fff" max={0.6} dur={6} />
        </AbsoluteFill>
      ) : null}

      {/* B + C: the hospital that runs on a system */}
      {toB > 0 ? (
        <AbsoluteFill style={{ opacity: toB }}>
          <div style={{ position: "absolute", left: 0, top: 230, transform: `scale(${1.0 + 0.06 * ramp(f, c.yasto, c.end, ease.inOut)})`, transformOrigin: "50% 70%", filter: hero > 0 ? `brightness(${1 - hero * 0.45}) blur(${hero * 3}px)` : undefined }}>
            <Hospital clean={clean} t={f - c.yasto} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, opacity: 1 - hero }}>
            <Rise at={c.yasto} dur={10}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: "#fff" }}>यस्तो</div>
            </Rise>
            <Pop at={c.system}>
              <div style={{ padding: "2px 30px 10px", borderRadius: 20, background: P.green, fontFamily: F.en, fontWeight: 800, fontSize: 76, color: "#fff" }}>SYSTEM</div>
            </Pop>
          </div>
          {/* the system's boards */}
          <div style={{ position: "absolute", left: 40, top: 1180, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, opacity: 1 - hero }}>
            {BOARDS.map(([t, m], i) => (
              <Pop key={t} at={c.system + 4 + i * 5}>
                <Chip tone="white" size={32}>
                  <span style={{ color: P.green, marginRight: 10 }}>{m}</span>
                  {t}
                </Chip>
              </Pop>
            ))}
          </div>
          <div style={{ position: "absolute", right: 46, top: 1120, fontFamily: F.dev, fontWeight: 600, fontSize: 21, color: "rgba(14,26,51,.6)", opacity: 1 - hero }}>चित्रण</div>
          {/* C: hero lines */}
          {hero > 0 ? (
            <div style={{ position: "absolute", left: 40, right: 40, top: 520 - last * 120, textAlign: "center", opacity: hero }}>
              <Rise at={c.aspatal} dur={12}>
                <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 104, lineHeight: 1.1, color: "#fff", textShadow: "0 10px 40px rgba(0,0,0,.7)" }}>अस्पताल सफा हुन</div>
              </Rise>
              <Rise at={c.grihamantri} dur={12}>
                <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 96, lineHeight: 1.12, color: "#fff", textShadow: "0 10px 40px rgba(0,0,0,.7)" }}>
                  <span style={{ color: "#ff6a60" }}>गृहमन्त्री नै</span>
                </div>
              </Rise>
              <Rise at={c.birami} dur={12}>
                <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 96, lineHeight: 1.12, color: "#fff", textShadow: "0 10px 40px rgba(0,0,0,.7)" }}>बिरामी हुनुपर्ने?</div>
              </Rise>
            </div>
          ) : null}
          {last > 0 ? (
            <div style={{ position: "absolute", left: 40, right: 40, top: 1060, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: last, transform: `scale(${0.9 + 0.1 * last})` }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 70, color: "#fff" }}>व्यक्ति होइन,</div>
              <div style={{ padding: "4px 34px 14px", borderRadius: 24, background: P.green, fontFamily: F.dev, fontWeight: 800, fontSize: 84, color: "#fff", boxShadow: `0 20px 60px -10px rgba(31,157,97,.7)` }}>
                <span style={{ fontFamily: F.en }}>SYSTEM</span> सुधारौँ।
              </div>
            </div>
          ) : null}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

