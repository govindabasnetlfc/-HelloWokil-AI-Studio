import { Img, interpolate, staticFile } from "remotion";
import { colors, fonts, glass } from "../../brand";
import { BASE, DEV, SCREEN, clamp, pop, ramp, type Rect, type Shot } from "./layout";

// Building blocks for the foreign-employment fraud reel. Page images are real captures
// (shots.json); highlights sit on the measured boxes of real words, never on retyped text.

export const MARKER = "#f6d34a";

// ---- A real page capture inside a screen, with a camera (top-left CSS px + zoom) ----
export type Cam = { x?: number; y: number; zoom: number };
// inset: trim top and bottom (fraction of box height). look "box": a gold frame instead of the
// yellow marker, for words printed on a dark background (the marker turns them muddy there).
export type MarkDraw = { rects: Rect[]; p: number; dim?: number; inset?: number; look?: "fill" | "box" };
export const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({
  x: (a.x ?? 0) + ((b.x ?? 0) - (a.x ?? 0)) * t,
  y: a.y + (b.y - a.y) * t,
  zoom: a.zoom + (b.zoom - a.zoom) * t,
});

// Fills the rects of one phrase in reading order: p = 0..1 of the phrase's total width.
const Marks: React.FC<{ marks: MarkDraw[]; s: number; cx: number; cy: number }> = ({ marks, s, cx, cy }) => (
  <>
    {marks.map((m, i) => {
      const total = m.rects.reduce((a, r) => a + r.w, 0);
      let left = m.p * total;
      return m.rects.map((r, j) => {
        const vis = Math.max(0, Math.min(r.w, left));
        left -= r.w;
        if (vis <= 0) return null;
        const inset = m.inset ?? 0;
        return (
          <div
            key={`${i}-${j}`}
            style={{
              position: "absolute",
              left: (r.x - cx - 2) * s,
              top: (r.y + r.h * inset - cy + 1) * s,
              width: (vis + 4) * s,
              height: (r.h * (1 - 2 * inset) - 1) * s,
              borderRadius: 3 * s,
              ...(m.look === "box"
                ? {
                    backgroundColor: "rgba(246,211,74,.14)",
                    border: `${1.3 * s}px solid ${MARKER}`,
                    boxShadow: `0 0 ${6 * s}px rgba(246,211,74,.55)`,
                    boxSizing: "border-box" as const,
                    opacity: 1 - (m.dim ?? 0) * 0.6,
                  }
                : { backgroundColor: MARKER, mixBlendMode: "multiply" as const, opacity: 0.9 * (1 - (m.dim ?? 0) * 0.6) }),
            }}
          />
        );
      });
    })}
  </>
);

export const ShotView: React.FC<{
  shot: Shot;
  cam: Cam;
  w?: number;
  h?: number;
  marks?: MarkDraw[];
  tap?: { x: number; y: number; t: number } | null; // ripple, t 0..1
  cursor?: { x: number; y: number; o: number } | null;
  opacity?: number;
  dx?: number; // slide in px (navigation)
}> = ({ shot, cam, w = SCREEN.w, h = SCREEN.h, marks = [], tap, cursor, opacity = 1, dx = 0 }) => {
  const s = (w / 390) * cam.zoom;
  // a page narrower than the screen (zoom < 1) stays centred
  const cx = (cam.x ?? 0) - (390 * s < w ? (w / s - 390) / 2 : 0);
  return (
    <div style={{ position: "absolute", inset: 0, width: w, height: h, overflow: "hidden", backgroundColor: "#fff", opacity, translate: `${dx}px 0px` }}>
      <Img src={staticFile(shot.file)} style={{ position: "absolute", left: -cx * s, top: -cam.y * s, width: 390 * s }} />
      <Marks marks={marks} s={s} cx={cx} cy={cam.y} />
      {tap && tap.t > 0 && tap.t < 1 ? (
        <div
          style={{
            position: "absolute",
            left: (tap.x - cx) * s - 70,
            top: (tap.y - cam.y) * s - 70,
            width: 140,
            height: 140,
            borderRadius: 70,
            border: `6px solid ${colors.brass}`,
            backgroundColor: "rgba(217,183,121,.28)",
            opacity: 1 - tap.t,
            scale: String(0.35 + tap.t * 0.9),
          }}
        />
      ) : null}
      {cursor && cursor.o > 0 ? <Pointer x={(cursor.x - cx) * s} y={(cursor.y - cam.y) * s} o={cursor.o} /> : null}
    </div>
  );
};

const Pointer: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <svg width={70} height={80} viewBox="0 0 70 80" style={{ position: "absolute", left: x - 6, top: y - 4, opacity: o, filter: "drop-shadow(0 6px 10px rgba(0,0,0,.35))" }}>
    <path d="M6 4 L6 62 L20 49 L30 72 L41 67 L31 45 L50 45 Z" fill="#fff" stroke={colors.ink950} strokeWidth={4} strokeLinejoin="round" />
  </svg>
);

