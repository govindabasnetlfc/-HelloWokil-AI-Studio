import { Img, interpolate, spring, staticFile } from "remotion";
import { fonts } from "../../brand";
import { FPS, clamp, colors, lerp, ramp, type Moments } from "./layout";

// The official logo: small at the top-right from the first headline frame; in the last 3.5 s it
// moves from there to the centre with a soft pop. One static end card, no voice:
//   0.0-0.5 s logo pop, 0.3-0.9 s the four features, 0.6-1.0 s the CTA; then nothing moves.
const LOGO_W = 95;
const LOGO_TOP = 150;
const LOGO_RIGHT = 56;
const LOGO_AR = 798 / 1320;
const BIG_W = 420;
const BIG_CY = 610;

export const Logo: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const t = f - m.ctaAt;
  const s = t <= 0 ? 0 : spring({ frame: t, fps: FPS, config: { damping: 13, stiffness: 160, mass: 0.7 } });
  const w = lerp(LOGO_W, BIG_W, s);
  const cx = lerp(1080 - LOGO_RIGHT - LOGO_W / 2, 540, Math.min(1, s));
  const cy = lerp(LOGO_TOP + (LOGO_W * LOGO_AR) / 2, BIG_CY, Math.min(1, s));
  return (
    <Img
      name="HelloWokil logo"
      src={staticFile("brand/hello-wokil-logo.png")}
      style={{
        position: "absolute",
        left: cx - w / 2,
        top: cy - (w * LOGO_AR) / 2,
        width: w,
        filter: "drop-shadow(0 4px 10px rgba(4, 10, 24, 0.55))",
      }}
    />
  );
};

const FEATURES = [
  ["नजिर खोज", "कानुनी अनुसन्धान"],
  ["मस्यौदा तयारी", "मुद्दा व्यवस्थापन"],
];

export const Cta: React.FC<{ f: number; m: Moments }> = ({ f, m }) => {
  const t = f - m.ctaAt;
  if (t < -2) return null;
  const bg = ramp(t, -2, 5);
  const feat = (i: number) => interpolate(t, [9 + i * 4, 15 + i * 4], [0, 1], clamp);
  const cta = ramp(t, 20, 29);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: bg, fontFamily: fonts.sans }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(70% 45% at 50% 34%, ${colors.ink700} 0%, ${colors.ink900} 60%, ${colors.ink950} 100%)` }} />
      <div style={{ position: "absolute", left: 540 - 330, top: BIG_CY - 230, width: 660, height: 460, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,255,255,.16), rgba(255,255,255,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        {FEATURES.map((row, r) => (
          <div key={r} style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 48, fontWeight: 700, color: "#fff" }}>
            {row.map((label, c) => {
              const p = feat(r * 2 + c);
              return (
                <span key={label} style={{ display: "inline-flex", alignItems: "center", gap: 18 }}>
                  {c === 1 ? <span style={{ color: colors.redHi, opacity: p }}>·</span> : null}
                  <span style={{ opacity: p, translate: `0px ${(1 - p) * 16}px`, display: "inline-block" }}>{label}</span>
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1090, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: cta }}>
        <div
          style={{
            padding: "22px 54px 30px",
            borderRadius: 60,
            backgroundColor: colors.red,
            color: "#fff",
            fontSize: 54,
            fontWeight: 700,
            boxShadow: "0 24px 60px -20px rgba(200,33,58,.85), inset 0 2px 0 rgba(255,255,255,.25)",
          }}
        >
          १४ दिने Free Trial सुरु गर्नुहोस्
        </div>
        <div style={{ fontSize: 40, fontWeight: 600, color: "#fff" }}>
          निःशुल्क Demo बुक गर्नुहोस् <span style={{ color: colors.redHi }}>·</span> <span style={{ fontWeight: 700, color: "#c9d3e6" }}>hellowokil.com</span>
        </div>
      </div>
    </div>
  );
};
