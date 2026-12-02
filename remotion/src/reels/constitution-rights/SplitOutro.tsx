import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { colors, fonts } from "../../brand";
import type { TimedWord } from "../narration-timing";
import { OUTRO_FRAMES, pop, ramp, rampIO } from "./layout";

// The last 180 frames. No 6 s split-motion outro exists in the project, so this is the
// fallback: the last screen splits from the middle (top half up, bottom half down) and
// reveals the original logo, then "यस्तै कानुनी कुरा बुझ्न" with the voice, then
// "Follow HelloWokil" settles and the like icon is tapped once.
const LOGO_W = 640; // official PNG 1320x798, ratio kept
const LOGO_TOP = 600;

export const SplitHalves: React.FC<{ f: number; at: number; children: React.ReactNode }> = ({ f, at, children }) => {
  const split = rampIO(f, at, at + 16);
  if (split >= 1) return null;
  return (
    <>
      <AbsoluteFill style={{ clipPath: "inset(0 0 50% 0)", translate: `0px ${-split * 1000}px` }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: "inset(50% 0 0 0)", translate: `0px ${split * 1000}px` }}>{children}</AbsoluteFill>
    </>
  );
};

const Heart: React.FC<{ filled: number }> = ({ filled }) => (
  <svg viewBox="0 0 48 44" width={64} height={58}>
    <path
      d="M24 41 C10 31 3 23 3 14 C3 7.5 8 3 14 3 C18.5 3 22 5.5 24 9 C26 5.5 29.5 3 34 3 C40 3 45 7.5 45 14 C45 23 38 31 24 41 Z"
      fill={filled > 0.5 ? colors.seal : "none"}
      stroke={filled > 0.5 ? colors.seal : colors.heading}
      strokeWidth={4}
      strokeLinejoin="round"
    />
  </svg>
);

export const SplitOutro: React.FC<{ f: number; at: number; words: TimedWord[] }> = ({ f, at, words }) => {
  if (f < at) return null;
  const reveal = rampIO(f, at, at + 16);
  const logo = pop(f, at + 6);
  const lead = words.slice(0, 4); // यस्तै कानुनी कुरा बुझ्न
  const brandAt = words[4]?.start ?? at + 50;
  const tapAt = words[5]?.start ?? at + 70;
  const pill = pop(f, brandAt - 2);
  const tap = f - tapAt;
  const tapScale = tap < 0 ? 1 : interpolate(tap, [0, 4, 10], [1, 1.35, 1], { extrapolateRight: "clamp" });
  const burst = tap < 0 ? 0 : ramp(f, tapAt, tapAt + 14);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(70% 45% at 50% 42%, #ffffff 0%, ${colors.paper} 60%, ${colors.paper2} 100%)`,
        opacity: f >= at + OUTRO_FRAMES ? 0 : 1,
      }}
    >
      {/* central seam light while the halves open */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 960 - 2,
          height: 4,
          backgroundColor: colors.brass,
          opacity: interpolate(reveal, [0, 0.2, 1], [0, 1, 0]),
          boxShadow: `0 0 40px 10px rgba(217,183,121,.6)`,
        }}
      />
      <Img
        name="HelloWokil logo (outro)"
        src={staticFile("brand/hello-wokil-logo.png")}
        style={{
          position: "absolute",
          left: 540 - LOGO_W / 2,
          top: LOGO_TOP,
          width: LOGO_W,
          opacity: Math.min(1, logo * 1.4),
          scale: String(interpolate(logo, [0, 1], [0.88, 1])),
          filter: "drop-shadow(0 18px 30px rgba(14,26,51,.18))",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: LOGO_TOP + 420,
          width: "100%",
          textAlign: "center",
          fontFamily: fonts.serif,
          fontWeight: 700,
          fontSize: 66,
          color: colors.heading,
        }}
      >
        {lead.map((w, i) => {
          const s = ramp(f, w.start - 2, w.start + 4);
          return (
            <span key={i} style={{ display: "inline-block", marginRight: 18, opacity: s, translate: `0px ${(1 - s) * 16}px` }}>
              {w.text}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          top: LOGO_TOP + 560,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 26,
          opacity: Math.min(1, pill * 1.5),
          scale: String(interpolate(pill, [0, 1], [0.8, 1])),
        }}
      >
        <div
          style={{
            borderRadius: 999,
            backgroundColor: colors.ink900,
            color: "#fff",
            padding: "14px 46px 20px",
            fontFamily: fonts.sans,
            fontWeight: 700,
            fontSize: 62,
            boxShadow: "0 20px 40px -18px rgba(14,26,51,.6)",
          }}
        >
          Follow HelloWokil
        </div>
        <div
          style={{
            position: "relative",
            width: 112,
            height: 112,
            borderRadius: 56,
            backgroundColor: "#fff",
            border: `3px solid ${colors.line}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            scale: String(tapScale),
            boxShadow: "0 16px 34px -16px rgba(14,26,51,.5)",
          }}
        >
          <Heart filled={tap >= 2 ? 1 : 0} />
          {burst > 0 && burst < 1 ? (
            <div
              style={{
                position: "absolute",
                inset: -10,
                borderRadius: 999,
                border: `4px solid ${colors.seal}`,
                opacity: 1 - burst,
                scale: String(1 + burst * 0.6),
              }}
            />
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