const Lock: React.FC<{ c?: string }> = ({ c = colors.onInk2 }) => (
  <svg width={26} height={30} viewBox="0 0 26 30">
    <rect x={2} y={12} width={22} height={16} rx={4} fill={c} />
    <path d="M7 12 V8 a6 6 0 0 1 12 0 V12" fill="none" stroke={c} strokeWidth={3} />
  </svg>
);

// ---- Device frame: address bar with the real address, screen below ----
export const Device: React.FC<{
  appear: number;
  exit?: number;
  url: string;
  label?: string;
  children: React.ReactNode;
  scale?: number;
}> = ({ appear, exit = 0, url, label, children, scale = 1 }) => {
  if (appear <= 0 || exit >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: DEV.x,
        top: DEV.y,
        width: DEV.w,
        height: DEV.h,
        borderRadius: 44,
        overflow: "hidden",
        backgroundColor: colors.ink900,
        border: "2px solid rgba(255,255,255,.16)",
        boxShadow: "0 50px 100px -40px rgba(0,0,0,.85)",
        opacity: Math.min(1, appear * 1.5) * (1 - exit),
        scale: String(interpolate(appear, [0, 1], [0.9, 1]) * scale * (1 - exit * 0.08)),
        translate: `0px ${(1 - appear) * 60 + exit * 90}px`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          height: DEV.bar,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "0 26px",
          backgroundColor: colors.ink800,
          borderBottom: "1px solid rgba(255,255,255,.12)",
        }}
      >
        <Lock />
        <span style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 36, color: colors.onInk, letterSpacing: 0.3 }}>{url}</span>
        {label ? (
          <span
            style={{
              marginLeft: "auto",
              borderRadius: 999,
              padding: "2px 18px 6px",
              backgroundColor: colors.brass,
              color: colors.ink950,
              fontFamily: fonts.sans,
              fontWeight: 700,
              fontSize: 26,
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </span>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: 0, top: DEV.bar, width: SCREEN.w, height: SCREEN.h, overflow: "hidden", backgroundColor: "#fff" }}>{children}</div>
    </div>
  );
};

// ---- Kinetic top line: words appear on their spoken frame; accent words get a marker ----
export type KWord = { text: string; at: number; accent?: "gold" | "red" };
export const KineticLine: React.FC<{ f: number; words: KWord[]; top: number; size?: number; exitAt?: number; inAt?: number }> = ({
  f,
  words,
  top,
  size = 92,
  exitAt,
  inAt,
}) => {
  const exit = exitAt !== undefined ? ramp(f, exitAt, exitAt + 7) : 0;
  if (exit >= 1 || (inAt !== undefined && f < inAt)) return null;
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 60,
        right: 60,
        textAlign: "center",
        fontFamily: fonts.sans,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.32,
        color: colors.onInk,
        opacity: 1 - exit,
        translate: `0px ${-exit * 30}px`,
        textWrap: "balance",
      }}
    >
      {words.map((w, i) => {
        const s = ramp(f, w.at - 2, w.at + 4);
        const mk = ramp(f, w.at + 2, w.at + 10);
        const accent = w.accent === "gold" ? colors.brass : w.accent === "red" ? "#ff6b7d" : colors.onInk;
        return (
          <span key={i} style={{ display: "inline-block", position: "relative", marginRight: "0.26em", opacity: s, translate: `0px ${(1 - s) * 26}px`, color: accent }}>
            {w.accent ? (
              <span
                style={{
                  position: "absolute",
                  left: -6,
                  right: -6,
                  bottom: "0.12em",
                  height: "0.28em",
                  borderRadius: 6,
                  backgroundColor: w.accent === "red" ? "rgba(255,107,125,.28)" : "rgba(246,211,74,.32)",
                  transformOrigin: "left center",
                  scale: `${mk} 1`,
                }}
              />
            ) : null}
            <span style={{ position: "relative" }}>{w.text}</span>
          </span>
        );
      })}
    </div>
  );
};

