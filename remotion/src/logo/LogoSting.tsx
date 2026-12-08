import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, easeInOut, easeOut, fonts, glass, heroGradient, useBrandFonts } from "../brand";
import { SfxTrack, type SfxCue } from "../components/SfxTrack";
import layers from "../../public/brand/logo-layers/layers.json";
import { OfficeBack, OfficeFront } from "./OfficeScene";

// HelloWokil logo sting (6 s at 30 fps). Built only from the official logo, split into
// layers by scripts/split-logo.py (stacked, they rebuild the logo pixel for pixel).
//   0–46   the lawyer works at his desk in a law office (OfficeScene); "नजिर खोज",
//          "Search", "Draft", "Case" pop up from the laptop; then the office clears away
//   46–62  the pop-ups merge into a glowing orb
//   46–68  meanwhile the lawyer glides over his slot in the W
//   60–106 the orb bursts: H swings in, the red swoosh draws, the W stroke drops,
//          then the lawyer snaps down into his place inside the W
//   114–154 "HelloWokil" types on, letter by letter
//   156–180 shine across the finished logo; the last frame is the official logo.

const SRC_W = layers.size.w; // 1320
const SRC_H = layers.size.h; // 798
const LOGO_W = 900;
const K = LOGO_W / SRC_W;
const LOGO_H = SRC_H * K;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const p = (f: number, start: number, len: number, easing = easeOut) =>
  interpolate(f, [start, start + len], [0, 1], { ...clamp, easing });

const layer = (name: string) => staticFile(`brand/logo-layers/${name}.png`);

const lb = layers.boxes.lawyer;
const LAWYER_CX = ((lb.x0 + lb.x1) / 2) * K;
const LAWYER_CY = ((lb.y0 + lb.y1) / 2) * K;
const LAPTOP = { x: 1117 * K, y: 435 * K }; // laptop screen centre (source px 1117, 435)

// Typewriter stops: right edge of each letter, halfway to the next one (keeps the white outline).
const L = layers.letters;
const STOPS = L.map((l, i) => (i < L.length - 1 ? (l.x1 + L[i + 1].x0) / 2 : layers.boxes.text.x1 + 2) * K);
const TEXT_TOP = layers.boxes.text.y0 * K;
const TEXT_BOTTOM = layers.boxes.text.y1 * K;

const CHIPS = ["नजिर खोज", "Search", "Draft", "Case"];
const CHIP_AT = [8, 16, 24, 32];
const CHIP_TARGET = [
  { x: -300, y: -345 },
  { x: -105, y: -425 },
  { x: 105, y: -425 },
  { x: 300, y: -345 },
]; // relative to the logo centre, above the lawyer's cap

export const LOGO_STING_FRAMES = 180;

// Twice the level of the in-reel effects (+6 dB): the sting has no voice over it.
const LOUD = 2;
export const logoStingSfx = (start = 0, gain = LOUD): SfxCue[] => [
  ...Array.from({ length: 10 }, (_, i) => ({ at: start + 2 + i * 4, sfx: "tick" as const, volume: Math.min(1, 0.35 * gain) })),
  ...CHIP_AT.map((at) => ({ at: start + at, sfx: "pop" as const, volume: Math.min(1, 0.4 * gain) })),
  { at: start + 44, sfx: "whoosh", volume: Math.min(1, 0.55 * gain) },
  { at: start + 60, sfx: "chime", volume: Math.min(1, 0.3 * gain) },
  { at: start + 62, sfx: "swoosh", volume: Math.min(1, 0.5 * gain) },
  { at: start + 48, sfx: "swoosh", volume: Math.min(1, 0.35 * gain) },
  { at: start + 88, sfx: "pop", volume: Math.min(1, 0.4 * gain) },
  ...STOPS.map((_, i) => ({ at: start + 114 + i * 4, sfx: "tick" as const, volume: Math.min(1, 0.4 * gain) })),
  { at: start + 156, sfx: "chime", volume: Math.min(1, 0.35 * gain) },
];

