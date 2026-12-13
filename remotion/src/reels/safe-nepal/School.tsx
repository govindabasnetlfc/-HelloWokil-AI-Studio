import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { FOOT } from "./assets";
import { Hit, K, Label, SpokenLine } from "./kit";
import { Shade, ShotAt } from "./media";
import { at } from "./timing";

// S08 ("School मा Algebra को formula…" – "कसले सिकायो?"): a real chalk shot, then our board: the formula
// everyone memorised is wiped, and REJECTION / CONSENT / RESPECT are written in its place.
export const schoolCues = () => ({
  school: at("School मा"),
  algebra: at("Algebra"),
  formula: at("formula"),
  kantha: at("कण्ठ"),
  garaiyo: at("गराइयो"),
  tara: at("तर rejection"),
  rejection: at("rejection"),
  consent: at("consent अनि"),
  rel: at("relationship"),
  hudaima: at("हुँदैमा"),
  kasaiko: at("कसैको"),
  sharir: at("शरीरमाथि"),
  adhikar: at("अधिकार"),
  hudaina: at("हुँदैन"),
  bhanera: at("भनेर कसले"),
  kasle: at("कसले"),
  sikayo: at("सिकायो?"),
  end: at("अमेरिकाका"),
});

const ChalkDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="sn-chalk" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves={2} seed={3} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={5} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.2 1.7" result="mask" />
      <feComposite in="d" in2="mask" operator="in" />
    </filter>
  </svg>
);

// chalk text written left→right with a chalk tip at the edge
const Chalk: React.FC<{ at: number; dur?: number; children: React.ReactNode; size: number; color?: string; font?: string; style?: React.CSSProperties; erase?: number }> = ({ at: a, dur = 16, children, size, color = "#f4f1e8", font = F.en, style, erase }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = ramp(f, a, a + dur, ease.inOut);
  const e = erase != null ? ramp(f, erase, erase + 8, ease.inOut) : 0;
  return (
    <div style={{ position: "relative", display: "inline-block", ...style }}>
      <div
        style={{
          fontFamily: font,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.15,
          color,
          filter: "url(#sn-chalk)",
          clipPath: `inset(-20% ${(1 - p) * 100}% -20% ${e * 100}%)`,
          opacity: 0.94,
          whiteSpace: "nowrap",
          textShadow: "0 0 2px rgba(255,255,255,.35)",
        }}
      >
        {children}
      </div>
    </div>
  );
};

const Board: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: "#3b2a1c" }}>
    <AbsoluteFill style={{ inset: 26, borderRadius: 10, background: "radial-gradient(90% 70% at 50% 40%, #2f5442 0%, #23402f 55%, #1a3024 100%)", boxShadow: "inset 0 0 120px rgba(0,0,0,.55)" }}>
      {/* old chalk smudges */}
      <AbsoluteFill style={{ background: "radial-gradient(40% 12% at 30% 30%, rgba(255,255,255,.05), rgba(0,0,0,0)), radial-gradient(35% 10% at 70% 62%, rgba(255,255,255,.045), rgba(0,0,0,0)), radial-gradient(50% 8% at 50% 84%, rgba(255,255,255,.04), rgba(0,0,0,0))" }} />
      {children}
    </AbsoluteFill>
  </AbsoluteFill>
);