// ---- Icons (simple line drawings in brand colours) ----
export const ReceiptIcon: React.FC<{ size?: number }> = ({ size = 130 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <path d="M24 10 H96 V104 L86 96 L76 104 L66 96 L56 104 L46 96 L36 104 L24 96 Z" fill={colors.paper} stroke={colors.brass} strokeWidth={4} strokeLinejoin="round" />
    <rect x={36} y={24} width={48} height={8} rx={4} fill={colors.ink700} />
    {[44, 56, 68].map((y) => (
      <rect key={y} x={36} y={y} width={48} height={5} rx={2.5} fill={colors.line} />
    ))}
    <text x={60} y={90} textAnchor="middle" fontFamily={fonts.sans} fontWeight={700} fontSize={18} fill={colors.ink900}>
      रु. ✓
    </text>
  </svg>
);
export const ChatIcon: React.FC<{ size?: number }> = ({ size = 130 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <path d="M14 22 h62 a10 10 0 0 1 10 10 v26 a10 10 0 0 1 -10 10 h-36 l-16 14 v-14 h-10 a10 10 0 0 1 -10 -10 v-26 a10 10 0 0 1 10 -10 z" fill={colors.paper} stroke={colors.brass} strokeWidth={4} strokeLinejoin="round" />
    <path d="M52 56 h50 a8 8 0 0 1 8 8 v22 a8 8 0 0 1 -8 8 h-6 v12 l-14 -12 h-30 a8 8 0 0 1 -8 -8 v-22 a8 8 0 0 1 8 -8 z" fill="#f3e6c4" stroke={colors.brass} strokeWidth={4} strokeLinejoin="round" />
    {[34, 46].map((y) => (
      <rect key={y} x={24} y={y} width={44} height={5} rx={2.5} fill={colors.ink700} opacity={0.7} />
    ))}
    <rect x={60} y={70} width={40} height={5} rx={2.5} fill={colors.ink700} opacity={0.7} />
  </svg>
);
export const AdIcon: React.FC<{ size?: number }> = ({ size = 130 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <rect x={18} y={12} width={84} height={96} rx={8} fill={colors.paper} stroke={colors.brass} strokeWidth={4} />
    <rect x={18} y={12} width={84} height={26} rx={8} fill={colors.seal} />
    <text x={60} y={32} textAnchor="middle" fontFamily={fonts.sans} fontWeight={700} fontSize={16} fill="#fff">
      जागिर
    </text>
    <path d="M38 62 l40 -12 l-8 10 l10 10 l-6 2 l-12 -8 l-14 6 z" fill={colors.ink700} />
    {[80, 92].map((y) => (
      <rect key={y} x={30} y={y} width={60} height={5} rx={2.5} fill={colors.line} />
    ))}
  </svg>
);
export const ComplaintIcon: React.FC<{ size?: number }> = ({ size = 130 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <path d="M26 10 H78 L96 28 V108 H26 Z" fill={colors.paper} stroke={colors.brass} strokeWidth={4} strokeLinejoin="round" />
    <path d="M78 10 V28 H96" fill="none" stroke={colors.brass} strokeWidth={4} strokeLinejoin="round" />
    <text x={58} y={42} textAnchor="middle" fontFamily={fonts.sans} fontWeight={700} fontSize={17} fill={colors.ink900}>
      उजुरी
    </text>
    {[54, 66, 78].map((y) => (
      <rect key={y} x={36} y={y} width={48} height={5} rx={2.5} fill={colors.line} />
    ))}
    <circle cx={80} cy={92} r={13} fill="none" stroke={colors.seal} strokeWidth={4} />
    <path d="M74 92 l4 4 l8 -8" fill="none" stroke={colors.seal} strokeWidth={4} strokeLinecap="round" />
  </svg>
);
export const PlaneIcon: React.FC<{ size?: number; c?: string }> = ({ size = 80, c = colors.brass }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M8 46 L92 10 L66 90 L48 60 Z" fill={c} />
    <path d="M48 60 L92 10" stroke={colors.ink950} strokeWidth={5} />
  </svg>
);

// ---- Evidence card (glass) with a check badge once "सुरक्षित" is said ----
export const EvidenceCard: React.FC<{ f: number; at: number; safeAt: number; x: number; label: string; icon: React.ReactNode; exit: number }> = ({
  f,
  at,
  safeAt,
  x,
  label,
  icon,
  exit,
}) => {
  const a = pop(f, at);
  if (f < at - 1) return null;
  const ok = pop(f, safeAt);
  return (
    <div
      style={{
        ...glass,
        position: "absolute",
        left: x,
        top: 640,
        width: 300,
        height: 470,
        borderRadius: 32,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
        opacity: Math.min(1, a * 1.4) * (1 - exit),
        scale: String(interpolate(a, [0, 1], [0.6, 1])),
        translate: `0px ${(1 - Math.min(1, a)) * 50 - exit * 60}px`,
      }}
    >
      {icon}
      <div style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 46, color: colors.onInk, textAlign: "center", lineHeight: 1.25, padding: "0 18px" }}>{label}</div>
      {f >= safeAt ? (
        <div
          style={{
            position: "absolute",
            top: -26,
            right: -18,
            width: 76,
            height: 76,
            borderRadius: 38,
            backgroundColor: "#2f9e62",
            border: "4px solid #fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            scale: String(ok),
            boxShadow: "0 10px 24px -8px rgba(0,0,0,.5)",
          }}
        >
          <svg width={40} height={40} viewBox="0 0 40 40">
            <path d="M8 21 l8 8 l16 -18" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      ) : null}
    </div>
  );
};

export const chipStyle: React.CSSProperties = {
  ...glass,
  borderRadius: 999,
  padding: "6px 30px 12px",
  fontFamily: fonts.sans,
  fontWeight: 700,
  fontSize: 40,
  color: colors.brass,
  whiteSpace: "nowrap",
};

export { BASE, clamp };