export const LogoMark: React.FC<{ frame: number }> = ({ frame: f }) => {
  // Lawyer: large and centred while typing; while the pop-ups merge he glides over to his
  // slot (a little bigger and higher, clear of the H), then snaps down into the W (88–106).
  const glide = p(f, 46, 22, easeInOut);
  const settle = p(f, 88, 18, Easing.bezier(0.34, 1.56, 0.64, 1));
  const lawyerIn = p(f, 0, 12);
  const s = (interpolate(glide, [0, 1], [1.3, 1.12]) - 0.12 * settle) * interpolate(lawyerIn, [0, 1], [0.9, 1]);
  const dx = interpolate(glide, [0, 1], [LOGO_W / 2 - LAWYER_CX, 0]);
  const dy = interpolate(glide, [0, 1], [70, -16]) + 16 * settle;
  const typing = f < 46 ? Math.sin(f * 1.6) * 2.2 : 0; // small bob while typing

  // Letters and swoosh form around him.
  const h = p(f, 62, 18);
  const sw = p(f, 64, 28, easeInOut);
  const w = p(f, 74, 18, easeInOut);
  const typed = f < 114 ? 0 : Math.min(STOPS.length, 1 + Math.floor((f - 114) / 4));
  const reveal = typed === 0 ? 0 : STOPS[typed - 1];
  const caretOn = f >= 112 && f < 170 && (typed < STOPS.length || Math.floor(f / 7) % 2 === 0);
  const caretColor = typed <= 5 ? colors.ink900 : colors.seal;
  const shine = p(f, 156, 22, easeInOut);
  const glow = interpolate(Math.sin(f * 0.5), [-1, 1], [0.35, 0.7]) * (1 - p(f, 44, 10));

  return (
    <div style={{ position: "relative", width: LOGO_W, height: LOGO_H }}>
      {/* Laptop screen glow while typing */}
      <div
        style={{
          position: "absolute",
          left: LOGO_W / 2 - LAWYER_CX + LAWYER_CX + (LAPTOP.x - LAWYER_CX) * 1.3 - 160,
          top: LAWYER_CY + 70 + (LAPTOP.y - LAWYER_CY) * 1.3 - 160,
          width: 320,
          height: 320,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(217,183,121,0.55) 0%, rgba(217,183,121,0) 70%)",
          opacity: glow * lawyerIn,
        }}
      />
      <OfficeBack frame={f} />
      <Img
        src={layer("H")}
        style={{
          position: "absolute",
          inset: 0,
          width: LOGO_W,
          opacity: h,
          translate: `${(1 - h) * -70}px 0px`,
          scale: interpolate(h, [0, 1], [0.86, 1]),
          filter: `blur(${(1 - h) * 8}px)`,
          transformOrigin: "22% 50%",
        }}
      />
      <Img
        src={layer("swoosh")}
        style={{ position: "absolute", inset: 0, width: LOGO_W, clipPath: `inset(0 ${(1 - sw) * 100}% 0 0)` }}
      />
      <Img
        src={layer("W")}
        style={{ position: "absolute", inset: 0, width: LOGO_W, clipPath: `inset(0 0 ${(1 - w) * 100}% 0)` }}
      />
      <Img
        src={layer("lawyer")}
        style={{
          position: "absolute",
          inset: 0,
          width: LOGO_W,
          opacity: lawyerIn,
          transformOrigin: `${LAWYER_CX}px ${LAWYER_CY}px`,
          translate: `${dx}px ${dy + typing}px`,
          scale: s,
        }}
      />
      <OfficeFront frame={f} />
      <Img
        src={layer("text")}
        style={{ position: "absolute", inset: 0, width: LOGO_W, clipPath: `inset(0 ${LOGO_W - reveal}px 0 0)` }}
      />
      {caretOn ? (
        <div
          style={{
            position: "absolute",
            left: reveal + 4,
            top: TEXT_TOP + 18,
            width: 9,
            height: TEXT_BOTTOM - TEXT_TOP - 36,
            borderRadius: 4,
            backgroundColor: caretColor,
            boxShadow: "0 0 0 3px #fff",
          }}
        />
      ) : null}
      {/* Shine, masked to the logo's own shape */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          WebkitMaskImage: `url(${staticFile("brand/hello-wokil-logo.png")})`,
          WebkitMaskSize: "100% 100%",
          maskImage: `url(${staticFile("brand/hello-wokil-logo.png")})`,
          maskSize: "100% 100%",
          background: `linear-gradient(105deg, rgba(255,255,255,0) ${-40 + shine * 160}%, rgba(255,255,255,0.75) ${-25 + shine * 160}%, rgba(255,255,255,0) ${-10 + shine * 160}%)`,
          opacity: shine > 0 && shine < 1 ? 1 : 0,
        }}
      />
    </div>
  );
};