export const School: React.FC = () => {
  const f = useCurrentFrame();
  const c = schoolCues();
  const boardFrom = c.formula - 4;
  const wipe = ramp(f, c.tara - 2, c.rejection + 2, ease.inOut);
  const qFrom = c.kasle - 4;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: K.ink }}>
      <ChalkDefs />
      {/* real chalk on a real board */}
      {FOOT.chalk ? <ShotAt a={c.school - 6} b={boardFrom + 4} src={FOOT.chalk} grade="warm" zoom={[1.25, 1.4]} pos="40% 50%" from={1} /> : null}
      {f < boardFrom + 4 ? (
        <>
          <Shade top={0.35} bottom={0.75} />
          <div style={{ position: "absolute", top: 1180, left: 50, right: 50 }}>
            <SpokenLine
              words={[
                ["School", c.school],
                ["मा", c.school + 6],
                ["Algebra", c.algebra],
                ["को", c.algebra + 10],
              ]}
              size={104}
            />
          </div>
        </>
      ) : null}

      {f >= boardFrom ? (
        <AbsoluteFill style={{ opacity: ramp(f, boardFrom, boardFrom + 6) }}>
          <Board>
            {/* the formula, then the eraser */}
            <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center" }}>
              <Chalk at={c.formula} dur={18} size={104} erase={c.tara - 2}>
                (a+b)² = a² + 2ab + b²
              </Chalk>
            </div>
            {f >= c.kantha && f < c.tara + 4 ? (
              <div style={{ position: "absolute", top: 500, left: 0, right: 0, textAlign: "center", opacity: 1 - wipe }}>
                <Chalk at={c.kantha} dur={10} size={70} color="#ffd36b" font={F.dev}>
                  ✓ कण्ठ गराइयो
                </Chalk>
              </div>
            ) : null}
            {f >= c.tara - 2 && f < c.rejection + 6 ? (
              <div
                style={{
                  position: "absolute",
                  top: 300,
                  left: -260 + wipe * 1400,
                  width: 220,
                  height: 330,
                  borderRadius: 26,
                  background: "linear-gradient(180deg,#6b4a2e 0 30%, #e9e1cf 30% 100%)",
                  boxShadow: "0 20px 40px rgba(0,0,0,.4)",
                  transform: "rotate(-8deg)",
                }}
              />
            ) : null}
            {/* what was never on the board */}
            <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <Chalk at={c.rejection} dur={12} size={120} color="#ff9b8f">
                REJECTION
              </Chalk>
              <Chalk at={c.consent} dur={12} size={120} color="#fff3c4">
                CONSENT
              </Chalk>
              <Chalk at={c.rel} dur={12} size={120} color="#9ff0c0">
                RESPECT
              </Chalk>
            </div>
            {f >= c.rel ? (
              <div style={{ position: "absolute", top: 800, left: 70, right: 70, textAlign: "center" }}>
                <SpokenLine
                  words={[
                    ["relationship", c.rel],
                    ["मा", c.rel + 9],
                    ["हुँदैमा", c.hudaima],
                    ["कसैको", c.kasaiko],
                    ["शरीरमाथि", c.sharir],
                    ["अधिकार", c.adhikar],
                    ["हुँदैन", c.hudaina],
                  ]}
                  size={74}
                  color="#f4f1e8"
                  hi={{ अधिकार: "#ffd36b", हुँदैन: "#ff9b8f" }}
                  weight={700}
                />
              </div>
            ) : null}
          </Board>
          <div style={{ position: "absolute", left: 44, bottom: 120 }}>
            <Label at={boardFrom}>चित्रण</Label>
          </div>
        </AbsoluteFill>
      ) : null}

      {/* "कसले सिकायो?" over a real classroom */}
      {f >= qFrom ? (
        <AbsoluteFill style={{ opacity: ramp(f, qFrom, qFrom + 6) }}>
          {FOOT.teacher ? <ShotAt a={qFrom} b={c.end + 4} src={FOOT.teacher} grade="warm" zoom={[1.12, 1.2]} pos="45% 40%" /> : null}
          <Shade top={0.4} bottom={0.65} />
          <AbsoluteFill style={{ background: "rgba(14,26,51,.35)" }} />
          <div style={{ position: "absolute", top: 640, left: 0, right: 0, textAlign: "center" }}>
            <Hit text="कसले" at={c.kasle} size={190} />
          </div>
          <div style={{ position: "absolute", top: 870, left: 0, right: 0, textAlign: "center" }}>
            <Hit text="सिकायो?" at={c.sikayo} size={210} color={K.goldHi} ring />
          </div>
          <div style={{ position: "absolute", left: 44, bottom: 120 }}>
            <Label at={qFrom}>प्रतीकात्मक दृश्य</Label>
          </div>
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [c.end - 4, c.end + 2], [0, 0.9], clamp) }} />
    </AbsoluteFill>
  );
};
