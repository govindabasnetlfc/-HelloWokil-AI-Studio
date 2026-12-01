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

// End card: the official logo and the site address.
export const EndCard: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const p = progress(f, at, 12);
  const url = progress(f, at + 8, 12);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 1060,
          padding: "22px 36px",
          borderRadius: 24,
          backgroundColor: colors.cardWarm,
          boxShadow: "0 28px 60px -24px rgba(4,10,24,.6)",
          opacity: p,
          translate: `0px ${(1 - p) * 30}px`,
        }}
      >
        <Img name="HelloWokil logo" src={staticFile("brand/hello-wokil.png")} style={{ display: "block", width: 330 }} />
      </div>
      <div
        style={{
          ...glass,
          position: "absolute",
          top: 1300,
          borderRadius: 999,
          padding: "12px 34px 16px",
          fontFamily: fonts.sans,
          fontWeight: 600,
          fontSize: 42,
          color: colors.onInk,
          opacity: url,
          translate: `0px ${(1 - url) * 20}px`,
        }}
      >
        hellowokil.com
      </div>
    </AbsoluteFill>
  );
};