export const Chips: React.FC<{ frame: number }> = ({ frame: f }) => {
  const merge = p(f, 46, 16, easeInOut);
  const orb = p(f, 52, 8) * (1 - p(f, 60, 10));
  const burst = p(f, 60, 16);
  // Laptop screen in sting space (relative to the logo centre) while the lawyer is centred.
  const from = {
    x: (LAPTOP.x - LAWYER_CX) * 1.3,
    y: LAWYER_CY + 70 + (LAPTOP.y - LAWYER_CY) * 1.3 - LOGO_H / 2,
  };
  const orbAt = { x: 0, y: -400 };
  return (
    <>
      {CHIPS.map((c, i) => {
        const up = p(f, CHIP_AT[i], 12);
        if (up <= 0) return null;
        const x = interpolate(merge, [0, 1], [interpolate(up, [0, 1], [from.x, CHIP_TARGET[i].x]), orbAt.x]);
        const y = interpolate(merge, [0, 1], [interpolate(up, [0, 1], [from.y, CHIP_TARGET[i].y]), orbAt.y]);
        return (
          <div
            key={c}
            style={{
              ...glass,
              position: "absolute",
              left: "50%",
              top: "50%",
              translate: `calc(-50% + ${x}px) calc(-50% + ${y}px)`,
              scale: interpolate(up, [0, 1], [0.3, 1]) * (1 - 0.85 * merge),
              opacity: up * (1 - p(f, 56, 6)),
              borderRadius: 999,
              padding: "12px 26px 16px",
              fontFamily: fonts.sans,
              fontWeight: 700,
              fontSize: 36,
              color: colors.onInk,
              whiteSpace: "nowrap",
              backgroundColor: "rgba(255,255,255,0.14)",
            }}
          >
            {c}
          </div>
        );
      })}
      {/* Glowing orb, then a burst ring */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 120,
          height: 120,
          translate: `calc(-50% + ${orbAt.x}px) calc(-50% + ${orbAt.y}px)`,
          borderRadius: "50%",
          background: "radial-gradient(circle, #fff 0%, rgba(217,183,121,0.95) 35%, rgba(217,183,121,0) 72%)",
          scale: orb * 1.4,
          opacity: orb,
        }}
      />
      {burst > 0 && burst < 1 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 200 + 1300 * burst,
            height: 200 + 1300 * burst,
            translate: `calc(-50% + ${orbAt.x}px) calc(-50% + ${orbAt.y}px)`,
            borderRadius: "50%",
            border: `${Math.max(2, 40 * (1 - burst))}px solid rgba(217,183,121,${0.6 * (1 - burst)})`,
          }}
        />
      ) : null}
    </>
  );
};

// The sting on its own: centred logo, optional brand background and sound.
export const LogoSting: React.FC<{ background?: boolean; sound?: boolean }> = ({ background = true, sound = true }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const { height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: background ? heroGradient : "transparent" }}>
      {sound ? <SfxTrack cues={logoStingSfx()} /> : null}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ translate: `0px ${height > 1200 ? 60 : 70}px` }}>
          <LogoMark frame={f} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ translate: `0px ${height > 1200 ? 60 : 70}px` }}>
        <Chips frame={f} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
