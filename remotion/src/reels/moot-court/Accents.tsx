import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { colors, easeOut, fonts, glass } from "../../brand";

const progress = (frame: number, start: number, duration: number, easing = easeOut) =>
  interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

// "बहस · अंशबण्डा" pill when the example is spoken ("मानौँ, बहस अंशबण्डाबारे छ।").
export const ExampleChip: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const f = useCurrentFrame();
  const p = progress(f, at - 1, 10);
  const out = progress(f, until - 6, 6);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          ...glass,
          position: "absolute",
          top: 1040,
          borderRadius: 999,
          padding: "12px 14px 12px 30px",
          display: "flex",
          alignItems: "center",
          gap: 18,
          fontFamily: fonts.sans,
          fontWeight: 600,
          fontSize: 44,
          color: colors.onInk2,
          opacity: p * (1 - out),
          scale: interpolate(p, [0, 1], [0.8, 1]),
        }}
      >
        बहस
        <span
          style={{
            backgroundColor: colors.brass,
            color: colors.ink950,
            borderRadius: 999,
            padding: "6px 26px 10px",
            fontWeight: 700,
          }}
        >
          अंशबण्डा
        </span>
      </div>
    </AbsoluteFill>
  );
};

// Brass glow ring that sweeps out from the centre between sections.
export const GlowRing: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const p = progress(f, at, 18);
  if (f < at || p >= 1) return null;
  const size = 160 + 2400 * p;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          border: `${Math.max(2, 60 * (1 - p))}px solid rgba(217, 183, 121, ${0.55 * (1 - p)})`,
          boxShadow: `0 0 ${80 * (1 - p)}px rgba(217, 183, 121, ${0.5 * (1 - p)})`,
        }}
      />
    </AbsoluteFill>
  );
};

// Flow of the method, step by step (words from the script), under the note at the end.
const STEPS = ["तर्क", "नजिर खोज", "प्रकरण", "जवाफ"];
const NUMS = ["१", "२", "३", "४"];
export const FlowStrip: React.FC<{ at: number; top: number }> = ({ at, top }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top, display: "flex", alignItems: "center", gap: 10 }}>
        {STEPS.map((s, i) => {
          const p = progress(f, at + i * 7, 10);
          const a = progress(f, at + i * 7 - 4, 8);
          const last = i === STEPS.length - 1;
          return (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {i > 0 ? (
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: colors.brass,
                    color: colors.ink950,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: fonts.sans,
                    fontWeight: 700,
                    fontSize: 26,
                    opacity: a,
                    scale: interpolate(a, [0, 1], [0.4, 1]),
                  }}
                >
                  →
                </div>
              ) : null}
              <div
                style={{
                  ...glass,
                  position: "relative",
                  borderRadius: 22,
                  padding: "14px 24px 18px",
                  fontFamily: fonts.sans,
                  fontWeight: 700,
                  fontSize: 38,
                  whiteSpace: "nowrap",
                  color: last ? colors.ink950 : colors.onInk,
                  backgroundColor: last ? colors.brass : "rgba(255, 255, 255, 0.10)",
                  opacity: p,
                  translate: `0px ${(1 - p) * 24}px`,
                  scale: interpolate(p, [0, 1], [0.85, 1]),
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    top: -16,
                    left: 14,
                    padding: "0 10px 2px",
                    borderRadius: 999,
                    backgroundColor: colors.ink800,
                    border: `1px solid ${colors.brass}`,
                    color: colors.brass,
                    fontSize: 22,
                    fontWeight: 700,
                  }}
                >
                  {NUMS[i]}
                </span>
                {s}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// End card: one glass bar with the official logo, the site address and the site's own tagline.
export const EndCard: React.FC<{ at: number; top: number }> = ({ at, top }) => {
  const f = useCurrentFrame();
  const p = progress(f, at, 14);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          ...glass,
          position: "absolute",
          top,
          width: 900,
          boxSizing: "border-box",
          padding: 18,
          display: "flex",
          alignItems: "center",
          gap: 26,
          opacity: p,
          translate: `0px ${(1 - p) * 30}px`,
        }}
      >
        <div style={{ padding: "14px 20px", borderRadius: 18, backgroundColor: colors.cardWarm }}>
          <Img name="HelloWokil logo" src={staticFile("brand/hello-wokil.png")} style={{ display: "block", width: 220 }} />
        </div>
        <div style={{ fontFamily: fonts.sans, color: colors.onInk }}>
          <div style={{ fontWeight: 700, fontSize: 46 }}>hellowokil.com</div>
          <div style={{ fontWeight: 500, fontSize: 28, color: colors.onInk2, marginTop: 4 }}>नजिर खोज · कानुनी मस्यौदा · मुद्दा व्यवस्थापन</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
